"""Build the bilingual DW cast reader separately from the Quarto chapters."""
from pathlib import Path
from html import escape
import hashlib
import json
import sys

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
SITE = ROOT / '_site'
ASSETS = SITE / 'assets/profiles'
PAGE = 'guide/profiles.html'
BASE = 'https://demons-within.carambi.com/'
sys.path.insert(0, str(HERE.parent))
from reader.share_cards import transform


def asset(name, text):
    stem, ext = name.split('.')
    digest = hashlib.sha256(text.encode()).hexdigest()[:12]
    file = ASSETS / f'{stem}.{digest}.{ext}'
    file.write_text(text)
    return '/' + file.relative_to(SITE).as_posix()


def validate(book, art):
    # The reader interpolates hand-edited source strings as plain text.
    if any(token in json.dumps(book) for token in ('<', '>')):
        raise ValueError('Profile entries must be plain text')
    data, names, head = book['data'], book['names'], book['head']
    assert len(data) == 9 and data.keys() == art.keys() == head.keys()
    schema = {}
    for key, rows in data.items():
        assert len(head[key]) == 7 and head[key][2] and head[key][3]
        assert len(head[key][4]) == 4 and names[key] == head[key][5]
        assert art[key].startswith('data:image/svg+xml;base64,')
        assert {r.get('other') for r in rows} & data.keys() == data.keys() - {key}
        assert all(r['id'] == i for i, r in enumerate(rows))
        for r in rows:
            assert all(r[k].strip() for k in ('sec', 'title', 'body', 'src'))
            if 'other' in r:
                assert r['other'] in names and r['sec'] in ('Relationships', '人际关系')
        schema[key] = [(r['id'], r.get('other')) for r in rows]
    return schema


def anchor(key, row):
    suffix = '/' + row['other'] if row.get('other') else ''
    return f"{key}/r{row['id']}{suffix}"


def index(folder, en, book):
    path = folder / 'search.json'
    rows = [r for r in json.loads(path.read_text()) if r['href'].split('#')[0] != PAGE]
    label = 'Character Profiles' if en else '人物志'

    def append(target, section, *content):
        href = PAGE + ('#' + target if target else '')
        rows.append(dict(href=href, objectID=href, title=label, section=section,
                         text=' '.join(filter(None, content))))

    append('', '', label)
    for key, entries in book['data'].items():
        _, _, lead, source, facts, name, _ = book['head'][key]
        append(key, name, lead, *(' '.join(pair) for pair in facts), source)
        for row in entries:
            section = ' · '.join((name, row['sec'], row['title']))
            append(anchor(key, row), section, row['body'], row['opt'], row['src'])
    path.write_text(json.dumps(rows, ensure_ascii=False, separators=(',', ':')))
    sitemap = folder / 'sitemap.xml'
    xml = sitemap.read_text()
    url = BASE + ('en/' if en else '') + PAGE
    if url not in xml:
        sitemap.write_text(xml.replace('</urlset>', f'  <url><loc>{url}</loc></url>\n</urlset>'))


def directory(template, book):
    """Serve the same deep links and plain text when JavaScript is disabled."""
    links, entries = [], []
    for key, rows in book['data'].items():
        _, _, lead, source, facts, name, _ = book['head'][key]
        key, name = escape(key), escape(name)
        links.append(f'<a href="#{key}">{name}</a>')
        entries.append(f'<section id="{key}"><h2>{name}</h2><p>{escape(lead)}</p><small>{escape(source)}</small>')
        entries.append('<dl>' + ''.join(f'<dt>{escape(k)}</dt><dd>{escape(v)}</dd>' for k, v in facts) + '</dl>')
        for row in rows:
            title = escape(row['sec'] + ' · ' + row['title'])
            entries.append(f'<h3 id="{escape(anchor(key, row))}">{title}</h3>')
            if row['opt']:
                entries.append(f"<small>{escape(row['opt'])}</small>")
            entries.extend(f'<p>{escape(p)}</p>' for p in row['body'].splitlines())
            entries.append(f"<small>{escape(row['src'])}</small>")
        entries.append('</section>')
    return template.replace('PROFILE_LINKS', ' · '.join(links)).replace('PROFILE_SUMMARIES', '\n'.join(entries))


def js(value):
    return json.dumps(value, ensure_ascii=False, separators=(',', ':')).replace('<', r'\u003c')


def build():
    ASSETS.mkdir(exist_ok=True, parents=True)
    font = "@font-face{font-family:Reader;src:url('../fonts/newsreader-latin-standard-normal.woff2') format('woff2');font-weight:200 800;font-display:swap}\n"
    style = asset('profiles.css', font + (HERE / 'profiles.css').read_text())
    script = asset('profiles.js', (HERE / 'profile-search.js').read_text() + '\n;\n' + (HERE / 'profiles.js').read_text())
    art = json.loads((HERE / 'portraits.json').read_text())
    portraits = asset('portraits.js', 'const [SITE,VERSION,ART]=' + js(['Demons Within', 'Public 15.0', art]) + ';')
    previews = json.loads((HERE.parent / 'share-previews.json').read_text())['pages']
    schema = None
    for lang, prefix in [('zh', ''), ('en', 'en/')]:
        en = lang == 'en'
        rel = prefix + PAGE
        book = json.loads((HERE / (lang + '.json')).read_text())
        layout = validate(book, art)
        assert schema is None or layout == schema
        schema = layout
        data = [book['data'], book['names'], book['head']]
        content = asset(lang + '.js', 'const [DATA,NAMES,HEAD]=' + js(data) + ';')
        index(SITE / prefix, en, book)
        body = (HERE / 'layout.html').read_text() + directory((HERE / (lang + '.html')).read_text(), book)
        title = escape(previews[rel]['title'])
        desc = escape(previews[rel]['description'])
        name = title.split(' – ')[-1]
        analytics = (ROOT / 'assets/cloudflare-web-analytics.html').read_text()
        html = f"""<!doctype html>
<html lang="{'en' if en else 'zh-CN'}"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{title}</title>
<meta name="description" content="{desc}">
<link rel="canonical" href="{BASE}{rel}">
<link rel="alternate" hreflang="zh-CN" href="{BASE}{PAGE}">
<link rel="alternate" hreflang="en" href="{BASE}en/{PAGE}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:site_name" content="{name}">
<meta property="og:url" content="{BASE}{rel}">
<link rel="icon" href="../assets/favicon.svg">
<link rel="stylesheet" href="{style}">
<script defer src="{content}"></script>
<script defer src="{portraits}"></script>
<script defer src="{script}"></script>
</head><body>
{body}
{analytics}
</body></html>"""
        (SITE / rel).write_text(transform('dw', rel, html))


if __name__ == '__main__':
    build()
