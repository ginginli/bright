#!/usr/bin/env python3
"""Sync public dataset versions and dates from data/site-meta.json."""

import argparse
import datetime
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
META_PATH = ROOT / "data" / "site-meta.json"

LONG_MONTHS = (
    "January|February|March|April|May|June|July|August|September|October|November|December"
)
SHORT_MONTHS = "Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec"


def read_site_meta():
    meta = json.loads(META_PATH.read_text(encoding="utf-8"))
    version = meta["wikiVersion"]
    updated = meta["siteUpdated"]
    dt = datetime.date.fromisoformat(updated)
    return {
        "version": version,
        "updated": updated,
        "long": f"{dt.day} {dt.strftime('%B')} {dt.year}",
        "short": f"{dt.day} {dt.strftime('%b')} {dt.year}",
        "month_day": f"{dt.strftime('%B')} {dt.day}, {dt.year}",
        "apa": f"{dt.year}, {dt.strftime('%B')} {dt.day}",
        "slash": dt.strftime("%Y/%m/%d"),
        "bib_month": dt.strftime("%b").lower(),
        "year": dt.year,
    }


def update_text(path, transform, dates):
    p = ROOT / path
    original = p.read_text(encoding="utf-8")
    updated = transform(original, dates)
    if updated != original:
        p.write_text(updated, encoding="utf-8")
    return updated != original


def update_bytes(path, transform, dates):
    p = ROOT / path
    original = p.read_bytes()
    updated = transform(original, dates)
    if updated != original:
        p.write_bytes(updated)
    return updated != original


def replace_json_citation_dates(text, dates):
    return re.sub(
        r'("citation": "[^"]+?\. )\d{1,2} [A-Z][a-z]+ \d{4}(\. https://)',
        lambda m: f"{m.group(1)}{dates['long']}{m.group(2)}",
        text,
    )


def update_datasets_catalog(text, dates):
    text = re.sub(r'"version": "[^"]+"', f'"version": "{dates["version"]}"', text)
    text = re.sub(r'"dateModified": "[^"]+"', f'"dateModified": "{dates["updated"]}"', text)
    text = replace_json_citation_dates(text, dates)
    json.loads(text)
    return text


def update_dataset_json(text, dates):
    text = re.sub(r'"published": "\d{4}-\d{2}-\d{2}"', f'"published": "{dates["updated"]}"', text)
    text = re.sub(
        r'(Bridger Western Wiki & Trello\. Bridger Western public datasets\. )\d{4}-\d{2}-\d{2}(\. https://)',
        lambda m: f"{m.group(1)}{dates['updated']}{m.group(2)}",
        text,
    )
    json.loads(text)
    return text


def update_dataset_csv(data, dates):
    return re.sub(
        rb"(?<=,)\d{4}-\d{2}-\d{2}(?=,)",
        dates["updated"].encode("ascii"),
        data,
    )


def update_bib(text, dates):
    text = re.sub(r"(% Exported: )\d{4}-\d{2}-\d{2}", lambda m: f"{m.group(1)}{dates['updated']}", text)
    text = re.sub(r"dataset version \d{4}\.\d{2}\.\d{2}", f"dataset version {dates['version']}", text)
    text = re.sub(r"(^\s*month\s*=\s*)\w+,", lambda m: f"{m.group(1)}{dates['bib_month']},", text, flags=re.M)
    return text


def update_ris(text, dates):
    text = re.sub(r"^(DA  - )\d{4}/\d{2}/\d{2}$", lambda m: f"{m.group(1)}{dates['slash']}", text, flags=re.M)
    text = re.sub(r"dataset version \d{4}\.\d{2}\.\d{2}", f"dataset version {dates['version']}", text)
    return text


