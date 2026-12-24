#!/usr/bin/env python3
"""Submit live sitemap URLs to IndexNow.

Used by GitHub Actions after deploy, and locally via ./indexnow-submit.sh.
"""

from __future__ import annotations

import argparse
import json
import os
import subprocess
import sys
import time
import urllib.error
import urllib.request
import xml.etree.ElementTree as ET
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.parse import urlparse

HOST = "bridgerwestern.cc"
KEY = "a1fcb8ea0d9d467cb3a148652769f105"
SITE_URL = f"https://{HOST}"
KEY_LOCATION = f"{SITE_URL}/{KEY}.txt"
SITEMAP_URL = f"{SITE_URL}/sitemap.xml"
ENDPOINT = "https://api.indexnow.org/indexnow"
HOMEPAGE = f"{SITE_URL}/"
USER_AGENT = "bridgerwestern-indexnow/1.0"
REPO_ROOT = Path(__file__).resolve().parent.parent
LOCAL_SITEMAP = REPO_ROOT / "sitemap.xml"


def fetch(url: str, timeout: int = 20, method: str = "GET") -> tuple[int, bytes]:
    req = urllib.request.Request(
        url,
        method=method,
        headers={
            "User-Agent": USER_AGENT,
            "Cache-Control": "no-cache",
            "Pragma": "no-cache",
        },
    )
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            body = b"" if method == "HEAD" else resp.read()
            return resp.status, body
    except urllib.error.HTTPError as exc:
        body = b"" if method == "HEAD" or not exc.fp else exc.read()
        return exc.code, body


def cache_bust(url: str) -> str:
    token = os.environ.get("GITHUB_SHA") or str(int(time.time()))
    sep = "&" if "?" in url else "?"
    return f"{url}{sep}v={token}"


def parse_locs(xml_bytes: bytes) -> list[str]:
    root = ET.fromstring(xml_bytes)
    urls: list[str] = []
    seen: set[str] = set()
    for el in root.iter():
        if not el.tag.endswith("loc") or not el.text:
            continue
        url = el.text.strip()
        if url and url not in seen:
            seen.add(url)
            urls.append(url)
    return urls


def same_host(url: str) -> bool:
    parsed = urlparse(url)
    return parsed.scheme == "https" and parsed.netloc == HOST


def url_is_live(url: str) -> bool:
    status, _ = fetch(url, timeout=15, method="HEAD")
    if status in (405, 501):
        status, _ = fetch(url, timeout=15, method="GET")
    return status == 200


def wait_for_key(attempts: int, delay: int) -> None:
    for i in range(1, attempts + 1):
        status, body = fetch(cache_bust(KEY_LOCATION), timeout=15)
        key_body = body.decode("utf-8", "replace").strip()
        if status == 200 and key_body == KEY:
            print(f"IndexNow key file is live: {KEY_LOCATION}")
            return
        print(f"Waiting for IndexNow key file ({i}/{attempts})...")
        time.sleep(delay)
    raise SystemExit(f"IndexNow key file did not become available: {KEY_LOCATION}")


def local_sitemap_urls() -> list[str]:
    if not LOCAL_SITEMAP.exists():
        return []
    return parse_locs(LOCAL_SITEMAP.read_bytes())


def wait_for_sitemap(attempts: int, delay: int) -> list[str]:
    expected = [url for url in local_sitemap_urls() if same_host(url)]
    last_urls: list[str] = []
    for i in range(1, attempts + 1):
        status, body = fetch(cache_bust(SITEMAP_URL), timeout=20)
        if status == 200:
            last_urls = parse_locs(body)
            live_set = set(last_urls)
            missing = [url for url in expected if url not in live_set]
            if not missing:
                print(f"Live sitemap matches repo sitemap ({len(last_urls)} URLs).")
                return last_urls
            print(
                f"Waiting for deployed sitemap ({i}/{attempts}); "
                f"{len(missing)} repo URL(s) not live yet."
            )
        else:
            print(f"Waiting for sitemap ({i}/{attempts}); HTTP {status}.")
        time.sleep(delay)
    if last_urls:
        print("Timed out waiting for sitemap to match repo; submitting currently live sitemap URLs.")
        return last_urls
    raise SystemExit("Live sitemap.xml did not become available.")


def git(args: list[str]) -> subprocess.CompletedProcess[str]:
    return subprocess.run(["git", "-C", str(REPO_ROOT), *args], capture_output=True, text=True)


def file_to_url(path: str) -> str | None:
    if path == "index.html":
        return HOMEPAGE
    if path.endswith("/index.html"):
        return f"{SITE_URL}/{path[: -len('index.html')]}"
    return None


