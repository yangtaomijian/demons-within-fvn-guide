#!/usr/bin/env python3
"""Verify the assembled bilingual custom-domain publication contract."""

from __future__ import annotations

from html import unescape
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import struct
import sys
import xml.etree.ElementTree as ET
from urllib.parse import unquote, urljoin, urlsplit


ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / "_site"
ORIGIN = "https://demons-within.carambi.com"
SITE_HOST = urlsplit(ORIGIN).netloc
ZH_ROOT = ORIGIN + "/"
EN_ROOT = ZH_ROOT + "en/"
PAGES = {
    "index.html",
    "discussions.html",
    "updates.html",
    "guide/profiles.html",
    "guide/choices.html",
    "guide/faq.html",
    "reference/interventions.html",
    "collectibles/cg.html",
    "collectibles/memorium.html",
}
GOOGLE_VERIFICATION_FILE = "googlef0776754787f4a8e.html"
CLOUDFLARE_ANALYTICS_SRC = "https://static.cloudflareinsights.com/beacon.min.js"
CLOUDFLARE_ANALYTICS_TOKEN = "b77469ef6c8b4b17af4a9f17ffdd8a65"
ZH_SITE_NAME = "Demons Within 玩家攻略"
EN_SITE_NAME = "Demons Within Player Guide"
SOCIAL_IMAGES = {
    "zh-CN": "assets/social/demons-within-zh-d28493379097.png",
    "en": "assets/social/demons-within-en-6fc420d4203f.png",
}
# Keep legacy card bytes at historical URLs; new cards use fingerprinted URLs.
SOCIAL_IMAGE_ALIASES = {
    "assets/social/demons-within-public-14.6-zh.png": "assets/social/demons-within-zh.png",
    "en/assets/social/demons-within-public-14.6-en.png": "en/assets/social/demons-within-en.png",
}
ZH_HOME_TITLE = "心魔在焉（Demons Within）Public 15.0 中文攻略"
EN_HOME_TITLE = "Demons Within Public 15.0 Player Guide"
ZH_HOME_DESCRIPTION = "《心魔在焉（Demons Within）》Public 15.0 FVN 中文攻略，涵盖本源之轮选择、分支与结局、CG、辞书和 Sprite Viewer 解锁条件。"
EN_HOME_DESCRIPTION = "Unofficial Demons Within Public 15.0 guide to Essence Wheel choices, branches, endings, CG scenes, Memory Codex entries and Sprite Viewer unlocks."
ZH_SITE_DESCRIPTION = "《心魔在焉（Demons Within）》Public 15.0 非官方中文玩家攻略，涵盖主线选择、结局、CG 与辞书收集。"
EN_SITE_DESCRIPTION = "An unofficial Public 15.0 player guide for Demons Within, covering story choices, endings, CGs, and Memory Codex unlocks."
ISSUES_URL = "https://github.com/yangtaomijian/demons-within-fvn-guide/issues"
FORBIDDEN_URL_PARTS = ("localhost", "file://", "/dw-guide", "/demons-within-fvn-guide/", "\\Users\\", "/Users/")
NS = {"sm": "http://www.sitemaps.org/schemas/sitemap/0.9"}
SEARCH_CORE_SOURCE = ROOT / "assets/dw-search-core.js"
SEARCH_ADAPTER_MARKER = "__dwSearchAdapter"


