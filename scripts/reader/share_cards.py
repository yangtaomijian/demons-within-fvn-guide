from html import escape, unescape
from pathlib import Path
import re

META = re.compile(r'^<meta (?:name|property)="((?:twitter|og):[^"]+)" content="([^"]*)">\n?', re.M)
DW_IMAGE = ('https://demons-within.carambi.com/assets/social/demons-within-zh-d28493379097.png', 'https://demons-within.carambi.com/en/assets/social/demons-within-en-6fc420d4203f.png')
ALT = {'dw': ('《心魔在焉》非官方玩家攻略。紫色森林里，闭着眼的角色上方悬着一只发光的眼睛。', 'Unofficial Demons Within guide. A glowing eye hovers above a hooded figure in a purple forest.')}
SUMMARIES = {('dw', 'guide/choices.html'): ('按主线进度查找关键选择，确认在哪里存档，方便回头尝试不同分支。',
                                'Find key decisions in the main story and see '
                                'where to save before trying another branch.')}
SHORT_KT = {}

def copy_for(k, page, en, title, desc):
    if (k,page) in SUMMARIES:
        desc = SUMMARIES[k,page][en]
    if page == 'discussions.html':
        desc = ('Browse player discussions and reply on the original guide page. Comments may contain spoilers.'
                if en else '浏览玩家讨论，回到对应攻略页阅读和回复。留言可能涉及后续剧情。')
    if page == 'index.html':
        return title, desc
    if k == 'dw':
        topic = title.split(' – Demons Within')[0]
        title = topic + ' – Demons Within Public 15.0'
    return title, desc


def transform(k, rel, html):
    """Return HTML with only the share tags replaced. Keep excluded pages byte-identical."""
    head, sep, rest = html.partition('</head>')
    if not sep or 'property="og:title"' not in head or 'noindex' in head.lower():
        return html
    fields = META.findall(head)
    old = {key:unescape(value) for key,value in fields}
    assert len(old)==len(fields), (k,rel,'duplicate social field')
    en = rel.startswith('en/')
    page = rel.removeprefix('en/')
    title, desc = copy_for(k,page,en,old['og:title'],old['og:description'])
    image = DW_IMAGE[en] if k=='dw' else old['og:image']
    if 'og:image' in old:
        assert old['og:image']==old['twitter:image']==image
    alt = ALT[k][en] if k in ALT else old['og:image:alt']
    values = {
        'og:type':'website', 'og:url':old['og:url'],
        'og:site_name':old.get('og:site_name') or ('My Time at Etheria · Official FINAL' if en else '我的艾瑟瑞尔时光 · 全汉化版'),
        'og:locale':'en_US' if en else 'zh_CN',
        'og:title':title, 'og:description':desc, 'og:image':image,
        'og:image:type':'image/png', 'og:image:width':'1200', 'og:image:height':'630', 'og:image:alt':alt,
        'twitter:card':'summary_large_image', 'twitter:title':title, 'twitter:description':desc,
        'twitter:image':image, 'twitter:image:alt':alt,
    }
    for name in sorted(old.keys()-values.keys()):
        assert name in ('og:locale:alternate','twitter:image-width','twitter:image-height')
        values[name] = old[name]
    block = []
    for key,value in values.items():
        attr = 'property' if key.startswith('og:') else 'name'
        block.append(f'<meta {attr}="{key}" content="{escape(value,quote=True)}">\n')
    at = META.search(head).start()
    return head[:at] + ''.join(block) + META.sub('',head[at:]) + sep + rest
