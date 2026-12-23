#!/usr/bin/env python3
"""Snapshot the official Bridger: Western II Trello board.

Writes data/trello-snapshot.json with every open card's text and last-activity
date. When a previous snapshot exists, prints which cards were added, removed,
or edited so the matching wiki pages can be rechecked.

Usage:
    python3 scripts/snapshot-trello.py
    python3 scripts/snapshot-trello.py --from-file /tmp/trello-board.json
"""

from __future__ import annotations

import argparse
import json
import sys
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

BOARD_ID = "ap00ZcZb"
BOARD_JSON_URL = f"https://trello.com/b/{BOARD_ID}.json"
USER_AGENT = "bridgerwestern-trello-snapshot/1.0"
REPO_ROOT = Path(__file__).resolve().parent.parent
SNAPSHOT_PATH = REPO_ROOT / "data" / "trello-snapshot.json"


def load_board(from_file: str | None) -> dict:
    if from_file:
        return json.loads(Path(from_file).read_text())
    req = urllib.request.Request(BOARD_JSON_URL, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(req, timeout=60) as resp:
        return json.load(resp)


def build_snapshot(board: dict) -> dict:
    lists = {l["id"]: l for l in board.get("lists", []) if not l.get("closed")}
    cards = [
        c for c in board.get("cards", [])
        if not c.get("closed") and c.get("idList") in lists
    ]
    cards.sort(key=lambda c: (lists[c["idList"]]["pos"], c["pos"]))

    return {
        "board": {
            "name": board.get("name"),
            "url": board.get("url"),
            "id": BOARD_ID,
            "dateLastActivity": board.get("dateLastActivity"),
        },
        "fetchedAt": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "lists": [
            {"id": l["id"], "name": l["name"]}
            for l in sorted(lists.values(), key=lambda l: l["pos"])
        ],
        "cards": [
            {
                "id": c["id"],
                "shortLink": c.get("shortLink"),
                "url": c.get("url"),
                "name": c.get("name"),
                "list": lists[c["idList"]]["name"],
                "labels": [lab.get("name") for lab in c.get("labels", []) if lab.get("name")],
                "dateLastActivity": c.get("dateLastActivity"),
                "desc": c.get("desc", ""),
            }
            for c in cards
        ],
    }


def diff(old: dict, new: dict) -> list[str]:
    old_cards = {c["id"]: c for c in old.get("cards", [])}
    new_cards = {c["id"]: c for c in new.get("cards", [])}
    lines = []
    for cid, c in new_cards.items():
        prev = old_cards.get(cid)
        if prev is None:
            lines.append(f"+ added   [{c['list']}] {c['name']}  {c['url']}")
        elif prev["desc"] != c["desc"] or prev["name"] != c["name"]:
            lines.append(f"~ edited  [{c['list']}] {c['name']}  {c['url']}")
    for cid, c in old_cards.items():
        if cid not in new_cards:
            lines.append(f"- removed [{c['list']}] {c['name']}  {c['url']}")
    return lines


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--from-file", help="Use a downloaded board JSON instead of fetching")
    args = parser.parse_args()

    snapshot = build_snapshot(load_board(args.from_file))

    if SNAPSHOT_PATH.exists():
        previous = json.loads(SNAPSHOT_PATH.read_text())
        changes = diff(previous, snapshot)
        print(f"Changes since {previous.get('fetchedAt')}: {len(changes)}")
        for line in changes:
            print(line)

    SNAPSHOT_PATH.write_text(json.dumps(snapshot, ensure_ascii=False, indent=2) + "\n")
    print(f"Wrote {SNAPSHOT_PATH.relative_to(REPO_ROOT)}: {len(snapshot['cards'])} cards, "
          f"{len(snapshot['lists'])} lists, fetched {snapshot['fetchedAt']}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
