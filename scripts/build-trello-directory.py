#!/usr/bin/env python3
"""Build the Trello card directory assets for /bridger-western-trello/.

Reads data/trello-snapshot.json and data/trello-card-map.json and produces:

  data/trello-index.json       compact directory of all real (non-placeholder)
                               cards with their internal wiki link (or none),
                               served statically for the client-side search.
  data/trello-changelog.json   structured change log between snapshots,
                               maintained via data/trello-changelog-state.json.
  bridger-western-trello/index.html
                               refreshes the static SEO blocks between
                               <!-- CARDS-STATIC:START/END --> markers plus the
                               live counts in the Direct Answer and hero.

No outbound trello.com links are generated: card shortLinks are emitted as
plain <code> text only, and cards without a wiki page expand in place.

Usage:
    python3 scripts/build-trello-directory.py            # build everything
    python3 scripts/build-trello-directory.py --report   # mapping coverage
"""

from __future__ import annotations

import argparse
import hashlib
import json
import re
import sys
from collections import Counter
from datetime import datetime, timezone
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
SNAPSHOT_PATH = REPO_ROOT / "data" / "trello-snapshot.json"
MAP_PATH = REPO_ROOT / "data" / "trello-card-map.json"
INDEX_PATH = REPO_ROOT / "data" / "trello-index.json"
CHANGELOG_PATH = REPO_ROOT / "data" / "trello-changelog.json"
STATE_PATH = REPO_ROOT / "data" / "trello-changelog-state.json"
PAGE_PATH = REPO_ROOT / "bridger-western-trello" / "index.html"

STATIC_START = "<!-- CARDS-STATIC:START -->"
STATIC_END = "<!-- CARDS-STATIC:END -->"

DESC_LIMIT = 700

# ---------------------------------------------------------------------------
# Curated card -> wiki mapping.
# tier: "page" = dedicated internal page; "hub" = section/hub page; None = none.
# Names are matched after normalisation (suffix after " — " stripped, "(wip)"
# removed, case/punctuation folded).
# ---------------------------------------------------------------------------