def changed_urls_since(base_ref: str, sitemap_urls: list[str]) -> list[str] | None:
    """Sitemap URLs whose HTML file or sitemap entry changed since base_ref.

    Returns None when base_ref is unusable so the caller falls back to a full submit.
    """
    if not base_ref or set(base_ref) == {"0"}:
        return None
    if git(["cat-file", "-e", f"{base_ref}^{{commit}}"]).returncode != 0:
        return None
    diff = git(["diff", "--name-only", "--diff-filter=d", base_ref, "HEAD"])
    if diff.returncode != 0:
        return None
    changed_files = [line.strip() for line in diff.stdout.splitlines() if line.strip()]

    changed: set[str] = set()
    for path in changed_files:
        url = file_to_url(path)
        if url:
            changed.add(url)

    if "sitemap.xml" in changed_files:
        old = git(["show", f"{base_ref}:sitemap.xml"])
        if old.returncode == 0:
            old_urls = set(parse_locs(old.stdout.encode("utf-8")))
            changed.update(url for url in sitemap_urls if url not in old_urls)

    return [url for url in [HOMEPAGE, *sitemap_urls] if url in changed and same_host(url)]


def collect_submit_urls(candidates: list[str]) -> list[str]:
    candidates = list(dict.fromkeys(url for url in candidates if same_host(url)))

    live: list[str] = []
    skipped: list[tuple[str, str]] = []
    with ThreadPoolExecutor(max_workers=8) as pool:
        results = list(pool.map(url_is_live, candidates))
    for url, is_live in zip(candidates, results):
        if is_live:
            live.append(url)
        else:
            skipped.append((url, "not HTTP 200"))

    print(f"Candidates: {len(candidates)}")
    print(f"Live URLs to submit: {len(live)}")
    if skipped:
        print("Skipped:")
        for url, reason in skipped:
            print(f"  - {url} ({reason})")
    if not live:
        raise SystemExit("No live URLs found to submit.")
    return live


def submit(urls: list[str], dry_run: bool) -> None:
    payload = {
        "host": HOST,
        "key": KEY,
        "keyLocation": KEY_LOCATION,
        "urlList": urls,
    }
    print("IndexNow payload URL count:", len(urls))
    if dry_run:
        print(json.dumps(payload, indent=2, ensure_ascii=False))
        print("Dry run: skipped IndexNow POST.")
        return

    data = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(
        ENDPOINT,
        data=data,
        headers={
            "Content-Type": "application/json; charset=utf-8",
            "User-Agent": USER_AGENT,
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            body = resp.read().decode("utf-8", "replace")
            print(f"HTTP {resp.status}")
            if body.strip():
                print(body)
            if resp.status not in (200, 202):
                raise SystemExit("IndexNow submission failed.")
    except urllib.error.HTTPError as exc:
        body = exc.read().decode("utf-8", "replace")
        print(f"HTTP {exc.code}")
        if body.strip():
            print(body)
        raise SystemExit("IndexNow submission failed.")
    print("IndexNow accepted the submission.")


def main() -> int:
    parser = argparse.ArgumentParser(description="Submit live sitemap URLs to IndexNow")
    parser.add_argument("--wait", action="store_true", help="Wait until key file and sitemap are deployed")
    parser.add_argument("--dry-run", action="store_true", help="Print URLs without submitting")
    parser.add_argument(
        "--changed-only",
        action="store_true",
        help="Submit only URLs changed since --base-ref (falls back to full submit if the ref is unusable)",
    )
    parser.add_argument("--base-ref", default="", help="Git ref to diff against for --changed-only (default HEAD~1)")
    parser.add_argument("--attempts", type=int, default=48)
    parser.add_argument("--delay", type=int, default=10)
    args = parser.parse_args()

    if args.wait:
        wait_for_key(args.attempts, args.delay)
        sitemap_urls = wait_for_sitemap(args.attempts, args.delay)
    else:
        status, body = fetch(KEY_LOCATION)
        if status != 200 or body.decode("utf-8", "replace").strip() != KEY:
            raise SystemExit("IndexNow key file is missing or does not match. Deploy the key file first.")
        status, body = fetch(cache_bust(SITEMAP_URL))
        if status != 200:
            raise SystemExit(f"Could not read live sitemap.xml (HTTP {status}).")
        sitemap_urls = parse_locs(body)
        print(f"Read {len(sitemap_urls)} URLs from live sitemap.")

    if args.changed_only:
        base_ref = args.base_ref or "HEAD~1"
        changed = changed_urls_since(base_ref, sitemap_urls)
        if changed is None:
            print(f"Base ref unavailable ({base_ref}); falling back to full sitemap submission.")
            candidates = [HOMEPAGE, *sitemap_urls]
        elif not changed:
            print(f"No HTML or sitemap changes since {base_ref}; nothing to submit.")
            return 0
        else:
            print(f"Changed since {base_ref}: {len(changed)} URL(s).")
            candidates = changed
    else:
        candidates = [HOMEPAGE, *sitemap_urls]

    urls = collect_submit_urls(candidates)
    submit(urls, dry_run=args.dry_run)
    return 0


if __name__ == "__main__":
    sys.exit(main())