def update_data_page(text, dates):
    text = re.sub(r'"version": "\d{4}\.\d{2}\.\d{2}"', f'"version": "{dates["version"]}"', text)
    text = re.sub(r'"dateModified": "\d{4}-\d{2}-\d{2}"', f'"dateModified": "{dates["updated"]}"', text)
    text = replace_json_citation_dates(text, dates)

    text = re.sub(
        r"Published \d{1,2} [A-Z][a-z]+ \d{4} for 2026 Alpha",
        f"Current version {dates['version']} (updated {dates['long']}) for 2026 Alpha",
        text,
    )
    text = re.sub(
        r"(<strong>Version:</strong> )(?:Bridger Western 2026 Alpha|\d{4}\.\d{2}\.\d{2} \(Bridger Western 2026 Alpha\))"
        r"(\. Community fishing sample labelled Alpha v0\.4\. <strong>Last updated:</strong> )"
        r"(?:\d{1,2} [A-Z][a-z]+ \d{4}|[A-Z][a-z]+ \d{1,2}, \d{4})",
        lambda m: (
            f"{m.group(1)}{dates['version']} (Bridger Western 2026 Alpha)"
            f"{m.group(2)}{dates['long']}"
        ),
        text,
    )
    text = re.sub(
        r"Datasets published \d{1,2} [A-Z][a-z]+ \d{4} for 2026 Alpha",
        f"Datasets version {dates['version']}, updated {dates['long']} for 2026 Alpha",
        text,
    )

    text = re.sub(
        rf"\b\d{{1,2}} (?:{LONG_MONTHS}) \d{{4}}\b",
        lambda m: dates["long"],
        text,
    )
    text = re.sub(
        rf"\b\d{{1,2}} (?:{SHORT_MONTHS}) \d{{4}}\b",
        lambda m: dates["short"],
        text,
    )
    text = re.sub(
        rf"\b(?:{LONG_MONTHS}) \d{{1,2}}, \d{{4}}\b",
        lambda m: dates["month_day"],
        text,
    )
    text = re.sub(
        rf"\(\d{{4}}, (?:{LONG_MONTHS}) \d{{1,2}}\)",
        lambda m: f"({dates['apa']})",
        text,
    )
    text = re.sub(r"dataset version \d{4}\.\d{2}\.\d{2}", f"dataset version {dates['version']}", text)

    marker = '<h2 class="section-title" id="version-history">Version History</h2>'
    if marker in text and f"<strong>{dates['version']}</strong>" not in text:
        section_start = text.index(marker)
        ul_start = text.index("<ul>", section_start)
        ul_end = text.index("</ul>", ul_start)
        existing = text[ul_start:ul_end]
        indent_match = re.search(r"\n([ \t]+)<li>", existing)
        indent = indent_match.group(1) if indent_match else "                        "
        entry = (
            f"{indent}<li><strong>{dates['version']}</strong>: dataset version, catalog metadata "
            f"and citation dates unified at {dates['version']}; Mares Leg now uses the official "
            "4% Epic fishing pool (six items, individual chance not listed); dataset dates are "
            "generated from site-meta.json.</li>\n"
        )
        insert_at = ul_start + len("<ul>\n")
        text = f"{text[:insert_at]}{entry}{text[insert_at:]}"
    return text


def update_llms_txt(text, dates):
    return re.sub(
        r"(Copy-paste citations, reuse terms, and CSV/JSON downloads dated )\d{1,2} [A-Z][a-z]+ \d{4}",
        lambda m: f"{m.group(1)}{dates['long']}",
        text,
    )


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()

    dates = read_site_meta()
    transforms = [
        ("data/datasets.json", update_datasets_catalog, "text"),
        ("data/bridger-western-weapon-dps.json", update_dataset_json, "text"),
        ("data/bridger-western-drop-rates.json", update_dataset_json, "text"),
        ("data/bridger-western-farming.json", update_dataset_json, "text"),
        ("data/bridger-western-weapon-dps.csv", update_dataset_csv, "bytes"),
        ("data/bridger-western-drop-rates.csv", update_dataset_csv, "bytes"),
        ("data/bridger-western-farming.csv", update_dataset_csv, "bytes"),
        ("data/bridger-western-datasets.bib", update_bib, "text"),
        ("data/bridger-western-datasets.ris", update_ris, "text"),
        ("data/index.html", update_data_page, "text"),
        ("llms.txt", update_llms_txt, "text"),
    ]

    changed = []
    for path, transform, mode in transforms:
        p = ROOT / path
        if mode == "bytes":
            original = p.read_bytes()
            updated = transform(original, dates)
        else:
            original = p.read_text(encoding="utf-8")
            updated = transform(original, dates)
        if updated != original:
            changed.append(path)
            if not args.check:
                if mode == "bytes":
                    p.write_bytes(updated)
                else:
                    p.write_text(updated, encoding="utf-8")

    if args.check:
        if changed:
            print("Dataset dates are out of date: " + ", ".join(changed))
            sys.exit(1)
        print(f"Dataset dates are up to date ({dates['version']} / {dates['updated']}).")
    else:
        if changed:
            print(f"Synced dataset dates to {dates['version']} / {dates['updated']}: " + ", ".join(changed))
        else:
            print(f"Dataset dates already at {dates['version']} / {dates['updated']}.")


if __name__ == "__main__":
    main()
