#!/usr/bin/env python3
"""
Build search-index.json from the HTML pages.

Existing entries are kept as-is (their keywords/descriptions are hand written),
so this only fills gaps: section entries for h2/h3 headings whose section
anchor is not indexed yet. Boilerplate sections (sources, related guides,
update stamps, numbered steps, keybind rows) are skipped on purpose.

Usage: python3 scripts/build-search-index.py [--check]
  --check  exit 1 if the index would change (for pre-commit / CI)
"""

import argparse
import json
import os
import re
import sys
from html.parser import HTMLParser

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INDEX_PATH = os.path.join(ROOT, "search-index.json")
MAX_DESCRIPTION = 220
MAX_KEYWORDS = 6
MAX_EXCERPT = 400
SKIP_TEXT = re.compile(
    r"^(step \d+|sources?\b|related\b|version\b|last verified\b|contents\b|table of contents\b"
    r"|on this page\b|extras?\b|[a-z] — )",
    re.IGNORECASE,
)
SKIP_ID = re.compile(r"^(related|sources?|contents$|toc$|page-update-meta|verif)")
EMOJI = re.compile(
    "[\U0001F000-\U0001FAFF\U00002600-\U000027BF\U00002190-\U000021FF\U00002B00-\U00002BFF"
    "\U0000FE0F\U000020E3\U00003030\U000030FB]"
)


def clean_text(parts):
    text = re.sub(r"\s+", " ", "".join(parts)).strip()
    return EMOJI.sub("", text).strip(" -–—|:")


class PageParser(HTMLParser):
    """Collect title, meta description and h2/h3 headings with an excerpt.

    A heading's anchor is the nearest enclosing <section id> / <article id>;
    if there is none, the heading's own id is used.
    """

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.title = ""
        self.meta_description = ""
        self.headings = []  # [{"id", "text", "excerpt"}]
        self._ids = []  # ids of open section/article elements, innermost last
        self._in_title = False
        self._in_heading = False
        self._buf = []
        self._pending = None  # heading whose text is final, excerpt still open
        self._skip_depth = 0

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "title":
            self._in_title = True
        elif tag == "meta" and a.get("name") == "description":
            self.meta_description = a.get("content", "").strip()
        elif tag in ("script", "style"):
            self._skip_depth += 1
        elif tag in ("h2", "h3"):
            self._flush()
            anchor = self._ids[-1] if self._ids else a.get("id")
            self._pending = {"id": anchor, "text": "", "excerpt": ""} if anchor else None
            self._in_heading = self._pending is not None
            self._buf = []
        elif tag in ("section", "article"):
            self._flush()
            self._ids.append(a.get("id"))

    def handle_endtag(self, tag):
        if tag == "title":
            self._in_title = False
        elif tag in ("script", "style"):
            self._skip_depth = max(0, self._skip_depth - 1)
        elif tag in ("h2", "h3") and self._in_heading:
            self._pending["text"] = clean_text(self._buf)
            self._in_heading = False
            self._buf = []
            if not self._pending["text"]:
                self._pending = None
        elif tag in ("section", "article"):
            self._flush()
            if self._ids:
                self._ids.pop()

    def handle_data(self, data):
        if self._in_title:
            self.title += data
        elif self._pending is not None and not self._skip_depth:
            self._buf.append(data)
            if not self._in_heading and sum(len(x) for x in self._buf) > MAX_EXCERPT:
                self._flush()

    def _flush(self):
        if self._pending is not None:
            self._pending["excerpt"] = "" if self._in_heading else clean_text(self._buf)
            self.headings.append(self._pending)
            self._pending = None
            self._in_heading = False
            self._buf = []

    def close(self):
        super().close()
        self._flush()


def collect_pages():
    pages = {}
    for dirpath, dirnames, filenames in os.walk(ROOT):
        dirnames[:] = [d for d in dirnames if not d.startswith(".") and d != "node_modules"]
        if "index.html" not in filenames:
            continue
        parser = PageParser()
        with open(os.path.join(dirpath, "index.html"), encoding="utf-8", errors="ignore") as f:
            parser.feed(f.read())
        parser.close()
        rel = os.path.relpath(dirpath, ROOT).replace(os.sep, "/")
        pages["/" if rel == "." else f"/{rel}/"] = parser
    return pages