CURATED: dict[str, tuple[str, str]] = {
    # Stands
    "corpse parts": ("/stands/practical-acquisition/", "page"),
    "arrow shards": ("/stands/arrow-shard/", "page"),
    "stand arrows": ("/stands/stand-arrows/", "page"),
    "kraftwerk": ("/stands/kraftwerk/", "page"),
    "stone free": ("/stands/stone-free/", "page"),
    "oyecomova": ("/stands/oyecomova/", "page"),
    "green day": ("/stands/green-day/", "page"),
    "sticky fingers": ("/stands/sticky-fingers/", "page"),
    "c moon": ("/stands/c-moon/", "page"),
    "d4c l lt": ("/stands/d4c/", "page"),
    "d4c": ("/stands/d4c/", "page"),
    "cream": ("/stands/cream/", "page"),
    "star platinum": ("/stands/star-platinum/", "page"),
    "the hand": ("/stands/the-hand/", "page"),
    "weather report": ("/stands/weather-report/", "page"),
    "king crimson": ("/stands/king-crimson/", "page"),
    "soft wet josefumi s": ("/stands/soft-and-wet/", "page"),
    "soft wet": ("/stands/soft-and-wet/", "page"),
    "the world": ("/stands/the-world/", "page"),
    "twau": ("/stands/twau/", "page"),
    "star platinum the world": ("/stands/star-platinum-the-world/", "page"),
    "silver chariot": ("/stands/silver-chariot/", "page"),
    "magicians red": ("/stands/magicians-red/", "page"),
    "magician s red": ("/stands/magicians-red/", "page"),
    "crazy diamond": ("/stands/crazy-diamond/", "page"),
    "killer queen": ("/stands/killer-queen/", "page"),
    "gold experience": ("/stands/gold-experience/", "page"),
    "purple haze": ("/stands/purple-haze/", "page"),
    "white snake": ("/stands/whitesnake/", "page"),
    "whitesnake": ("/stands/whitesnake/", "page"),
    "hierophant green": ("/stands/hierophant-green/", "page"),
    "cream starter": ("/stands/cream-starter/", "page"),
    "oasis": ("/stands/oasis/", "page"),
    "metallica": ("/stands/metallica/", "page"),
    "emperor": ("/stands/emperor/", "page"),
    "white album": ("/stands/white-album/", "page"),
    "mr president": ("/stands/mr-president/", "page"),
    "the fool": ("/stands/the-fool/", "page"),
    "tusk 1 4": ("/stands/tusk-acts/", "page"),
    "tusk": ("/stands/tusk-acts/", "page"),
    "ball breaker": ("/stands/ball-breaker/", "page"),
    "six pistols": ("/stands/six-pistols/", "page"),
    "catch the rainbow": ("/stands/catch-the-rainbow/", "page"),
    "chocolate disco": ("/stands/chocolate-disco/", "page"),
    "oh lonesome me": ("/stands/oh-lonesome-me/", "page"),
    "hermit purple": ("/stands/hermit-purple/", "page"),
    "tubular bells": ("/stands/tubular-bells/", "page"),
    "hey ya": ("/stands/hey-ya/", "page"),
    "20th century boy": ("/stands/20th-century-boy/", "page"),
    "mandom": ("/stands/mandom/", "page"),
    # Cleric Alignment
    "cleric npc obtainment": ("/guides/cleric/obtainment/", "page"),
    "the boundary progression": ("/guides/cleric/progression/", "page"),
    "the crucible": ("/locations/crucible/", "page"),
    "clockwork arm": ("/items/clockwork-arm/", "page"),
    "construction terra": ("/guides/cleric/terra/", "page"),
    "fire ignis": ("/guides/cleric/ignis/", "page"),
    "deconstruction nihil": ("/guides/cleric/nihil/", "page"),
    "hymnal cantus": ("/guides/cleric/cantus/", "page"),
    "cleric": ("/guides/cleric/", "hub"),
    # Trading
    "rokakaka fruit": ("/items/rokakaka-fruit/", "page"),
    # Quests
    "can questline": ("/guides/quests/can-questline/", "page"),
    "c moon quest": ("/guides/quests/c-moon-quest/", "page"),
    "hunt the vampire": ("/guides/quests/hunt-the-vampire/", "page"),
    "road to spin quest": ("/guides/quests/road-to-spin/", "page"),
    "super spin": ("/guides/quests/super-spin/", "page"),
    "wrecking ball quest": ("/guides/quests/wrecking-ball-quest/", "page"),
    "salt quest": ("/guides/quests/salt-quest/", "page"),
    "sniper quest": ("/guides/quests/sniper-quest/", "page"),
    "deliver 10 letters": ("/guides/quests/deliver-10-letters/", "page"),
    "hunt 5 outlaws": ("/guides/quests/hunt-5-outlaws/", "page"),
    "shabon quest": ("/guides/quests/shabon-quest/", "page"),
    "deliver mail to the old church": ("/guides/quests/deliver-mail-to-the-old-church/", "page"),
    # Items with dedicated pages
    "silver dagger": ("/items/silver-dagger/", "page"),
    "a bag of table salt": ("/items/salt/", "page"),
    "salt": ("/items/salt/", "page"),
    "lasso": ("/items/lasso/", "page"),
    "steel wireset": ("/items/steel-wireset/", "page"),
    "coin": ("/items/coin/", "page"),
    "stand discs": ("/items/stand-discs/", "page"),
    "meteor shard": ("/items/meteor-shard/", "page"),
    "dogbane herb": ("/items/dogbane-herb/", "page"),
    "flame arrow pack": ("/items/flame-arrow-pack/", "page"),
    "arrow pack": ("/items/arrow-pack/", "page"),
    "wooden stake": ("/items/wooden-stake/", "page"),
    "stars essence": ("/stands/star-platinum-the-world/", "hub"),
    "pickaxe": ("/items/pickaxe/", "page"),
    "pickaxe girl": ("/items/pickaxe/", "hub"),
    "ore vein locations": ("/items/pickaxe/", "hub"),
    # NPCs with dedicated pages
    "mystic": ("/locations/npcs/mystic/", "page"),
    "jim bridga": ("/locations/npcs/jim-bridga/", "page"),
    "vance": ("/locations/npcs/vance/", "page"),
    "wesley": ("/locations/npcs/wesley/", "page"),
    "will zeppeli": ("/locations/npcs/will-zeppeli/", "page"),
    "the professional": ("/locations/npcs/the-professional/", "page"),
    "the vampire insider": ("/locations/npcs/vampire-insider/", "page"),
    "salt sensei": ("/locations/npcs/salt-sensei/", "page"),
    "pucci": ("/locations/npcs/pucci/", "page"),
    "gyro": ("/locations/gyro/", "page"),
    "wekapipo": ("/locations/wekapipo/", "page"),
    "bridger post girl zer i": ("/locations/npcs/bridger-post-girl/", "page"),
    "bridger post girl zeri": ("/locations/npcs/bridger-post-girl/", "page"),
    "astronomer": ("/locations/npcs/astronomer/", "page"),
    "doctor": ("/locations/npcs/doctor/", "page"),
    "conspicuous vampire nether realm": ("/locations/npcs/conspicuous-vampire/", "page"),
    "inconspicuous vampire": ("/locations/npcs/inconspicuous-vampire/", "page"),
    "priest": ("/locations/npcs/priest/", "page"),
    "priest 2": ("/locations/npcs/priest-2/", "page"),
    "flint": ("/locations/npcs/flint/", "page"),
    "seamstress": ("/locations/npcs/seamstress/", "page"),
    "hat vendor": ("/locations/npcs/hat-vendor/", "page"),
    "alignment swapper": ("/locations/npcs/alignment-swapper/", "page"),
    "arms dealer": ("/locations/npcs/arms-dealer/", "page"),
    "jailer": ("/locations/npcs/jailer/", "page"),
    # Locations
    "horse stables": ("/locations/horses/", "hub"),
    "horse info": ("/locations/horses/", "hub"),
    "gun store": ("/locations/gun-store/", "page"),
    "general store": ("/locations/general-store/", "page"),
    "sheriff s department": ("/locations/sheriff-department/", "page"),
    "bounty board": ("/locations/bounty-board/", "page"),
    "tailor": ("/locations/tailor/", "page"),
    "seamster": ("/locations/tailor/", "hub"),
    "barbershop": ("/locations/barbershop/", "page"),
    "outlaw camp dealer": ("/locations/outlaw-camp-dealer/", "page"),
    "red corner fight club": ("/locations/red-corner-fight-club/", "page"),
    "bank": ("/locations/bank/", "page"),
    "map": ("/locations/map/", "page"),
    "spawn locations": ("/locations/spawn-locations/", "page"),
    "mini safe locations info": ("/locations/loot/", "hub"),
    "openable chest locations": ("/locations/loot/", "hub"),
    # Guides / mechanics
    "character creation": ("/guides/beginner-guide/", "hub"),
    "alignments": ("/alignments/", "page"),
    "tier 4": ("/guides/vampire/", "hub"),
    "ocular prowess": ("/cards/high-noon/", "hub"),
    "aging": ("/guides/mechanics/", "hub"),
    "seasons and seasonal events": ("/guides/mechanics/", "hub"),
    "parties": ("/guides/mechanics/", "hub"),
    "gangs": ("/guides/mechanics/", "hub"),
    "climbing": ("/guides/mechanics/", "hub"),
    "manual wiping": ("/guides/mechanics/", "hub"),
    "character slots vessels": ("/guides/mechanics/", "hub"),
    "careers": ("/guides/mechanics/", "hub"),
    "worthiness": ("/stands/how-to-get-stand/", "hub"),
    "trivia": ("/guides/trivia/", "page"),
    "controls": ("/guides/controls/", "page"),
    "getting moola xp in the early game": ("/guides/beginner-guide/", "hub"),
    # Weapons groups
    "mares leg": ("/weapons/mares-leg/", "page"),
    # Cards
    "cards": ("/cards/", "hub"),
    "mud witch": ("/cards/how-to-get-cards/", "page"),
    "sancta irae": ("/cards/sancta-irae/", "page"),
    "high noon": ("/cards/high-noon/", "page"),
    "list wip": ("/cards/all-cards/", "hub"),
}

