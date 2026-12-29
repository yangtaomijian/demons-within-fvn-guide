#!/usr/bin/env python3
"""Give the custom TOC independent ownership before browser initialization."""
from pathlib import Path
import sys

PANEL_ID = "dw-page-toc-panel"


def normalize(text):
    # Quarto's right-margin manager collapses and clones its native panel when
    # an aside or wide column is visible. Our responsive TOC lives on the left
    # on desktop and in a custom drawer on mobile; retain #TOC for scrollspy,
    # but do not expose its container to the native collision manager.
    # Also update Quarto's generated inline theme-transition selectors.
    return text.replace("quarto-margin-sidebar", PANEL_ID)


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
                updated = updated.replace(scripts, f'<template id="dw-map-scripts">{scripts}</template>')
                updated = updated.replace('dw-reference-v2b.js"', 'dw-reference-v2b.js?map=2"')
                updated = updated.replace('dw-reference-v2b.css"', 'dw-reference-v2b.css?map=2"')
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