def words_of(text):
    return [w for w in re.findall(r"[^\W_]+", text.lower(), re.UNICODE) if len(w) > 3]


def main_entry(url, parser):
    title = re.sub(r"\s*[|–—-]\s*Bridger Western.*$", "", parser.title).strip() or parser.title.strip()
    return {
        "title": title,
        "url": url,
        "category": "Guides" if url.startswith("/ru/") else url.strip("/").split("/")[0].capitalize(),
        "keywords": words_of(title)[:MAX_KEYWORDS],
        "description": parser.meta_description[:MAX_DESCRIPTION],
        "icon": "📄",
    }


def short_page_title(title):
    """'Bridger Western Alignments – All Four Factions Guide 2026' -> 'Alignments'."""
    t = re.sub(r"\s*\(\d{4}\)\s*$", "", title).strip()
    t = t.split(" – ")[0].split(" | ")[0]
    t = re.sub(r"^Bridger Western\s+", "", t)
    t = re.sub(r"\s+Bridger Western( \d{4})?$", "", t)
    return t.strip()


def is_table_noise(text):
    return text and text.count(" ") < len(text) / 12


def section_entry(page_entry, heading):
    page_title = short_page_title(page_entry["title"])
    text = heading["text"]
    title = text if page_title.lower() in text.lower() else f"{text} - {page_title}"
    keywords = list(dict.fromkeys([text.lower()] + words_of(text) + [page_title.lower()]))
    excerpt = "" if is_table_noise(heading["excerpt"]) else heading["excerpt"]
    description = excerpt[:MAX_DESCRIPTION].rstrip()
    if description and not description.endswith((".", "!", "?", ":", "…")):
        description += "…"
    return {
        "title": title,
        "url": f"{page_entry['url']}#{heading['id']}",
        "category": page_entry.get("category", "Guides"),
        "keywords": keywords[:MAX_KEYWORDS],
        "description": description or f"{text} on {page_title} (Bridger Western).",
        "icon": "🔖",
    }


def build():
    with open(INDEX_PATH, encoding="utf-8") as f:
        pages = json.load(f)["pages"]

    indexed = {e["url"] for e in pages}
    entries_by_path = {}
    for e in pages:
        entries_by_path.setdefault(e["url"].split("#")[0], []).append(e)

    site_pages = collect_pages()
    result = list(pages)
    added_main = 0
    for url in sorted(site_pages):
        if url not in entries_by_path:
            entry = main_entry(url, site_pages[url])
            result.append(entry)
            entries_by_path[url] = [entry]
            indexed.add(url)
            added_main += 1

    new_sections = {}
    for url, parser in site_pages.items():
        page_entries = entries_by_path.get(url)
        if not page_entries:
            continue
        page_entry = next((e for e in page_entries if "#" not in e["url"]), page_entries[0])
        for h in parser.headings:
            if f"{url}#{h['id']}" in indexed or SKIP_TEXT.match(h["text"]) or SKIP_ID.match(h["id"]):
                continue
            new_sections.setdefault(url, []).append(section_entry(page_entry, h))
            indexed.add(f"{url}#{h['id']}")
    added_sections = sum(len(v) for v in new_sections.values())

    # slot new section entries in right after that page's existing entries
    final = []
    for e in result:
        final.append(e)
        path = e["url"].split("#")[0]
        if e is entries_by_path[path][-1]:
            final.extend(new_sections.get(path, []))

    return {"pages": final}, added_main, added_sections


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--check", action="store_true")
    args = ap.parse_args()

    data, added_main, added_sections = build()
    output = json.dumps(data, ensure_ascii=False, indent=2) + "\n"

    if args.check:
        with open(INDEX_PATH, encoding="utf-8") as f:
            if f.read() != output:
                print(f"search-index.json is out of date (+{added_main} page, +{added_sections} section entries); run python3 scripts/build-search-index.py")
                sys.exit(1)
        print("search-index.json is up to date")
        return

    with open(INDEX_PATH, "w", encoding="utf-8") as f:
        f.write(output)
    print(f"search-index.json: {len(data['pages'])} entries (+{added_main} page, +{added_sections} section)")


if __name__ == "__main__":
    main()