# Blanket mapping per list: everything not matched above maps to this hub.
LIST_DEFAULT: dict[str, tuple[str, str]] = {
    "Stand Skins": ("/stands/skins/", "hub"),
    "Weapons": ("/weapons/", "hub"),
    "Items & Utilities": ("/items/", "hub"),
    "NPCs": ("/locations/npcs/", "hub"),
    "Cards": ("/cards/all-cards/", "hub"),
    "Vampire Alignment": ("/guides/vampire/", "hub"),
    "Wildlife": ("/guides/wildlife/", "hub"),
    "Enemies": ("/guides/enemies/", "hub"),
    "Brew(lax)ing": ("/guides/brewing/", "hub"),
    "Bosses & Events": ("/guides/bosses/", "hub"),
    "Crafting": ("/guides/crafting/", "hub"),
    "Mining & Metallurgy": ("/guides/mining/", "hub"),
    "Tips": ("/guides/tips/", "hub"),
    "TBA | To be added": ("/guides/upcoming/", "hub"),
    "Tree Chopping": ("/guides/tree-chopping/", "hub"),
    "Names and Appearance": ("/guides/appearance/", "hub"),
    "Fishing": ("/fishing/", "hub"),
    "Locations": ("/locations/", "hub"),
    "Quests": ("/guides/quests/", "hub"),
    "Gamemodes": ("/bridger-western-trello/", "hub"),
    "Bridgmas 2026": ("/guides/bridgmas-2026/", "hub"),
    "Halloween 2026 [INACTIVE]": ("/guides/halloween-2026/", "hub"),
    "Trading": ("/items/", "hub"),
    "Cleric Alignment": ("/guides/cleric/", "hub"),
    "Mechanics": ("/guides/mechanics/", "hub"),
}

