"""Attach grouped guide search and the device manager to the rendered guide."""
import hashlib
import json
from pathlib import Path
import re

SITE = 'dw'
HERE = Path(__file__).resolve().parent
EDITION = HERE / 'edition'


def digest(data):
    return hashlib.sha256(data).hexdigest()


def bundles():
    manifest = json.loads((EDITION / 'files.json').read_text(encoding='utf-8'))
    for name, checksum in manifest.items():
        if not re.fullmatch(r'(?:guide16|locate16|privacy|library(?:-home)?|shelf)\.[a-f0-9]{12}\.(?:js|css)', name):
            raise ValueError(f'Unexpected reader module: {name}')
        data = (EDITION / name).read_bytes()
        if digest(data) != checksum or name.split('.')[1] != checksum[:12]:
            raise ValueError(f'Corrupt reader module: {name}')
        yield name, data


def once(s, old, new):
    if s.count(old) != 1:
        raise ValueError(f'Expected a unique reader hook: {old[:62]!r}')
    return s.replace(old, new)


def version(path, text):
    content = text.encode()
    target = path.with_name(path.stem + '.' + digest(content)[:12] + path.suffix)
    target.write_bytes(content)
    return target.name


# Filter the already retrieved candidates. Quarto still owns all option IDs,
# keyboard navigation, query highlighting, and the local no-results fallback.
CONTROLS = r'''
  const en16 = document.documentElement.lang.startsWith("en");
  let results16;
  function rows16(view) {
    const rows = [];
    for (const {key, items} of view.plan.groups.slice(0,view.visible)) {
      const [first, ...rest] = items;
      rows.push({...first, type: kItemTypeDoc});
      if (!rest.length) continue;
      const shown = view.expanded.get(key) || 0;
      const open = shown > 0;
      rows.push({
        type: kItemTypeMore, href: kItemTypeMoreHref, target:key, open, shown,
        title: open ? (en16 ? "Show less" : "收起同页结果")
                    : (en16 ? rest.length + " more on this page" : "同页另 " + rest.length + " 处"),
        toggle16(id, activate) {
          if (view !== results16) return;
          if (view.expanded.has(key)) view.expanded.delete(key);
          else {
            const button = document.querySelectorAll('.aa-DetachedContainer .g16-more')[view.plan.groups.filter(g=>g.items.length>1).findIndex(g=>g.key===key)];
            const restore = Number(button?.dataset.restore);
            if (button) delete button.dataset.restore;
            view.expanded.set(key, Math.min(rest.length, Number.isSafeInteger(restore) && restore>0 ? restore : window.guide16.batch));
          }
          replace16(view, id, activate);
        }
      });
      if (open) {
        for (const entry of rest.slice(0,shown)) {
          rows.push({...entry, section: entry.section || entry.title, type: kItemTypeItem, target: key});
        }
        if (shown < rest.length) {
          rows.push({
            type:kItemTypeMore, href:kItemTypeMoreHref, target:key, next16:true,
            title:window.guide16.nextLabel(rest.length-shown),
            toggle16(id, activate) {
              if (view!==results16) return;
              view.expanded.set(key, Math.min(rest.length,shown+window.guide16.batch));
              replace16(view,id,activate);
            }
          });
        }
      }
    }
    const remaining = view.plan.groups.length-view.visible;
    if (remaining>0) rows.push({
      type:kItemTypeMore,href:kItemTypeMoreHref,next16:true,pages16:true,
      title:window.guide16.pageLabel(remaining),
      toggle16(id,activate) {
        if (view!==results16) return;
        view.visible += window.guide16.batch;
        replace16(view,id,activate);
      }
    });
    return rows;
  }
  function replace16(view, id, activate) {
    if (view !== results16 || lastState?.query !== view.query) return;
    activate(id);
    setCollections(lastState.collections.map(c => c.source.sourceId === "documents"
      ? {...c, items: rows16(view)} : c));
  }
  function header16(h, view, activate) {
    const {summary, tabs, filter} = view.plan;
    return h("div", {class:"g16-top"}, [
      h("div", {class:"g16-summary", role:"status"}, summary),
      tabs.length > 2 && h("div", {
        class:"g16-tabs", role:"group", "aria-label":en16 ? "Filter results" : "筛选搜索结果",
        onKeyDown(e) {
          if (e.key === "Escape") {
            e.preventDefault();
            setIsOpen(false);
          } else if (e.key === "ArrowDown" || (e.key === "Tab" && e.shiftKey &&
                     e.target === e.currentTarget.firstElementChild)) {
            e.preventDefault();
            document.querySelector(".aa-DetachedContainer .aa-Input")?.focus({preventScroll:true});
          }
        }
      }, tabs.map(({key, label, count}) => h("button", {
        type:"button", class:"g16-tab", key, "data-g16-filter":key,
        "aria-pressed":String(key === filter),
        onClick() {
          if (view !== results16 || key === filter) return;
          view.plan = view.plan.select(key);
          view.visible = window.guide16.batch;
          view.expanded.clear();
          replace16(view, 0, activate);
        }
      }, [label, h("span", {class:"g16-n"}, String(count))])))
    ]);
  }
  // Algolia closes the panel on Tab. Let the user reach filter controls first.
  document.addEventListener("keydown", event => {
    if (event.key !== "Tab" || event.shiftKey || !event.target.matches?.(".aa-DetachedContainer .aa-Input")) return;
    const button = event.target.closest(".aa-DetachedContainer").querySelector(".g16-tab");
    if (!button) return;
    event.preventDefault();
    event.stopPropagation();
    button.focus();
  }, true);
'''

