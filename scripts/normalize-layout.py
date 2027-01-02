#!/usr/bin/env python3
"""Give the custom TOC independent ownership before browser initialization."""
from pathlib import Path
from html import escape, unescape
import re
import sys

PANEL_ID = "dw-page-toc-panel"


def normalize(text):
    # Quarto's right-margin manager collapses and clones its native panel when
    # an aside or wide column is visible. Our responsive TOC lives on the left
    # on desktop and in a custom drawer on mobile; retain #TOC for scrollspy,
    # but do not expose its container to the native collision manager.
    # Also update Quarto's generated inline theme-transition selectors.
    return text.replace("quarto-margin-sidebar", PANEL_ID)


def story_overview(text, english):
    """Render the mobile list from the same Mermaid source before first paint."""
    graph = unescape(text.split('<pre class="mermaid mermaid-js">', 1)[1].split('</pre>', 1)[0])
    labels = dict(re.findall(r'^\s*(\w+)\s*(?:\[|\(\[)"([^"\n]+)"', graph, re.M))
    targets = dict(re.findall(r'^\s*click\s+(\w+)\s+href\s+"(#[^"]+)"', graph, re.M))
    sequence = (
        ('first',), ('warehouse',), ('normal', 'captured', 'endings'), ('early',),
        ('days',), ('bear', 'tiger'), ('merge',), ('wolf', 'wolfEnd'), ('sloth',),
        ('bath',), ('reprieve',), ('gunther',), ('garret',), ('gluttony',), ('finish',),
    )
    edges = ('days --> bear', 'days --> tiger', 'bear --> merge', 'tiger --> merge',
             'captured --> endings', 'wolf --> wolfEnd')
    normalized = ' '.join(re.sub(r'\|[^|\n]+\|', '', graph).split())
    if (not all(edge in normalized for edge in edges) or not targets or
            any(f'id="{url[1:]}"' not in text for url in targets.values()) or
            not targets.keys() <= {key for group in sequence for key in group}):
        raise ValueError('Check the story overview against the source graph')
    title = 'Story overview' if english else '主线概览'
    items = [f'<section class="dw-story-overview" aria-label="{title}">',
             '<ol class="dw-story-overview-list">']
    for group in sequence:
        branch = ' dw-story-overview-branches' if len(group) > 1 else ''
        items.append(f'<li class="dw-story-overview-step{branch}">')
        for key in group:
            label = escape(re.sub(r'<br\s*/?\s*>', ' · ', labels[key], flags=re.I))
            classes = 'dw-story-overview-node'
            if key in ('endings', 'wolfEnd'):
                classes += ' dw-story-overview-terminal'
            if key == 'finish':
                classes += ' dw-story-overview-final'
            if key in targets:
                items.append(f'<a class="{classes}" href="{escape(targets[key])}">{label}</a>')
            else:
                items.append(f'<span class="{classes}">{label}</span>')
        items.append('</li>')
    items.append('</ol></section>')
    return ''.join(items)


def main():
    output = Path(sys.argv[1]) if len(sys.argv) == 2 else Path(__file__).resolve().parents[1] / "_site"
    panels = 0
    for page in output.rglob("*.html"):
        if "site_libs" in page.relative_to(output).parts:
            continue
        text = page.read_text(encoding="utf-8")
        updated = normalize(text)
        route = page.relative_to(output).as_posix()
        if route in ("guide/choices.html", "en/guide/choices.html"):
            # Only the optional full map needs Quarto's diagram engine. Keep
            # both original URLs (and the language-specific relative base).
            scripts = ('<script src="../site_libs/quarto-diagram/mermaid.min.js"></script>\n'
                       '<script src="../site_libs/quarto-diagram/mermaid-init.js"></script>')
            if updated.count(scripts) != 1 or updated.count('<pre class="mermaid mermaid-js">') != 1:
                raise ValueError(f"{page}: review the generated Story Map before deferring it")
            if '<template id="dw-map-scripts">' not in updated:
                marker = '<details class="dw-story-map">'
                if updated.count(marker) != 1:
                    raise ValueError(f"{page}: expected one story map")
                overview = story_overview(updated, route.startswith('en/'))
                updated = updated.replace(marker, overview + marker)
                updated = updated.replace(scripts, f'<template id="dw-map-scripts">{scripts}</template>')
                updated = updated.replace('dw-reference-v2b.js"', 'dw-reference-v2b.js?map=3"')
                updated = updated.replace('dw-reference-v2b.css"', 'dw-reference-v2b.css?map=3"')
        if route in (
                "updates.html", "en/updates.html",
                "reference/interventions.html", "en/reference/interventions.html",
                "guide/choices.html", "en/guide/choices.html",
                "collectibles/memorium.html", "en/collectibles/memorium.html"):
            # Quarto's Safari scrollbar repaint schedules scrollTo(0, 0) after
            # initial fragment navigation. Do not discard a linked reading position.
            safari = "if (navigator.userAgent.indexOf('Safari') > 0 && navigator.userAgent.indexOf('Chrome') == -1)"
            # The historical note is a plain anchor. Active Memory slots and
            # Viewer panels already position themselves when they are revealed.
            repaint = ("location.hash !== '#mem-dawn-tournament'"
                       if route.endswith("collectibles/memorium.html") else "!location.hash")
            guarded = safari.replace("if (", f"if ({repaint} && ")
            if updated.count(safari) + updated.count(guarded) != 1:
                raise ValueError(f"{page}: check the generated Safari repaint before normalizing")
            updated = updated.replace(safari, guarded)
        count = updated.count(f'id="{PANEL_ID}"')
        if count > 1 or ('id="TOC"' in updated and count != 1):
            raise ValueError(f"{page}: expected one custom TOC panel, found {count}")
        if updated != text:
            page.write_text(updated, encoding="utf-8")
        panels += count
    if not panels:
        raise ValueError(f"{output}: no TOC panels found")
    print(f"Custom TOC ownership: {panels} panels; native #TOC and fragment IDs retained")


if __name__ == "__main__":
    main()