# Lists whose cards are board meta / headers with no wiki value.
LIST_NONE = {"Advert", "Bridgmas 2026", "Halloween 2026 [INACTIVE]",
             "Wiping | Limbo [DISABLED]"}

# Header/section cards inside a list (start with a dash and uppercase).
HEADER_RE = re.compile(r"^-")


def norm(name: str) -> str:
    """Normalise a card name for matching."""
    s = name or ""
    s = re.sub(r"\s*[—–-]\s*(updated showcase|new move|refresh|move changes|"
               r"pilot changes|lasso synergy|gifs added|updated).*$", "", s, flags=re.I)
    s = re.sub(r"\s*\(wip\)", "", s, flags=re.I)
    s = re.sub(r"\s*\[.*?\]", "", s)
    s = s.replace("’", "'").replace("–", "-").replace("—", "-")
    s = re.sub(r"[^a-z0-9]+", " ", s.lower())
    s = re.sub(r"\s+", " ", s).strip()
    # collapse doubled spaces introduced by punctuation
    return s


def is_placeholder(name: str) -> bool:
    s = (name or "").strip()
    return not s or set(s) <= set("-—–_ㅤ ") or s.startswith("---")


def is_header_card(card: dict) -> bool:
    return bool(HEADER_RE.match((card["name"] or "").strip()))


def load_map() -> dict:
    if MAP_PATH.exists():
        return json.loads(MAP_PATH.read_text())
    return {}


def map_card(card: dict, extra_map: dict) -> dict | None:
    """Return {'url', 'tier'} for a card, or None when no wiki target."""
    name = (card["name"] or "").strip()
    if is_header_card(card) or name.lower() == "-info-":
        return None
    key = norm(name)
    # direct shortLink override wins
    override = extra_map.get(card.get("shortLink") or "")
    if override:
        return {"url": override["url"], "tier": override.get("tier", "page")}
    hit = CURATED.get(key)
    if hit:
        return {"url": hit[0], "tier": hit[1]}
    default = LIST_DEFAULT.get(card["list"])
    if default and card["list"] not in LIST_NONE:
        return {"url": default[0], "tier": default[1]}
    return None


def build_index(snapshot: dict, extra_map: dict) -> tuple[list[dict], Counter, Counter]:
    cards = [c for c in snapshot["cards"] if not is_placeholder(c["name"])]
    out = []
    tiers = Counter()
    per_list_total = Counter()
    per_list_linked = Counter()
    for c in cards:
        target = map_card(c, extra_map)
        tier = target["tier"] if target else "none"
        if not target:
            # header cards in no-default lists are just structure
            tier = "none" if not is_header_card(c) else "header"
        tiers[tier] += 1
        per_list_total[c["list"]] += 1
        if tier in ("page", "hub"):
            per_list_linked[c["list"]] += 1
        desc = (c.get("desc") or "").strip()
        # strip markdown image noise for the compact index
        desc = re.sub(r"!\[[^\]]*\]\([^)]*\)", "", desc)
        desc = desc[:DESC_LIMIT]
        out.append({
            "shortLink": c.get("shortLink"),
            "name": c["name"],
            "list": c["list"],
            "labels": c.get("labels", []),
            "date": (c.get("dateLastActivity") or "")[:10],
            "desc": desc,
            "wiki": target,
        })
    return out, tiers, per_list_linked


