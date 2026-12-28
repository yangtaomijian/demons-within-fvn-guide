'use strict';
// Intercept every request. Exercise the real list transports without a server.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');
const asset = name => fs.readFileSync(path.join(__dirname, '../assets/dw-discussion-' + name + '.html'), 'utf8');
const css = fs.readFileSync(path.join(__dirname, '../assets/dw-discussion.css'), 'utf8');
const id = n => '00000000-0000-4000-8000-' + String(n).padStart(12, '0');
const old = 'Public 14.6';

function interceptLists() {
  window.reads = [];
  window.stall = 'headers';
  // Advance just the list deadline. A hung transport ignores the abort so
  // the UI must also discard late results without relying on fetch to reject.
  const later = window.setTimeout;
  window.setTimeout = (fn, ms, ...args) => later(fn, ms === 8000 ? 70 : ms, ...args);
  window.fetch = async (url, options) => {
    const q = Object.fromEntries(new URL(url).searchParams);
    if (options.method !== 'GET') throw Error('unexpected write');
    const request = { q, signal: options.signal, body: false };
    reads.push(request);
    const stall = (q.cursor && q.cursor === window.stallCursor) || (q.target && q.target === window.stallTarget)
      ? 'body' : window.stall;
    if (stall) window.stallCursor = window.stallTarget = null;
    window.stall = '';
    if (stall === 'headers') return new Promise(() => {});
    return { ok: true, async json() {
      request.body = true;
      if (stall === 'body') await new Promise(resolve => { window.releaseBody = resolve; });
      const date = '2026-12-01T00:00:00Z';
      if (q.scope) return { ok: true, discussions: [{
        rootCommentId: q.cursor || q.scope, pageTitle: q.scope, summary: 'Example', guideVersion: q.guideVersion,
        lastActivityAt: date, publicUrl: 'https://demons-within.carambi.com/guide/faq.html',
      }], nextCursor: q.cursor ? null : 'summary-2' };
      const row = n => ({ id: '00000000-0000-4000-8000-' + String(n).padStart(12,'0'), status: 'published',
        body: 'Sample', createdAt: date, guideVersion: q.guideVersion, canReply: true, replies: [] });
      const root = row(20);
      const reply = n => ({ ...row(n), parentCommentId: root.id });
      if (q.paged) {
        root.replyCount = 4;
        root.replies = q.afterReply ? [reply(23),reply(24)] : [reply(21),reply(22)];
        root.nextReply = q.afterReply ? null : reply(22).id;
      } else root.replies.push(reply(22));
      if (q.target) return { ok:true, thread:{status:'open'}, earlierVersions:[],
        currentVersion:{guideVersion:q.guideVersion, comments:[root], nextCursor:null},
        persistent:{comments:[], nextCursor:null} };
      const long = { ...row(q.cursor === 'long-2' ? 31 : 30), discussionScope: 'persistent' };
      return { ok: true, thread: { status: 'open' }, earlierVersions: [{ guideVersion: 'Public 15.0' }],
        currentVersion: { guideVersion: q.guideVersion, comments: q.cursor === 'old-2' ? [root,row(25)] : [row(1)], nextCursor: q.cursor === 'old-2' ? null : 'old-2' },
        persistent: { comments: [long], nextCursor: q.cursor === 'long-2' ? null : 'long-2' } };
    } };
  };
}
async function timeout(page, hub, expected, body) {
  const retry = page.locator(hub ? '#retry' : '.dw-discussion-status button');
  await retry.waitFor();
  assert.equal(await page.locator(hub ? '#discussions' : '.dw-discussion-comments').getAttribute('aria-busy'), 'false');
  const last = await page.evaluate(() => ({ count: reads.length, aborted: reads.at(-1).signal.aborted, body: reads.at(-1).body }));
  assert.deepEqual(last, { count: expected, aborted: true, body });
  if (body) await page.evaluate(() => window.releaseBody());
  return retry;
}
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.DW_CHROMIUM });
  try {
    for (const lang of ['zh-CN', 'en']) for (const community of [false,true]) {
      const page = await browser.newPage({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
      page.setDefaultTimeout(4000);
      await page.addInitScript(interceptLists);
      await page.route('**/*', route => {
        if (!route.request().isNavigationRequest()) return route.abort();
        const hub = route.request().url().includes('discussions.html');
        return route.fulfill({ contentType: 'text/html;charset=utf-8', body:
          `<!doctype html><html lang="${lang}"><head>${community ? asset('config') : asset('config').replace('name="dw-discussion-community" content="on"', 'name="dw-discussion-community" content="off"')}<style>${css}</style></head><body>
          <div id="quarto-content"><main id="quarto-document-content" style="height:2200px"></main></div>
          ${hub ? '<div id="dw-discussion-hub"></div>' : ''}
          ${asset('remote')}${asset('runtime')}${asset(hub ? 'hub' : 'ui')}</body></html>` });
      });
      const base = 'https://demons-within.carambi.com/' + (lang === 'en' ? 'en/' : '');
      await page.goto(base + 'guide/faq.html?discussionVersion=Public+14.6#dw-comment-' + id(22));
      const retry = await timeout(page, false, 1, false);
      await page.waitForFunction(() => document.activeElement?.matches('.dw-discussion-status button'));
      const box = await retry.boundingBox();
      assert(box.y > 125 && box.y < 800 && box.y + box.height <= 844);
      await page.evaluate(target => {
        if (target) window.stallTarget = target;
        else window.stallCursor = 'old-2';
      }, community ? id(22) : null);
      await retry.click();
      // The first page succeeds. The legacy second page or the direct lookup stalls.
      await timeout(page, false, 3, true);
      assert.equal(await page.locator('.dw-discussion-post-notice').innerText(), '');
      assert.equal(await page.locator('#dw-comment-' + id(22)).count(), 0);
      await retry.click();
      await page.waitForFunction(id => document.activeElement?.id === 'dw-comment-' + id, id(22));
      assert.deepEqual(await page.evaluate(() => reads.map(r => r.q.guideVersion)), [old, old, old, old]);
      if (community) {
        assert.deepEqual(await page.evaluate(() => reads.slice(-2).map(({q}) =>
          [q.paged, q.target, q.cursor ?? null])), Array(2).fill(['1',id(22),null]));
      } else {
        assert.deepEqual(await page.evaluate(() => reads.slice(-2).map(r => r.q.cursor)), ['old-2','old-2']);
      }
      const more = page.locator('.dw-discussion-persistent > button');
      await page.evaluate(() => { window.stall = 'body'; });
      await more.click();
      await timeout(page, false, 5, true);
      assert.equal(await page.locator('#dw-comment-' + id(31)).count(), 0);
      await retry.click();
      await page.locator('#dw-comment-' + id(31)).waitFor();
      assert.deepEqual(await page.evaluate(() => reads.slice(-2).map(r => r.q.cursor)), ['long-2','long-2']);
      assert(await page.locator('#dw-comment-' + id(22)).isVisible());
      if (community) {
        // The direct read must not consume the version cursor or duplicate the targeted tree.
        await page.evaluate(() => { window.stall = 'body'; });
        await page.locator('.dw-discussion-comments + button').click();
        await timeout(page, false, 7, true);
        assert.equal(await page.locator('#dw-comment-' + id(25)).count(), 0);
        await retry.click();
        await page.locator('#dw-comment-' + id(25)).waitFor();
        assert.deepEqual(await page.evaluate(() => reads.slice(-2).map(({q}) =>
          [q.cursor, q.target ?? null])), [['old-2',null],['old-2',null]]);
        assert.equal(await page.locator('#dw-comment-' + id(20)).count(), 1);
        assert.equal(await page.locator('#dw-comment-' + id(22)).count(), 1);
        const replies = page.locator('.dw-more-replies');
        await page.evaluate(() => { window.stall = 'body'; });
        await replies.click();
        await page.locator('.dw-reply-status:not(:empty)').waitFor();
        assert.deepEqual(await page.evaluate(() => [reads.length,reads.at(-1).signal.aborted,reads.at(-1).body]),[9,true,true]);
        await page.evaluate(() => window.releaseBody());
        assert.equal(await page.locator('#dw-comment-' + id(24)).count(), 0);
        await replies.click();
        await page.locator('#dw-comment-' + id(24)).waitFor();
        assert.deepEqual(await page.evaluate(() => reads.slice(-2).map(({q}) =>
          [q.target, q.afterReply, q.cursor ?? null])), Array(2).fill([id(20),id(22),null]));
        assert.equal(await replies.count(), 0);
      }

      await page.goto(base + 'discussions.html');
      const hubRetry = await timeout(page, true, 1, false);
      await hubRetry.click();
      await page.locator('#more').waitFor();
      await page.evaluate(() => { window.stall = 'body'; });
      await page.locator('#more').click();
      await timeout(page, true, 3, true);
      assert.equal(await page.locator('.card').count(), 1);
      await hubRetry.click();
      await page.waitForFunction(() => document.querySelectorAll('.card').length === 2);
      assert.deepEqual(await page.evaluate(() => reads.slice(-2).map(r => r.q.cursor)), ['summary-2','summary-2']);
      await page.evaluate(() => { window.stall = 'body'; });
      await page.locator('#scope').selectOption('historical');
      await timeout(page, true, 5, true);
      assert.equal(await page.locator('#scope').inputValue(), 'all');
      assert.equal(await page.locator('.card').count(), 2);
      await hubRetry.click();
      await page.waitForFunction(() => document.querySelector('#scope').value === 'historical');
      assert.equal(await page.locator('.card').count(), 1);
      await page.close();
      console.log(lang, community ? 'paged' : 'legacy', 'PASS abort, late JSON, archive reply, persistent pagination, summary cursor and filter retry');
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
