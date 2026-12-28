#!/usr/bin/env python3
"""Rebuild a page's FAQPage JSON-LD from its visible Q&A.

Questions come from `#quick-answer` (h3 + following p) and `.faq-item`
blocks (h3 + .faq-answer). Every existing FAQPage block is removed and a
single new one is inserted after the BreadcrumbList (or before </head>).

Usage: python3 scripts/sync-faq-schema.py locations/horses stands/faq
"""
import html
import json
import re
import sys
from pathlib import Path


def text(fragment):
    fragment = re.sub(r'<(script|style)\b.*?</\1>', ' ', fragment, flags=re.S)
    fragment = re.sub(r'</(p|li|h3|h4|div)>', ' ', fragment)
    fragment = re.sub(r'<[^>]+>', '', fragment)
    return re.sub(r'\s+', ' ', html.unescape(fragment)).strip()


def balanced_div(src, start):
    depth, i = 0, start
    for m in re.finditer(r'<div\b|</div>', src[start:]):
        depth += 1 if m.group().startswith('<div') else -1
        if depth == 0:
            return src[start:start + m.end()]
    raise ValueError('unbalanced div')


def visible_qa(body):
    pairs = []
    qa = re.search(r'<section id="quick-answer".*?</section>', body, re.S)
    if qa:
        for q, a in re.findall(r'<h3>(.*?)</h3>\s*<p>(.*?)</p>', qa.group(0), re.S):
            pairs.append((text(q), text(a)))
    for m in re.finditer(r'<div class="faq-item">', body):
        item = balanced_div(body, m.start())
        q = re.search(r'<h[3-4][^>]*>(.*?)</h[3-4]>', item, re.S)
        a = re.search(r'<div class="faq-answer"[^>]*>', item)
        if q and a:
            pairs.append((text(q.group(1)), text(balanced_div(item, a.start()))))
        elif q:
            # Some older FAQ blocks put <p> directly after <h3> without a .faq-answer wrapper.
            answer = text(item[q.end():])
            if answer:
                pairs.append((text(q.group(1)), answer))
    seen, out = set(), []
    for q, a in pairs:
        if q not in seen:
            seen.add(q)
            out.append((q, a))
    return out


def sync(page):
    path = Path(page) / 'index.html'
    src = path.read_text()
    head, body = src.split('</head>', 1)
    pairs = visible_qa(body)
    if not pairs:
        print(f'{page}: no visible Q&A, skipped')
        return
    blocks = re.findall(r'\n\s*(?:<!--\s*FAQPage Schema\s*-->\s*)?<script type="application/ld\+json">.*?</script>', head, re.S)
    for b in blocks:
        if '"FAQPage"' in b:
            head = head.replace(b, '', 1)
    url = 'https://bridgerwestern.cc/' + page.strip('/').replace('index.html', '') + '/'
    schema = {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        'url': url,
        'mainEntity': [
            {'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}}
            for q, a in pairs
        ],
    }
    dump = json.dumps(schema, ensure_ascii=False, indent=4).replace('\n', '\n    ')
    block = f'\n\n    <!-- FAQPage Schema -->\n    <script type="application/ld+json">\n    {dump}\n    </script>'
    bc = re.search(r'\n\s*<script type="application/ld\+json">(?:(?!</script>).)*?"@type": "BreadcrumbList".*?</script>', head, re.S)
    if bc:
        head = head[:bc.end()] + block + head[bc.end():]
    else:
        head = head.rstrip() + block + '\n'
    path.write_text(head + '</head>' + body)
    print(f'{page}: {len(pairs)} questions, removed {sum(1 for b in blocks if "FAQPage" in b)} FAQPage block(s)')


if __name__ == '__main__':
    for arg in sys.argv[1:]:
        sync(arg.rstrip('/'))
