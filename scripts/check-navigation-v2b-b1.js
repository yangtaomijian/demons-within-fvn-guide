// Run after build-bilingual.sh and a local server on port 8765:
// playwright_cli.sh -s=dw-navigation run-code --filename=scripts/check-navigation-v2b-b1.js
async (page) => {
  const base = 'http://127.0.0.1:8765/';
  const results = [];
  const fail = (message, data) => { throw Error(`${message}: ${JSON.stringify(data)}`); };
  await page.addInitScript(() => {
    if (window.__dwB1Instrumented) return;
    window.__dwB1Instrumented = true;
    const original = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = function (...args) {
      (window.__dwB1Scrolls ||= []).push(this.id);
      return original.apply(this, args);
    };
  });
  const state = () => page.evaluate(() => {
    const id = decodeURIComponent(location.hash.slice(1));
    const target = document.getElementById(id);
    const bounds = target?.getBoundingClientRect();
    const memoryTabs = [...document.querySelectorAll('.dw-memory-tabs > .dw-tab-list button')];
    const viewerTabs = [...document.querySelectorAll('.dw-viewer-tabs > .dw-tab-list button')];
    return {
      path: location.pathname, hash: location.hash, id, top: bounds?.top, viewport: innerHeight,
      header: document.getElementById('quarto-header')?.getBoundingClientRect().bottom,
      overflow: document.documentElement.scrollWidth > innerWidth,
      nativeHistory: history.scrollRestoration === 'auto' && !window.zenscroll,
      memory: memoryTabs.findIndex(tab => tab.getAttribute('aria-selected') === 'true'),
      viewer: viewerTabs.findIndex(tab => tab.getAttribute('aria-selected') === 'true'),
      slot: document.querySelector('.dw-memory-tabs a[aria-current="true"]')?.hash,
      scrollCalls: (window.__dwB1Scrolls || []).filter(name => name === id).length
    };
  });
  const checkLanding = async (label, expected) => {
    const data = await state();
    if (data.hash !== `#${expected}` || !Number.isFinite(data.top) ||
        data.top < data.header + 4 || data.top > data.viewport * .7 ||
        data.overflow || !data.nativeHistory) fail(label, data);
    return data;
  };
  const checkVisible = async (label, expected) => {
    const data = await state();
    if (data.hash !== `#${expected}` || !Number.isFinite(data.top) ||
        data.top < data.header + 4 || data.top > data.viewport - 40 || data.overflow) fail(label, data);
    return data;
  };
  const destinationFocus = () => page.evaluate(() => {
    const active = document.activeElement;
    const bounds = active?.getBoundingClientRect();
    return {
      tag: active?.tagName, section: active?.matches('section'),
      heading: active?.textContent?.trim().slice(0, 80),
      focusVisible: active?.matches(':focus-visible'),
      height: bounds?.height, outline: getComputedStyle(active).outlineStyle
    };
  });
  const go = async (path, width, height = 900) => {
    await page.setViewportSize({width, height});
    await page.goto(base + path, {waitUntil:'load'});
    await page.waitForTimeout(120);
  };

  for (const [path, width, category, viewer] of [
    ['guide/choices.html#warehouse', 1440, -1, -1],
    ['en/guide/choices.html#warehouse', 1280, -1, -1],
    ['collectibles/memorium.html#mem-resnick', 1440, 0, 0],
    ['collectibles/memorium.html#mem-russel', 390, 0, 0],
    ['collectibles/memorium.html#mem-spare-days', 360, 1, 0],
    ['collectibles/memorium.html#mem-infirmary', 320, 2, 0],
    ['collectibles/memorium.html#mem-red-eyes', 430, 3, 0],
    ['en/collectibles/memorium.html#mem-resnick', 430, 0, 0],
    ['en/collectibles/memorium.html#mem-russel', 320, 0, 0],
    ['collectibles/memorium.html#sprite-ludwig-sloth-form', 390, 0, 1],
    ['en/collectibles/memorium.html#sprite-ludwig-sloth-form', 320, 0, 1],
    ['collectibles/memorium.html#sprite-edwin-gluttony', 390, 0, 2],
    ['en/collectibles/memorium.html#sprite-edwin-gluttony', 320, 0, 2]
  ]) {
    await go(path, width);
    const id = path.split('#')[1];
    const data = await checkLanding(`Direct ${path}`, id);
    if (data.scrollCalls > 1) fail(`Repeated custom scroll ${path}`, data);
    if (id.startsWith('mem-') && (data.memory !== category || data.slot !== `#${id}`)) fail(`Memory state ${path}`, data);
    if (id.startsWith('sprite-') && data.viewer !== viewer) fail(`Viewer state ${path}`, data);
    results.push(`direct ${path} @ ${width}`);
  }

  for (const prefix of ['', 'en/']) {
    const memoryPath = `${prefix}collectibles/memorium.html#mem-dawn-tournament`;
    await go(memoryPath, 390);
    const data = await checkLanding(`Legacy link ${memoryPath}`, 'mem-dawn-tournament');
    const legacy = page.locator('#mem-dawn-tournament');
    if (data.slot || await page.locator('.dw-memory-tabs a[href="#mem-dawn-tournament"]').count() ||
        !(await legacy.innerText()).includes('Public 14.6')) fail('Legacy link is not a version note', data);
    results.push(`historical link ${memoryPath}`);

    await go(`${prefix}guide/choices.html`, 390);
    const chapter = page.locator('.dw-story-overview-list a[href="#shard-of-gluttony"]');
    await chapter.click();
    await checkLanding(`Mobile new chapter ${prefix}`, 'shard-of-gluttony');
    results.push(`mobile chapter link ${prefix}`);
  }

  const checkInitialStructural = async (label, id) => {
    await page.locator('.dw-map-enhanced').waitFor({state:'attached'});
    await page.waitForTimeout(80);
    const data = await page.evaluate(id => {
      const target = document.getElementById(id);
      const heading = target?.querySelector(':scope > h2, :scope > h3');
      const clearance = parseFloat(getComputedStyle(target).scrollMarginTop);
      return {
        unique: document.querySelectorAll(`[id="${id}"]`).length,
        ready: !!document.querySelector('.dw-story-overview-ready') &&
          document.body.classList.contains('dw-layout-ready'),
        top: heading?.getBoundingClientRect().top, clearance, viewport: innerHeight,
        scrollY, scrollCalls: (window.__dwB1Scrolls || []).filter(name => name === id).length,
        restoration: history.scrollRestoration
      };
    }, id);
    if (data.unique !== 1 || !data.ready || data.restoration !== 'auto' ||
        !Number.isFinite(data.top) || data.top < data.clearance - 2 ||
        data.top > Math.max(data.clearance + 160, data.viewport * .45) ||
        data.scrollCalls > 1) fail(label, data);
    await page.waitForTimeout(220);
    const later = await page.evaluate(() => scrollY);
    if (Math.abs(later - data.scrollY) > 2) fail(`${label} shifted again`, {data, later});
    return data;
  };
  for (const [path, id, width] of [
    ['en/guide/choices.html?b11=1#day-off', 'day-off', 390],
    ['guide/choices.html?b11=1#day-off', 'day-off', 320],
    ['en/guide/choices.html?b11=2#black-wolf', 'black-wolf', 430]
  ]) {
    await go(path, width, 844);
    await checkInitialStructural(`Initial ${path}`, id);
    results.push(`initial structural ${path} @ ${width}`);
  }
  await go('en/guide/choices.html?b11=desktop#day-off', 1440);
  await page.locator('.dw-map-enhanced').waitFor();
  const desktopDayOff = await checkLanding('Desktop day-off native', 'day-off');
  if (desktopDayOff.scrollCalls > 1) fail('Desktop heading was corrected more than once', desktopDayOff);
  results.push('desktop day-off uses native history with at most one layout correction');
  for (const prefix of ['', 'en/']) for (const width of [390, 1440]) {
    const source = prefix + 'collectibles/memorium.html';
    await go(source, width, 844);
    const dayOffLink = page.locator('main.content a[href$="#day-off"]').first();
    if (!((await dayOffLink.getAttribute('href')) || '').endsWith('#day-off'))
      fail('Cross-page source lost hash', await dayOffLink.getAttribute('href'));
    await dayOffLink.click();
    await checkInitialStructural('Memory to day-off', 'day-off');
    const roundTrip = async () => {
      await page.goBack();
      if (!page.url().endsWith('/' + source)) fail('Cross-page Back', page.url());
      await page.goForward();
      await page.locator('.dw-map-enhanced').waitFor({state:'attached'});
    };
    await roundTrip();
    await checkInitialStructural('Cross-page Forward structure', 'day-off');
    await checkLanding('Cross-page Forward', 'day-off');
    results.push('cross-page Memory to day-off, Back/Forward ' + source + ' ' + width);
    // Repeat after reading beyond the heading. Do not jump back to it.
    await page.mouse.move(width / 2, 480);
    await page.mouse.wheel(0, 490);
    await page.waitForFunction(() => document.getElementById('day-off').getBoundingClientRect().top < 0);
    await page.waitForTimeout(220);
    const left = await page.evaluate(() => scrollY);
    await roundTrip();
    for (const ms of [80, 220]) {
      await page.waitForTimeout(ms);
      const data = await state();
      const now = await page.evaluate(() => scrollY);
      if (data.hash !== '#day-off' || !data.nativeHistory || !(data.top < 0) ||
          Math.abs(now - left) > 2) fail('Forward lost reading position', {source,width,left,now,data});
    }
    results.push('forward at reading position ' + source + ' ' + width);
  }

  for (const [path, width, keyboard] of [
    ['guide/choices.html', 1440, false],
    ['en/guide/choices.html', 390, true],
    ['guide/choices.html', 320, true]
  ]) {
    await go(path, width);
    if (width < 500) await page.locator('.dw-mobile-toc-toggle').click();
    const link = page.locator('#TOC a[data-scroll-target="#warehouse"]');
    if (keyboard) { await link.focus(); await link.press('Enter'); }
    else await link.click();
    await page.waitForTimeout(100);
    await checkLanding(`TOC ${path}`, 'warehouse');
    if (width < 500 && await page.locator('body').evaluate(node => node.classList.contains('dw-mobile-toc-open')))
      fail('Mobile TOC remained open', path);
    const focus = await destinationFocus();
    if (keyboard && (focus.tag !== 'H2' || !focus.heading?.includes(width === 320 ? '仓库' : 'Warehouse') ||
        !focus.focusVisible || focus.outline === 'none' || focus.height > 120))
      fail('Keyboard TOC did not focus the heading', {path, focus});
    if (!keyboard && focus.section) fail('Pointer TOC focused a section', {path, focus});
    await page.goBack();
    if (page.url().includes('#')) fail('TOC Back retained fragment', page.url());
    results.push(`TOC ${path} @ ${width}`);
  }

  for (const path of ['guide/choices.html', 'en/guide/choices.html']) {
    await go(path, 1440);
    await page.locator('.dw-map-enhanced').waitFor();
    await page.locator('.dw-map-expand').click();
    await page.locator('.dw-map-viewer-stage svg a').first().click();
    await page.waitForTimeout(100);
    await checkLanding(`Viewer node ${path}`, 'first-night');
    if (await page.locator('.dw-map-viewer').evaluate(node => node.open)) fail('Viewer remained open', path);
    let focus = await destinationFocus();
    if (focus.section || (focus.focusVisible && focus.height > 120))
      fail('Pointer viewer left a large destination outline', {path, focus});
    await page.goBack();
    if (page.url().includes('#')) fail('Viewer Back retained fragment', page.url());
    await page.locator('.dw-story-map-scroll svg a').first().click();
    await page.waitForTimeout(100);
    await checkLanding(`Inline node ${path}`, 'first-night');
    results.push(`Story nodes ${path}`);

    await go(path, 1280);
    await page.locator('.dw-map-enhanced').waitFor();
    await page.locator('.dw-map-expand').focus();
    await page.keyboard.press('Enter');
    const viewerLink = page.locator('.dw-map-viewer-stage svg a').first();
    await viewerLink.focus();
    await page.keyboard.press('Enter');
    await page.waitForTimeout(100);
    await checkLanding(`Keyboard viewer node ${path}`, 'first-night');
    focus = await destinationFocus();
    if (focus.tag !== 'H2' || !focus.focusVisible || focus.outline === 'none' || focus.height > 120)
      fail('Keyboard viewer did not focus the heading', {path, focus});
    await page.goBack();
    if (page.url().includes('#')) fail('Keyboard viewer Back retained fragment', page.url());
    results.push(`keyboard Story node ${path} @ 1280`);
  }

  for (const [path, width] of [['guide/choices.html', 320], ['en/guide/choices.html', 390]]) {
    await go(path, width, 844);
    await page.locator('.dw-mobile-toc-toggle').click();
    await page.locator('#TOC a[data-scroll-target="#day-off"]').click();
    await page.waitForTimeout(100);
    await checkLanding(`Pointer mobile TOC ${path}`, 'day-off');
    let focus = await destinationFocus();
    if (focus.section || (focus.focusVisible && focus.height > 120))
      fail('Pointer mobile TOC left a large destination outline', {path, focus});
    await go(path, width, 844);
    await page.locator('.dw-story-overview-ready').waitFor();
    await page.locator('.dw-map-mobile-expand').click();
    await page.locator('.dw-map-viewer-stage svg a').first().click();
    await page.waitForTimeout(100);
    await checkLanding(`Pointer mobile viewer ${path}`, 'first-night');
    focus = await destinationFocus();
    if (focus.section || (focus.focusVisible && focus.height > 120))
      fail('Pointer mobile viewer left a large destination outline', {path, focus});
    results.push(`pointer TOC and Story viewer ${path} @ ${width}`);
  }

  await go('guide/choices.html', 390);
  await page.goto(base + 'collectibles/memorium.html#mem-resnick');
  await page.locator('.dw-memory-tabs a[href$="#mem-ludwig"]').click();
  let data = await checkVisible('Memory slot', 'mem-ludwig');
  if (data.slot !== '#mem-ludwig' || data.memory !== 0 ||
      await page.evaluate(() => !document.activeElement?.getAttribute('href')?.endsWith('#mem-ludwig')))
    fail('Memory slot focus/state', data);
  await page.goBack();
  if (!page.url().endsWith('/guide/choices.html')) fail('Slot created Back stop', page.url());
  await page.goForward();
  data = await checkVisible('Memory Forward', 'mem-ludwig');
  if (data.slot !== '#mem-ludwig') fail('Memory Forward state', data);
  await page.reload();
  data = await checkVisible('Memory reload', 'mem-ludwig');
  if (data.slot !== '#mem-ludwig') fail('Memory reload state', data);
  results.push('slot replaceState, Back/Forward and reload');

  for (const [path, query, hash] of [
    ['guide/choices.html', 'warehouse', 'warehouse'],
    ['guide/choices.html', 'Resnick', 'mem-resnick'],
    ['en/guide/choices.html', 'Ludwig: Sloth form', 'sprite-ludwig-sloth-form'],
    ['guide/choices.html', '破晓竞技赛', 'mem-dawn-tournament'],
    ['en/guide/choices.html', 'Dawn Tournament', 'mem-dawn-tournament'],
    ['en/guide/choices.html', 'Gluttony Edwin', 'sprite-edwin-gluttony']
  ]) {
    await go(path, 1440);
    await page.getByRole('button', {name:path.startsWith('en/') ? 'Search' : '搜索'}).click();
    await page.locator('.aa-Input').fill(query);
    const link = page.locator(`.search-result-link[href*="#${hash}"]`).first();
    await link.waitFor();
    const target = new URL(await link.getAttribute('href'), page.url());
    const arrival = page.waitForURL(u => u.pathname === target.pathname && u.hash === '#' + hash, {waitUntil:'load'});
    await link.click();
    await arrival;
    // The map and the Memory detail are attached after the document changes.
    await page.locator(hash === 'warehouse' ? '.dw-map-enhanced' : '.dw-memory-enhanced').waitFor({state:'attached'});
    await page.waitForTimeout(120);
    data = await checkLanding(`Search ${hash}`, hash);
    if (hash === 'mem-resnick' && data.slot !== '#mem-resnick') fail('Search Memory state', data);
    if (hash.startsWith('sprite-') && data.viewer !== (hash === 'sprite-edwin-gluttony' ? 2 : 1))
      fail('Search Viewer state', data);
    await page.goBack();
    if (!page.url().endsWith(path)) fail('Search Back destination', page.url());
    await page.goForward();
    await page.waitForURL(u => u.pathname === target.pathname && u.hash === '#' + hash);
    await page.locator('#' + hash).waitFor({state:'attached'});
    await checkLanding(`Search Forward ${hash}`, hash);
    results.push(`Search ${hash}, Back/Forward`);
  }
  for (const [prefix, width] of [['', 1440], ['en/', 1440], ['', 390], ['en/', 390]]) {
    const other = prefix ? '' : 'en/';
    const nav = width < 500 ? '#quarto-sidebar' : '.navbar';
    await go(`${prefix}index.html`, width);
    if (width < 500) await page.locator('#quarto-header .quarto-btn-toggle').click();
    await page.locator(`${nav} a[href$="updates.html"]`).click();
    await page.waitForURL(base + prefix + 'updates.html');
    if (await page.locator('#dw-public-discussion').count()) fail('Updates mounted a Discussion thread', page.url());

    await go(`${prefix}updates.html?preview=language#public-14-6`, width);
    if (width < 500) await page.locator('#quarto-header .quarto-btn-toggle').click();
    const target = base + other + 'updates.html?preview=language#public-14-6';
    await page.locator('.dw-language-switch').click();
    await page.waitForURL(target);
    if (!(await page.locator('#public-14-6').isVisible()) ||
        (await page.locator('html').getAttribute('lang')) !== (other ? 'en' : 'zh-CN'))
      fail('Updates language switch lost the matching section or locale', page.url());
    if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1))
      fail('Updates page overflows', page.url());
    results.push(`Updates nav and language switch ${prefix || 'zh/'} @ ${width}`);
  }
  return results;
}