class Page(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.html: dict[str, str] = {}
        self.meta: list[dict[str, str]] = []
        self.links: list[dict[str, str]] = []
        self.references: list[tuple[str, str]] = []
        self.ids: set[str] = set()
        self.title = ""
        self._in_title = False
        self._in_body = False
        self._title_chunks: list[str] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        data = {key: value or "" for key, value in attrs}
        if tag == "html":
            self.html = data
        elif tag == "body":
            self._in_body = True
        elif tag == "meta":
            self.meta.append(data)
        elif tag == "link":
            self.links.append(data)
        elif tag == "title":
            if self.title:
                raise AssertionError("duplicate title")
            self._in_title = True
            self._title_chunks = []
        if self._in_body and data.get("id"):
            if data["id"] in self.ids:
                raise AssertionError(f"duplicate anchor id: {data['id']}")
            self.ids.add(data["id"])
        if self._in_body and data.get("name") and tag == "a":
            self.ids.add(data["name"])
        for attribute in ("href", "src"):
            if data.get(attribute):
                self.references.append((tag, data[attribute]))

    def handle_endtag(self, tag: str) -> None:
        if tag == "title" and self._in_title:
            self.title = unescape("".join(self._title_chunks).strip())
            self._in_title = False
        elif tag == "body":
            self._in_body = False

    def handle_data(self, data: str) -> None:
        if self._in_title:
            self._title_chunks.append(data)


def parse(path: Path) -> Page:
    page = Page()
    page.feed(path.read_text(encoding="utf-8"))
    return page


def one_meta(page: Page, key: str, path: Path, property_key: bool = False) -> str:
    attribute = "property" if property_key else "name"
    values = [item.get("content", "") for item in page.meta if item.get(attribute) == key]
    if len(values) != 1:
        raise AssertionError(f"{path}: expected exactly one {key}, found {len(values)}")
    return values[0]


def rel_links(page: Page, rel: str) -> list[dict[str, str]]:
    return [item for item in page.links if rel in item.get("rel", "").split()]


def page_url(root: str, logical: str) -> str:
    return root if logical == "index.html" else root + logical


def assert_clean_url(url: str, label: str) -> None:
    if any(part.casefold() in url.casefold() for part in FORBIDDEN_URL_PARTS):
        raise AssertionError(f"{label}: forbidden URL value {url}")


def expected_content_pages() -> dict[Path, tuple[str, str, str, str]]:
    expected: dict[Path, tuple[str, str, str, str]] = {}
    for logical in PAGES:
        expected[SITE / logical] = (logical, ZH_ROOT, "zh-CN", "zh_CN")
        expected[SITE / "en" / logical] = (logical, EN_ROOT, "en", "en_US")
    return expected


def verify_social_image_aliases() -> None:
    for alias, current in SOCIAL_IMAGE_ALIASES.items():
        source_alias = ROOT / alias.replace("en/", "site-en/", 1) if alias.startswith("en/") else ROOT / alias
        current_image = SITE / current
        if not current_image.is_file():
            raise AssertionError(f"{current_image}: current social image missing")
        source_current = ROOT / current.replace("en/", "site-en/", 1) if current.startswith("en/") else ROOT / current
        for path in (source_current, source_alias, SITE / alias):
            if not path.is_file() or path.read_bytes() != current_image.read_bytes():
                raise AssertionError(f"{path}: historical social image missing or differs from current card")


def verify_metadata() -> dict[Path, Page]:
    expected = expected_content_pages()
    actual = {
        path
        for path in SITE.rglob("*.html")
        if "site_libs" not in path.parts
        and path != SITE / "404.html"
        and path != SITE / GOOGLE_VERIFICATION_FILE
    }
    if actual != set(expected):
        raise AssertionError(f"content page set mismatch: {sorted(str(p.relative_to(SITE)) for p in actual)}")

    # The ordinary page title and description remain independent of the share card.
    previews = json.loads(Path(__file__).with_name("share-previews.json").read_text(encoding="utf-8"))
    if set(previews["pages"]) != {path.relative_to(SITE).as_posix() for path in expected}:
        raise AssertionError("Share preview page set mismatch")
    parsed: dict[Path, Page] = {}
    for path, (logical, root, language, locale) in expected.items():
        page = parse(path)
        parsed[path] = page
        canonical = page_url(root, logical)
        if page.html.get("lang") != language:
            raise AssertionError(f"{path}: html lang is {page.html.get('lang')!r}, expected {language}")
        if not page.title:
            raise AssertionError(f"{path}: missing title")
        description = one_meta(page, "description", path)
        approved = previews["pages"][path.relative_to(SITE).as_posix()]
        if page.title != approved["title"] or description != approved["description"]:
            raise AssertionError(f"{path}: page title or description mismatch")
        share_title = approved.get("share_title", page.title)
        share_description = approved.get("share_description", description)
        alt = previews["image_alt"]["en" if language == "en" else "zh"]
        canonicals = rel_links(page, "canonical")
        if len(canonicals) != 1 or canonicals[0].get("href") != canonical:
            raise AssertionError(f"{path}: canonical mismatch")

        for key, expected_value in (
            ("og:type", "website"),
            ("og:title", share_title),
            ("og:description", share_description),
            ("og:image:type", "image/png"),
            ("og:image:width", "1200"),
            ("og:image:height", "630"),
            ("og:image:alt", alt),
            ("og:url", canonical),
            ("og:locale", locale),
            ("og:site_name", EN_SITE_NAME if language == "en" else ZH_SITE_NAME),
        ):
            if one_meta(page, key, path, property_key=True) != expected_value:
                raise AssertionError(f"{path}: {key} mismatch")
        for key, expected_value in (
            ("twitter:card", "summary_large_image"),
            ("twitter:title", share_title),
            ("twitter:description", share_description),
            ("twitter:image:alt", alt),
        ):
            if one_meta(page, key, path) != expected_value:
                raise AssertionError(f"{path}: {key} mismatch")

        image = SOCIAL_IMAGES[language]
        image_url = root + image
        if one_meta(page, "og:image", path, property_key=True) != image_url:
            raise AssertionError(f"{path}: Open Graph image mismatch")
        if one_meta(page, "twitter:image", path) != image_url:
            raise AssertionError(f"{path}: Twitter image mismatch")
        source_image = ROOT / ("site-en" if language == "en" else "") / image
        published_image = SITE / ("en" if language == "en" else "") / image
        if not source_image.is_file() or not published_image.is_file() or source_image.read_bytes() != published_image.read_bytes():
            raise AssertionError(f"{path}: social image missing or changed in publication output")
        png = published_image.read_bytes()
        if png[:8] != b"\x89PNG\r\n\x1a\n" or struct.unpack(">II", png[16:24]) != (1200, 630):
            raise AssertionError(f"{path}: expected 1200x630 PNG")

        alternates = rel_links(page, "alternate")
        actual_alternates = {item.get("hreflang"): item.get("href") for item in alternates if item.get("hreflang")}
        expected_alternates = {
            "zh-CN": page_url(ZH_ROOT, logical),
            "en": page_url(EN_ROOT, logical),
        }
        if len(alternates) != 2 or actual_alternates != expected_alternates:
            raise AssertionError(f"{path}: hreflang mismatch: {actual_alternates}")
        if "x-default" in actual_alternates:
            raise AssertionError(f"{path}: unexpected x-default")

        if logical == "index.html":
            expected_title = EN_HOME_TITLE if language == "en" else ZH_HOME_TITLE
            expected_description = EN_HOME_DESCRIPTION if language == "en" else ZH_HOME_DESCRIPTION
            if page.title != expected_title or description != expected_description:
                raise AssertionError(f"{path}: homepage title or description mismatch")

        for value in [canonical, *actual_alternates.values(), one_meta(page, "og:url", path, True)]:
            assert_clean_url(value, str(path))
    return parsed


def sitemap_urls(path: Path) -> list[str]:
    root = ET.parse(path).getroot()
    return [node.text or "" for node in root.findall("sm:url/sm:loc", NS)]


def verify_sitemaps() -> None:
    for path, root in ((SITE / "sitemap.xml", ZH_ROOT), (SITE / "en/sitemap.xml", EN_ROOT)):
        urls = sitemap_urls(path)
        expected = {page_url(root, logical) for logical in PAGES}
        if len(urls) != len(expected) or len(set(urls)) != len(urls) or set(urls) != expected:
            raise AssertionError(f"{path}: sitemap URL set mismatch")
        for url in urls:
            assert_clean_url(url, str(path))
    robots = SITE / "robots.txt"
    if set(SITE.rglob("robots.txt")) != {robots}:
        raise AssertionError("expected only origin-root robots.txt")
    sitemap_lines = [
        line.strip()
        for line in robots.read_text(encoding="utf-8").splitlines()
        if line.strip().casefold().startswith("sitemap:")
    ]
    if sitemap_lines != [f"Sitemap: {ZH_ROOT}sitemap.xml", f"Sitemap: {EN_ROOT}sitemap.xml"]:
        raise AssertionError(f"{robots}: sitemap directive mismatch: {sitemap_lines}")


def public_url_for(path: Path) -> str:
    relative = path.relative_to(SITE).as_posix()
    return ZH_ROOT if relative == "index.html" else ZH_ROOT + relative


def output_target(url: str) -> tuple[Path, str]:
    parsed = urlsplit(url)
    if parsed.netloc and parsed.netloc != SITE_HOST:
        raise ValueError("external")
    if not parsed.path.startswith("/"):
        raise AssertionError(f"same-origin URL is not root-relative: {url}")
    relative = unquote(parsed.path.lstrip("/"))
    if not relative or relative.endswith("/"):
        relative += "index.html"
    return SITE / relative, unquote(parsed.fragment)


def verify_reference(source: Path, source_url: str, value: str, pages: dict[Path, Page]) -> None:
    if value.startswith(("data:", "mailto:", "tel:", "javascript:")):
        return
    absolute = urljoin(source_url, value)
    parsed = urlsplit(absolute)
    if parsed.scheme not in ("http", "https"):
        raise AssertionError(f"{source}: unsupported local reference {value}")
    if parsed.netloc != SITE_HOST:
        return
    assert_clean_url(absolute, str(source))
    target, fragment = output_target(absolute)
    if not target.is_file():
        raise AssertionError(f"{source}: broken internal reference {value} -> {target}")
    if fragment:
        if target.suffix != ".html":
            raise AssertionError(f"{source}: fragment points to non-HTML asset {value}")
        target_page = pages.setdefault(target, parse(target))
        if fragment not in target_page.ids:
            raise AssertionError(f"{source}: missing anchor {value}")


def verify_links_and_assets(pages: dict[Path, Page]) -> None:
    page_paths = sorted(expected_content_pages()) + [SITE / "404.html"]
    for path in page_paths:
        page = pages.setdefault(path, parse(path))
        source_url = public_url_for(path)
        for _, value in page.references:
            verify_reference(path, source_url, value, pages)

    css_url = re.compile(r"url\(\s*(['\"]?)([^)'\"]+)\1\s*\)")
    for path in SITE.rglob("*.css"):
        source_url = public_url_for(path)
        for _, value in css_url.findall(path.read_text(encoding="utf-8", errors="replace")):
            if value.startswith("#"):
                continue
            verify_reference(path, source_url, value, pages)

    for language_root in (SITE, SITE / "en"):
        for name in ("favicon.svg", "favicon-32x32.png", "apple-touch-icon.png"):
            if not (language_root / "assets" / name).is_file():
                raise AssertionError(f"missing favicon asset: {language_root / 'assets' / name}")


def verify_search(pages: dict[Path, Page]) -> None:
    for path, root in ((SITE / "search.json", SITE), (SITE / "en/search.json", SITE / "en")):
        records = json.loads(path.read_text(encoding="utf-8"))
        found_pages: set[str] = set()
        for record in records:
            href = record.get("href", "")
            if not href or href.startswith("/") or urlsplit(href).scheme or urlsplit(href).netloc:
                raise AssertionError(f"{path}: unsafe search href {href!r}")
            assert_clean_url(href, str(path))
            parsed = urlsplit(href)
            logical = unquote(parsed.path)
            target = root / logical
            if not target.is_file():
                raise AssertionError(f"{path}: missing search target {href}")
            found_pages.add(logical)
            if parsed.fragment:
                target_page = pages.setdefault(target, parse(target))
                if unquote(parsed.fragment) not in target_page.ids:
                    raise AssertionError(f"{path}: missing search anchor {href}")
        if found_pages != PAGES - {"discussions.html", "updates.html"}:
            raise AssertionError(f"{path}: search page set mismatch: {sorted(found_pages)}")


def verify_search_v2() -> None:
    core_paths = (
        SEARCH_CORE_SOURCE,
        SITE / "assets/dw-search-core.js",
        SITE / "en/assets/dw-search-core.js",
    )
    for path in core_paths:
        if not path.is_file():
            raise AssertionError(f"missing Search v2 core: {path}")
    source = SEARCH_CORE_SOURCE.read_bytes()
    for path in core_paths[1:]:
        if path.read_bytes() != source:
            raise AssertionError(f"Search v2 core differs from source: {path}")

    for path in expected_content_pages():
        text = path.read_text(encoding="utf-8")
        if path.name == "profiles.html":
            # The profile reader searches the full cast plus the safe guide index on demand.
            script, = re.findall(r'src="(/assets/profiles/profiles\.[0-9a-f]{12}\.js)"', text)
            app = (SITE / script.lstrip("/")).read_text()
            for marker in ("async guide()", "../search.json", "FOLIO.guide", "DATA", "NAMES", "HEAD"):
                if marker not in app:
                    raise AssertionError(f"{path}: missing reader integration {marker}")
            if any(x in text + app for x in ('id="privacy"', 'dw.profiles.spoilers', 'data-lock=', 'id="notice"')):
                raise AssertionError(f"{path}: obsolete spoiler controls")
            continue
        if SEARCH_ADAPTER_MARKER not in text:
            raise AssertionError(f"Search v2 adapter missing from guide page: {path}")


def verify_404(pages: dict[Path, Page]) -> None:
    path = SITE / "404.html"
    page = pages.setdefault(path, parse(path))
    if rel_links(page, "canonical") or rel_links(page, "alternate"):
        raise AssertionError("404.html must not be canonicalized or indexed as a language pair")
    robots = one_meta(page, "robots", path).casefold()
    if "noindex" not in robots:
        raise AssertionError("404.html must be noindex")
    expected_hrefs = {prefix + page for prefix in ("/", "/en/")
                      for page in ("", "guide/choices.html", "reference/interventions.html", "guide/faq.html")}
    actual_hrefs = {value for tag, value in page.references if tag == "a"}
    if actual_hrefs != expected_hrefs:
        raise AssertionError(f"404.html homepage links mismatch: {actual_hrefs}")
    expected_references = expected_hrefs | {
        "/assets/dw-cursor.css",
        "/assets/favicon.svg",
        "/assets/favicon-32x32.png",
        "/assets/apple-touch-icon.png",
    }
    actual_references = {value for _, value in page.references}
    if actual_references != expected_references:
        raise AssertionError(f"404.html root-relative references mismatch: {actual_references}")


def verify_discussion_cutover(pages: dict[Path, Page]) -> None:
    runtime = (ROOT / "assets/dw-discussion-runtime.html").read_text(encoding="utf-8")
    remote = (ROOT / "assets/dw-discussion-remote.html").read_text(encoding="utf-8")
    discussion_ui = (ROOT / "assets/dw-discussion-ui.html").read_text(encoding="utf-8")
    feedback_ui = (ROOT / "assets/dw-feedback-ui.html").read_text(encoding="utf-8")
    staging_prep = (ROOT / "scripts/prepare-staging-assets.py").read_text(encoding="utf-8")
    if runtime.count("mount.id = 'dw-public-discussion';") != 1 or "if (!context?.pageKey) return;" not in runtime:
        raise AssertionError("Discussion mount must be created once only for mapped article pages")
    page_keys = dict(re.findall(r"'(/(?:en/)?(?:guide|reference|collectibles)/[^']+\.html)': '([^']+)'", runtime))
    expected_keys = {
        f"/{prefix}{logical}": key
        for prefix in ("", "en/")
        for logical, key in (
            ("guide/choices.html", "guide.choices"), ("guide/faq.html", "guide.faq"),
            ("reference/interventions.html", "reference.interventions"),
            ("collectibles/cg.html", "collectibles.cg"),
            ("collectibles/memorium.html", "collectibles.memorium"),
        )
    }
    if page_keys != expected_keys:
        raise AssertionError("Discussion page-key map must contain exactly ten article paths and no homepages")
    for marker in (
        "location.hostname === 'dw-staging.carambi.com' ? 'staging'",
        "location.hostname === 'demons-within.carambi.com' ? 'production'",
        "meta('dw-discussion-environment') !== environment",
        "origin !== `https://${expectedApiHost}`",
    ):
        if marker not in remote:
            raise AssertionError(f"Remote transport environment guard missing: {marker}")
    if ("['fixture', 'staging-read', 'production']" not in discussion_ui
            or "runtime.mode === 'production'" not in discussion_ui):
        raise AssertionError("Production Discussion mode is not enabled")
    for marker in (
        "location.hostname === 'demons-within.carambi.com' && runtime?.mode === 'production'",
        "trigger.disabled = false;", "privateFeedback: 'Private feedback'", "privateFeedback: '私下反馈'",
        "action: active.mode === 'report' ? 'report_comment' : 'feedback_send'",
    ):
        if marker not in feedback_ui:
            raise AssertionError(f"Production Feedback activation missing: {marker}")
    if "action: 'discussion_post'" not in discussion_ui:
        raise AssertionError("Discussion Turnstile action mismatch")
    for marker in ("https://discussion-staging.carambi.com", "0x4AAAAAAFEW58ENHynCclX5"):
        if marker not in staging_prep:
            raise AssertionError("Staging-only config missing from staging asset preparation")

    for path, page in pages.items():
        if path == SITE / "404.html":
            continue
        logical = path.relative_to(SITE).as_posix()
        article = logical.removeprefix("en/") not in {"index.html", "discussions.html", "updates.html"}
        text = path.read_text(encoding="utf-8")
        # Quarto emits a dormant theme helper even when Giscus is not configured.
        # Reject the actual embed, configuration, or container instead.
        if any(marker in text for marker in (
            'script.src = "https://giscus.app/client.js";',
            '<input type="hidden" id="giscus-base-theme"',
            'class="giscus"',
            'script.dataset.category = "Guide Feedback";',
        )):
            raise AssertionError(f"{path}: active Giscus integration must not appear")
        # Standalone profiles have no comment thread or feedback runtime.
        if logical.removeprefix("en/") == "guide/profiles.html":
            if any(v in text for v in ("dw-discussion-", "__dwDiscussion", "dw-feedback-slot", "noindex")):
                raise AssertionError(f"{path}: unexpected discussion configuration or noindex")
            for marker in ('id="actions"', 'id="people"', 'id="app"', 'id="drawer"', '/assets/profiles/portraits.', '/assets/profiles/profiles.'):
                if marker not in text:
                    raise AssertionError(f"{path}: missing cast control or script {marker}")
            continue
        for name, expected in (
            ("dw-discussion-environment", "production"),
            ("dw-discussion-api", "https://discussion.carambi.com"),
            ("dw-discussion-turnstile-sitekey", "0x4AAAAAAFE9bmYvoR54zpRe"),
        ):
            if one_meta(page, name, path) != expected:
                raise AssertionError(f"{path}: incorrect production {name}")
        if (text.count("mount.id = 'dw-public-discussion';") != 1
                or text.count("window.__dwDiscussionRuntime = Object.freeze") != 1):
            raise AssertionError(f"{path}: expected one Discussion runtime/mount factory")
        if text.count("window.__dwDiscussionRemoteTransport = Object.freeze") != 1:
            raise AssertionError(f"{path}: expected one production-capable remote transport")
        if article and f"'{('/' + logical)}':" not in text:
            raise AssertionError(f"{path}: article path is not in Discussion map")
        footer_slots = re.findall(r'<button class="dw-feedback-slot"[^>]*>.*?</button>', text)
        if (len(footer_slots) != 1 or "disabled" not in footer_slots[0]
                or text.count("trigger.disabled = false;") != 1):
            raise AssertionError(f"{path}: Feedback must have one fail-closed slot with runtime activation")
        if re.search(r'<meta[^>]+name="robots"[^>]+noindex', text, re.I):
            raise AssertionError(f"{path}: staging noindex must not enter production HTML")
    if (SITE / "_headers").exists():
        raise AssertionError("staging-only _headers leaked into production output")
    for path in SITE.rglob("*"):
        if path.is_file():
            data = path.read_bytes()
            if b"https://discussion-staging.carambi.com" in data or b"0x4AAAAAAFEW58ENHynCclX5" in data:
                raise AssertionError(f"{path}: staging API or sitekey leaked into production output")


def verify_shared_discussion_identity() -> None:
    """Gate bilingual identity and artifacts without comparing translated content."""
    runtime = (ROOT / "assets/dw-discussion-runtime.html").read_text(encoding="utf-8")
    version_match = re.search(r"const guideVersion = '([^']+)';", runtime)
    if not version_match:
        raise AssertionError("Discussion guideVersion identity missing")
    version = version_match.group(1)
    source_map = dict(re.findall(r"'(/(?:en/)?(?:guide|reference|collectibles)/[^']+\.html)': '([^']+)'", runtime))
    chinese_paths = {path: key for path, key in source_map.items() if not path.startswith("/en/")}
    if not chinese_paths or len(source_map) != 2 * len(chinese_paths):
        raise AssertionError("Discussion bilingual page registry is incomplete")
    for path, key in chinese_paths.items():
        if source_map.get("/en" + path) != key:
            raise AssertionError(f"Discussion page_key pair mismatch: {path}")
        for paired in (path, "/en" + path):
            artifact = SITE / paired.lstrip("/")
            text = artifact.read_text(encoding="utf-8")
            versions = re.findall(r"const guideVersion = '([^']+)';", text)
            if versions != [version]:
                raise AssertionError(f"{artifact}: Discussion bilingual version mismatch")
            built_map = dict(re.findall(r"'(/(?:en/)?(?:guide|reference|collectibles)/[^']+\.html)': '([^']+)'", text))
            if built_map != source_map or built_map.get(paired) != key:
                raise AssertionError(f"{artifact}: Discussion page registry mismatch")
            for marker in ("window.__dwDiscussionRuntime = Object.freeze", "window.__dwDiscussionRemoteTransport = Object.freeze", "const mount = document.getElementById('dw-public-discussion')"):
                if text.count(marker) != 1:
                    raise AssertionError(f"{artifact}: Discussion runtime/transport/UI missing")
    for prefix in ("", "en/"):
        hub = SITE / prefix / "discussions.html"
        text = hub.read_text(encoding="utf-8")
        if "const mount = document.getElementById('dw-discussion-hub')" not in text:
            raise AssertionError(f"{hub}: shared Discussion hub artifact missing")
    print(f"Shared Discussion identity: {version}; {len(chinese_paths)} bilingual page_key pairs and runtime artifacts: PASS")


def verify_web_analytics() -> None:
    for path in expected_content_pages():
        text = path.read_text(encoding="utf-8")
        for marker in (CLOUDFLARE_ANALYTICS_SRC, CLOUDFLARE_ANALYTICS_TOKEN):
            if text.count(marker) != 1:
                raise AssertionError(f"{path}: expected one Cloudflare Web Analytics marker {marker!r}")

    for path in (SITE / "404.html", SITE / GOOGLE_VERIFICATION_FILE):
        text = path.read_text(encoding="utf-8")
        for marker in (CLOUDFLARE_ANALYTICS_SRC, CLOUDFLARE_ANALYTICS_TOKEN):
            if marker in text:
                raise AssertionError(f"{path}: unexpected Cloudflare Web Analytics marker {marker!r}")


def verify_public_docs() -> None:
    for path, description in (
        (ROOT / "_quarto.yml", ZH_SITE_DESCRIPTION),
        (ROOT / "site-en/_quarto.yml", EN_SITE_DESCRIPTION),
    ):
        expected = f'  description: "{description}"'
        if path.read_text(encoding="utf-8").count(expected) != 1:
            raise AssertionError(f"{path}: site-level description mismatch")

    parsed = urlsplit(ISSUES_URL)
    if (
        parsed.scheme != "https"
        or parsed.netloc != "github.com"
        or parsed.path != "/yangtaomijian/demons-within-fvn-guide/issues"
        or parsed.query
        or parsed.fragment
    ):
        raise AssertionError("future GitHub Issues URL is malformed")
    for path in (ROOT / "index.md", ROOT / "site-en/index.md", ROOT / "README.md"):
        if ISSUES_URL not in path.read_text(encoding="utf-8"):
            raise AssertionError(f"{path}: future GitHub Issues URL missing")


def main() -> None:
    pages = verify_metadata()
    content_count = len(pages)
    verify_social_image_aliases()
    verify_sitemaps()
    verify_links_and_assets(pages)
    verify_search(pages)
    verify_search_v2()
    verify_404(pages)
    verify_discussion_cutover(pages)
    verify_shared_discussion_identity()
    verify_web_analytics()
    verify_public_docs()
    print("Historical social image URLs preserved with legacy card bytes: 4/4")
    print(f"Indexable HTML pages: {content_count} ({len(PAGES)} Chinese + {len(PAGES)} English)")
    print(f"Canonical, description, language, OG, Twitter: {content_count}/{content_count}")
    print(f"Reciprocal hreflang pairs: {len(PAGES)}/{len(PAGES)}")
    print(f"Sitemap URLs: {len(PAGES)} Chinese + {len(PAGES)} English; home URLs normalized")
    print("Internal links, anchors, assets, favicons, and search targets: PASS")
    print(f"Search v2 core identity and adapter coverage: 3 cores + {len(expected_content_pages())} guide pages: PASS")
    print("Origin-root robots.txt points to both sitemaps; no /en/robots.txt; noindex 404 present: PASS")
    print("Carambi Discussion: ten mapped articles; home, Updates and summary pages have no article thread; Giscus absent; production API/sitekey and Feedback wiring: PASS")
    print("Staging API/sitekey absent from generated production output; no staging noindex header: PASS")
    print(f"Cloudflare Web Analytics: {content_count}/{content_count} content pages; excluded from 404 and verification HTML")
    print("Site descriptions and future GitHub Issues URL: PASS")


if __name__ == "__main__":
    try:
        main()
    except (AssertionError, ET.ParseError, OSError, ValueError, json.JSONDecodeError) as error:
        print(f"FAIL: {error}", file=sys.stderr)
        raise SystemExit(1)