SHAPE = '''
          if (items.length && window.guide16?.plan) {
            const previous = results16?.query === state.query ? results16 : null;
            const plan = window.guide16.plan(items, state.query, previous?.plan.filter || "all");
            const view = {query:state.query, items, plan, visible:previous?.visible || window.guide16.batch, expanded:previous?.expanded || new Map()};
            results16 = view;
            return {...source, getItems() { return rows16(view); }};
          }
          results16 = null;
'''

def mobile_filters(s):
 s=once(s,'      tabs.length > 2 && h("div", {','''      tabs.length > 2 && h("button", {
        key:view.query, type:"button", class:"g16-filter", "aria-expanded":"false",
        onClick(e) {
          const b=e.currentTarget;
          b.setAttribute("aria-expanded",String(b.getAttribute("aria-expanded")!=="true"));
        },
        onKeyDown(e) {
          if (e.key==="Escape") setIsOpen(false);
          if (e.key==="Tab" && e.shiftKey) {
            e.preventDefault();
            e.currentTarget.closest(".aa-DetachedContainer").querySelector(".aa-Input").focus();
          }
        }
      },filter==="all"?(en16?"Filter":"筛选"):tabs.find(t=>t.key===filter).label),
      tabs.length > 2 && h("div", {''')
 s=once(s,'''        onClick() {
          if (view !== results16 || key === filter) return;''','''        onClick(e) {
          const pick=e.currentTarget.parentElement.previousElementSibling;
          if (pick?.matches(".g16-filter") && pick.offsetWidth) {
            pick.setAttribute("aria-expanded","false");
            pick.focus({preventScroll:true});
          }
          if (view !== results16 || key === filter) return;''')
 return once(s,'const button = event.target.closest(".aa-DetachedContainer").querySelector(".g16-tab");','const button = [...event.target.closest(".aa-DetachedContainer").querySelectorAll(".g16-filter,.g16-tab")].find(b=>b.offsetWidth);')

def adapt_quarto(src, controls=CONTROLS):
    src = once(src, 'const limit = quartoSearchOptions.limit;', 'const limit = window.guide16?.plan ? Number.MAX_SAFE_INTEGER : quartoSearchOptions.limit;')
    src = once(src, '  let lastState = null;', '  let lastState = null;\n' + controls)
    src = once(src, '      resetHighlighting(state.query);', '''      resetHighlighting(state.query);
      if (results16 && results16.query !== state.query) results16 = null;''')
    src = once(src, '          validateItems(items);', '          validateItems(items);\n' + SHAPE)
    src = once(src, '              // count the documents', '''              if (items.length && results16) return header16(createElement, results16, setActiveItemId);
              // count the documents''')
    src = once(src, '      class: "search-result-more search-item",', '''      class: "search-result-more search-item" + (item.pages16 ? " g16-next g16-pages" : item.next16 ? " g16-next" : item.toggle16 ? " g16-more" : ""),
      "data-shown": item.shown,
      "aria-expanded": item.toggle16 && !item.next16 ? String(item.open) : undefined,''')
    src = once(src, '  const expanded = state.context.expanded || [];', '''  if (item.toggle16) return item.toggle16(item.__autocomplete_id, setActiveItemId);
  const expanded = state.context.expanded || [];''')
    # Pass aliases to Preact only as text children. Keep highlighted snippets
    # in Quarto's own renderer and never rebuild them from unmasked records.
    src = once(src, '  switch (item.type) {', '''  const section = item.mergedNames?.length
    ? [item.section || item.title, createElement("span", {class:"g16-names"}, " · " + item.mergedNames.join(" · "))]
    : item.section;
  switch (item.type) {''')
    if src.count('        item.section,') != 2:
        raise ValueError("Unexpected document/section renderers")
    return src.replace('        item.section,', '        section,')


PREFERENCES = 'window.__guideDisplay=(()=>{const e=new Map;return{getItem(t){if(e.has(t))return e.get(t);try{return localStorage.getItem(t)}catch{return null}},setItem(t,r){try{localStorage.setItem(t,r),e.delete(t)}catch{e.set(t,String(r))}},removeItem(t){try{localStorage.removeItem(t),e.delete(t)}catch{e.set(t,null)}}}})();\n'


