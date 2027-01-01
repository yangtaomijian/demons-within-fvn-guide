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
READER = HERE.parent / 'reader'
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


def shape(value):
    if isinstance(value, dict):
        return {k: shape(v) for k, v in value.items()}
    if isinstance(value, list):
        return [shape(v) for v in value]
    if isinstance(value, str):
        if '<' in value or '>' in value or not value.strip():
            raise ValueError('Profile content must be nonempty plain text')
        return str
    return value


def validate(data):
    people = data['profiles']
    assert len(people) == 9 and len(data['topics']) == 20
    for k, person in people.items():
        assert set(person['relations']) == set(people) - {k}
        assert all(len(rel) in (3, 5, 6) for rel in person['relations'].values())
        assert all(key.startswith(k + '-') for key in person.get('extraRelations', {}))
    for i, row in enumerate(data['topics']):
        if str(i) in data['variants']:
            assert len(row) == 2
            for group in data['variants'][str(i)]:
                assert len(group[2].split()) == len(group) - 3
                assert set(group[2].split()) <= set(people)
        else:
            assert row[4] is (i not in (0, 3, 8, 12))
            assert len(row[2].split()) == len(row) - 5 and set(row[2].split()) <= set(people)


def index(folder, en, profiles):
    # No biographies, references, branch titles or choices in search snippets.
    path = folder / 'search.json'
    rows = [r for r in json.loads(path.read_text()) if r['href'].split('#')[0] != PAGE]
    label = 'Character Profiles' if en else '人物志'
    comparison = 'Character Comparisons' if en else '人物对读'
    links = {'': label, 'compare-0': comparison, **{k: v['name'] for k, v in profiles.items()}}
    for key, name in links.items():
        href = PAGE + ('#' + key if key else '')
        rows.append(dict(href=href, objectID=href, title=label, section=name if key else '', text=name))
    path.write_text(json.dumps(rows, ensure_ascii=False, separators=(',', ':')))
    sitemap = folder / 'sitemap.xml'
    xml = sitemap.read_text()
    url = BASE + ('en/' if en else '') + PAGE
    if url not in xml:
        sitemap.write_text(xml.replace('</urlset>', f'  <url><loc>{url}</loc></url>\n</urlset>'))


def directory(template, profiles):
    links, entries = [], []
    for key, person in profiles.items():
        anchor = escape(key)
        name = escape(person['name'])
        summary = escape(person['summary'])
        links.append(f'<a href="#{anchor}">{name}</a>')
        entries.append(f'<section id="{anchor}"><h2>{name}</h2><p>{summary}</p></section>')
    return (template.replace('PROFILE_LINKS', ''.join(links))
                    .replace('PROFILE_SUMMARIES', '\n'.join(entries)))


def build():
    ASSETS.mkdir(exist_ok=True, parents=True)
    css = (HERE / 'profiles.css').read_text()
    for tag in ('SPRITE', 'RUSSEL'):
        stem = 'characters' if tag == 'SPRITE' else 'russel'
        svg, = (READER / 'discussion').glob(stem + '.*.svg')
        assert (SITE / 'assets/reader' / svg.name).read_bytes() == svg.read_bytes()
        css = css.replace(tag, '../reader/' + svg.name)
    style = asset('profiles.css', css)
    lookup = asset('lookup.js', (READER / 'search.js').read_text() + '\n;' +
                   (ROOT / 'assets/dw-search-core.js').read_text() + """
;(() => {
  const lang = document.documentElement.lang.startsWith('en') ? 'en' : 'zh';
  const url = new URL('../search.json',location.href);
  let pending;
  window.castLookup = async raw => {
    pending ??= window.guide7.json(url).then(rows => DWSearchCore.prepare(rows,lang))
      .catch(error => { pending = null; throw error; });
    const [docs,term] = await Promise.all([pending,window.guide7.resolveTerm(raw)]);
    return DWSearchCore.search(term,docs,lang);
  };
})();
""")
    script = asset('profiles.js', (HERE / 'profiles.js').read_text() + '\n' +
                   (HERE / 'profile-search.js').read_text().replace('LOOKUP_URL', lookup))
    previews = json.loads((HERE.parent / 'share-previews.json').read_text())['pages']
    schema = None
    for lang, prefix in [('zh', ''), ('en', 'en/')]:
        en = lang == 'en'
        rel = prefix + PAGE
        data = json.loads((HERE / (lang + '.json')).read_text())
        validate(data)
        layout = shape(data)
        assert schema is None or schema == layout
        schema = layout
        content = asset(lang + '.js', 'window.dwCast=' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';')
        index(SITE / prefix, en, data['profiles'])
        body = directory((HERE / (lang + '.html')).read_text(), data['profiles'])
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
<script defer src="{script}"></script>
</head><body>
{body}
{analytics}
</body></html>"""
        (SITE / rel).write_text(transform('dw', rel, html))


if __name__ == '__main__':
    build()