def card_digest(snapshot: dict) -> dict:
    digest = {}
    for c in snapshot["cards"]:
        digest[c["id"]] = hashlib.sha1(
            f"{c['name']}\n{c.get('desc','')}\n{c['list']}".encode()
        ).hexdigest()
    return digest


def update_changelog(snapshot: dict) -> list[dict] | None:
    """Append a changelog entry when the board changed since the last run."""
    state = json.loads(STATE_PATH.read_text()) if STATE_PATH.exists() else None
    changelog = json.loads(CHANGELOG_PATH.read_text()) if CHANGELOG_PATH.exists() else {"entries": []}
    digest = card_digest(snapshot)
    if state is None:
        # First automated run: record state only; the initial Dec 23 -> 25
        # entry is already seeded in trello-changelog.json by hand.
        STATE_PATH.write_text(json.dumps({
            "fetchedAt": snapshot["fetchedAt"],
            "digest": digest,
        }, ensure_ascii=False, indent=2) + "\n")
        return None

    old_digest: dict = state["digest"]
    added, removed, edited = [], [], []
    for cid, h in digest.items():
        if cid not in old_digest:
            added.append(cid)
        elif old_digest[cid] != h:
            edited.append(cid)
    for cid in old_digest:
        if cid not in digest:
            removed.append(cid)
    if not (added or removed or edited):
        return None

    def cards_for(ids: list[str]) -> list[dict]:
        by_id = {c["id"]: c for c in snapshot["cards"]}
        return [{"shortLink": by_id[i]["shortLink"], "name": by_id[i]["name"],
                 "list": by_id[i]["list"]} for i in ids if i in by_id]

    entry = {
        "snapshotDate": snapshot["fetchedAt"][:10],
        "previousDate": state.get("fetchedAt", "")[:10],
        "counts": {"added": len(added), "removed": len(removed), "edited": len(edited)},
        "added": cards_for(added),
        "removed": cards_for(removed),
        "edited": cards_for(edited),
    }
    changelog.setdefault("entries", []).append(entry)
    # keep the 12 most recent entries
    changelog["entries"] = changelog["entries"][-12:]
    CHANGELOG_PATH.write_text(json.dumps(changelog, ensure_ascii=False, indent=2) + "\n")
    STATE_PATH.write_text(json.dumps({
        "fetchedAt": snapshot["fetchedAt"],
        "digest": digest,
    }, ensure_ascii=False, indent=2) + "\n")
    return entry


def esc(s: str) -> str:
    return (s or "").replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def static_cards_html(index: list[dict]) -> str:
    """Render every card that has an internal link, grouped by list."""
    by_list: dict[str, list[dict]] = {}
    for c in index:
        if c["wiki"]:
            by_list.setdefault(c["list"], []).append(c)
    parts = []
    for list_name in sorted(by_list, key=lambda l: (-len(by_list[l]), l)):
        cards = by_list[list_name]
        lid = re.sub(r"[^a-z0-9]+", "-", list_name.lower()).strip("-")
        parts.append(f'<h3 class="dir-list-title" id="dir-{esc(lid)}">{esc(list_name)} — Bridger Western Trello '
                     f'<span class="dir-count">{len(cards)}</span></h3>')
        parts.append(
            f'<p class="dir-note">Bridger Western Trello {esc(list_name)} list: every card below '
            f'opens an internal wiki page based on the Bridger Western Trello board snapshot.</p>'
        )
        parts.append('<ul class="dir-cards">')
        for c in cards:
            url = c["wiki"]["url"]
            tier = c["wiki"]["tier"]
            tier_cls = "dir-tier-page" if tier == "page" else "dir-tier-hub"
            tier_label = "Bridger Western Trello guide" if tier == "page" else "Section"
            date = c["date"]
            sl = esc(c["shortLink"] or "")
            parts.append(
                f'<li class="dir-card"><a class="dir-card-link" href="{esc(url)}">'
                f'{esc(c["name"])}</a> '
                f'<span class="dir-tier {tier_cls}">{tier_label}</span> '
                f'<span class="dir-meta"><time datetime="{esc(date)}">{esc(date)}</time>'
                f'{f" <code>{sl}</code>" if sl else ""}</span></li>'
            )
        parts.append("</ul>")
    return "\n".join(parts)