def protect_display(root):
    # Use memory only for the three display settings when storage is disabled.
    # Leave the original vendor files untouched for previously opened pages.
    for vendor in root.glob('**/site_libs/quarto-html'):
        tab = vendor / 'tabsets/tabsets.js'
        tabs = tab.read_text(encoding='utf-8')
        if tabs.count('localStorage.') != 3:
            raise ValueError('Check tabset preferences after a Quarto change')
        tabname = version(tab, tabs.replace('localStorage.', 'window.__guideDisplay.'))
        quarto = vendor / 'quarto.js'
        module = quarto.read_text(encoding='utf-8')
        if module.count('window.localStorage.') != 2 or './tabsets/tabsets.js' not in module:
            raise ValueError('Check display preferences after a Quarto change')
        module = (module.replace('window.localStorage.', 'window.__guideDisplay.')
                  .replace('./tabsets/tabsets.js', './tabsets/' + tabname))
        version(quarto, module)  # Keep the previous URL for cached pages.
        # Avoid forcing another WebKit layout during ResizeObserver delivery
        # when a discussion changes height. Quarto observes only the body here.
        width_check = ('throttle(() => {\n        layoutMarginEls();\n        if (\n'
                       '          window.document.body.getBoundingClientRect().width < 990')
        observed_width = ('throttle(([entry]) => {\n        layoutMarginEls();\n        if (\n'
                          '          (entry.borderBoxSize?.[0]?.inlineSize ?? window.document.body.getBoundingClientRect().width) < 990')
        qname = version(quarto, once(module, width_check, observed_width))
        for page in vendor.parent.parent.rglob('*.html'):
            text = page.read_text(encoding='utf-8')
            match = re.search(r'src="([^"]*site_libs/quarto-html/)quarto.js"', text)
            if not match:
                continue
            src = match[1]
            owner = root / src.lstrip('/') if src.startswith('/') else page.parent / src
            if owner.resolve() != vendor.resolve():
                continue
            # A manual choice may have masked a system theme change.
            text = once(text, 'return storageValue != null ? storageValue : localAlternateSentinel;',
                        "return storageValue ?? (queryPrefersDark.matches ? 'alternate' : 'default');")
            text, n = re.subn(r'window\.localStorage\.(?=(?:getItem|setItem)\("quarto-color-scheme")',
                              'window.__guideDisplay.', text)
            if n != 3:
                raise ValueError(f'Check color preferences for {page.name}')
            text = once(text, 'site_libs/quarto-html/quarto.js', 'site_libs/quarto-html/' + qname)
            text = once(text, 'site_libs/quarto-html/tabsets/tabsets.js', 'site_libs/quarto-html/tabsets/' + tabname)
            page.write_text(once(text, '<head>', '<head><script>' + PREFERENCES + '</script>'), encoding='utf-8')


def apply(root):
    root = Path(root).resolve()
    assets = root / 'assets/reader'
    if digest((assets / 'locate.ac1ded150fd3.js').read_bytes()) != 'ac1ded150fd3f2724daa0158a014acb8300e2e9541a5c33a98b127abe3040e3b':
        raise ValueError('Rebuild the search return module for this edition')
    if sorted(p.name for p in assets.glob('locations.*.json')) != ['locations.faa66e73818a.en.json', 'locations.faa66e73818a.zh.json']:
        raise ValueError('Update device manager destinations for this edition')
    urls = {}
    for name, data in bundles():
        (assets / name).write_bytes(data)
        if name in ('guide16.1e5718107b6d.css', 'guide16.bbbf40ad8937.js'):
            continue
        urls[name.split('.')[0] + Path(name).suffix] = '/assets/reader/' + name
    tags = (f'<link rel="stylesheet" href="{urls["guide16.css"]}">'
            f'<script defer src="{urls["guide16.js"]}" data-guide="{SITE}"></script>')
    search = {}
    for lang in ('', 'en'):
        script = root / lang / 'site_libs/quarto-search/quarto-search.js'
        raw = script.read_text(encoding='utf-8')
        version(script, adapt_quarto(raw))  # Keep the previous bundle for cached tabs.
        search[script.resolve()] = version(script, adapt_quarto(raw, mobile_filters(CONTROLS)))
    count = 0
    for page in root.rglob('*.html'):
        if 'save-check' in page.parts:
            continue
        text = page.read_text(encoding='utf-8')
        if '/assets/reader/locate.' not in text:
            continue
        text = once(text, '/assets/reader/locate.ac1ded150fd3.js', urls['locate16.js'])
        text = once(text, '</head>', tags + '</head>')
        for family in ('library', 'library-home'):
            text, changes = re.subn(r'/assets/reader/' + family + r'\.[a-f0-9]{12}\.js', urls[family + '.js'], text)
            if changes > 1:
                raise ValueError(f'Duplicate reader module in {page.name}')
        match = re.search(r'src="([^"]*site_libs/quarto-search/)quarto-search.js"', text)
        if match:
            src = match[1]
            vendor = root / src.lstrip('/') if src.startswith('/') else page.parent / src
            text = once(text, src + 'quarto-search.js', src + search[(vendor / 'quarto-search.js').resolve()])
        page.write_text(text, encoding='utf-8')
        count += 1
    if not count:
        raise ValueError('No reader pages found')
    protect_display(root)