def update_page(snapshot: dict, tiers: Counter) -> None:
    html = PAGE_PATH.read_text()
    n_lists = len(snapshot["lists"])
    n_cards = len(snapshot["cards"])
    real_cards = n_cards - sum(1 for c in snapshot["cards"] if is_placeholder(c["name"]))
    linked = tiers.get("page", 0) + tiers.get("hub", 0)

    block = (
        f'{STATIC_START}\n'
        f'<p class="dir-note">Every card below opens an internal wiki page — '
        f'{linked} of {real_cards} content cards are linked; the rest live in the '
        f'searchable directory underneath. Card codes are plain-text source '
        f'references, not outbound links.</p>\n'
        f'{static_cards_html(index_cache)}\n'
        f'{STATIC_END}'
    )
    if STATIC_START in html and STATIC_END in html:
        pre = html[: html.index(STATIC_START)]
        post = html[html.index(STATIC_END) + len(STATIC_END):]
        html = pre + block + post
    else:
        marker = '<section id="card-directory-dynamic"'
        if marker in html:
            html = html.replace(marker, f'<section id="card-directory-static" class="container" style="margin-top:8px;">\n'
                                        f'<h2 class="section-title" id="card-directory-static-heading">🗂 Card Directory — linked to wiki pages</h2>\n'
                                        f'{block}\n</section>\n{marker}', 1)
        else:
            raise SystemExit("No insertion point found: add the dynamic directory section first")

    # live counts in the hero subtitle / direct answer
    html = re.sub(r"\d+ lists and \d+ open cards",
                  f"{n_lists} lists and {n_cards} open cards", html)
    html = re.sub(r"<strong>\d+ lists</strong>", f"<strong>{n_lists} lists</strong>", html)
    html = re.sub(r"<strong>\d+ open cards</strong>", f"<strong>{n_cards} open cards</strong>", html)

    PAGE_PATH.write_text(html)
    print(f"Updated {PAGE_PATH.relative_to(REPO_ROOT)}: {n_lists} lists, {n_cards} cards "
          f"({real_cards} content, {linked} linked, tiers={dict(tiers)})")


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--report", action="store_true", help="print mapping coverage only")
    args = parser.parse_args()

    snapshot = json.loads(SNAPSHOT_PATH.read_text())
    extra_map = {k: v for k, v in load_map().items()}

    global index_cache
    index, tiers, per_list_linked = build_index(snapshot, extra_map)
    index_cache = index

    if args.report:
        print("Tier coverage:", dict(tiers))
        print("\nPer-list linked/total:")
        total = Counter({c["list"]: 0 for c in index})
        for c in index:
            total[c["list"]] += 1
        for lst, tot in total.most_common():
            print(f"  {per_list_linked.get(lst,0):3d}/{tot:3d}  {lst}")
        unlinked = [c for c in index if not c["wiki"]]
        print(f"\nSample unlinked cards ({len(unlinked)}):")
        for c in unlinked[:40]:
            print(f"  [{c['list']}] {c['name']}")
        return 0

    INDEX_PATH.write_text(json.dumps({
        "fetchedAt": snapshot["fetchedAt"],
        "board": snapshot["board"],
        "lists": [l["name"] for l in snapshot["lists"]],
        "cards": index,
    }, ensure_ascii=False) + "\n")
    print(f"Wrote {INDEX_PATH.relative_to(REPO_ROOT)}: {len(index)} cards")

    entry = update_changelog(snapshot)
    if entry:
        print(f"Changelog entry appended: {entry['counts']}")
    else:
        print("Changelog: no changes since last state")

    update_page(snapshot, tiers)
    return 0


index_cache: list[dict] = []

if __name__ == "__main__":
    sys.exit(main())
