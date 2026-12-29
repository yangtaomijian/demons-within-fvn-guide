(() => {
  function mount() {
    const first = document.querySelector('main #memorium');
    if (!first || document.getElementById('dw-missing')) return;
    const t = (zh, en) => document.documentElement.lang.startsWith('en') ? en : zh;
    const groups = [
      [t('辞书', 'Codex'), [
        [t('见过 Sam，辞书里却找不到他', 'I’ve met Sam, but his entry is locked'),
          t('浴场里解锁的是 Sam 的立绘，想补辞书条目，得回到仓库事件后的医务室，趁他给 Resnick 做检查时点击「Sam」。', 'After the warehouse scene, click Sam’s name as he examines Resnick in the infirmary to unlock his Codex entry. The baths unlock his outfits.'),
          ['#mem-sam', t('Sam 的辞书条目', 'Sam’s entry')]],
        [t('还没去市场，Brigham 就解锁了', 'Brigham appeared before I got to the market'),
          t('Fated Encounter 开头，Resnick 打扫完医务室就会自动解锁 Brigham 的辞书条目。', 'Brigham’s Codex entry unlocks as soon as Resnick finishes cleaning the infirmary at the start of Fated Encounter.'),
          ['#mem-brigham', t('Brigham 的辞书条目', 'Brigham’s entry')]],
        [t('河边聊起童年时，找不到钓鱼的高亮词', 'There’s no fishing link in the brothers’ conversation'),
          t('「和父亲一起钓鱼」出现在 Day of Reprieve 刚转到河边时的旁白里，等兄弟俩坐下来聊起童年，就已经错过了。', 'Click “all the time with his father” in the narration at the start of the river scene in Day of Reprieve, before the brothers sit down to talk.'),
          ['#mem-fishing-with-father', t('与父亲一起钓鱼', 'Fishing with Father')]],
        [t('旧版点过的红眼狼或狐狸仍显示锁定', 'The wolf or fox I unlocked in an older version is locked again'),
          t('完全退出游戏再启动，Public 14.6 和 15.0 都会分别检查红眼狼和红眼狐狸，哪一项已解锁就补记哪一项。若只点过其中一个名字，还得回到懒惰篇后段，趁 Resnick 在卧室换制服时点同一句里的另一个名字。', 'Public 14.6 and 15.0 check each unlock separately when you quit and relaunch the game. If you only clicked one name, go back to the bedroom scene late in the Sloth chapter and click the other name in the same sentence as Resnick changes into his uniform.'),
          ['#memorium-limit', t('旧版记录说明', 'Version note')]],
      ]],
      [t('角色立绘', 'Sprites'), [
        [t('Sam 在浴场有两套，重启后只剩内衣', 'Sam’s towel disappeared after I restarted the game'),
          t('读回懒惰转折后哨所浴场的存档，Sam 裹着毛巾出场后先别退出，等他换上内衣，游戏才会记下这两套立绘。', 'In the Watch House baths after the Sloth awakening, both outfits are recorded when Sam changes from a towel into his underwear. If you quit too early, reload the bath scene and play through the change.'),
          ['#sprite-sam-bath-towel', t('毛巾立绘', 'When the towel appears')],
          ['#sprite-sam-bath-underwear', t('两套立绘的解锁条件', 'When both outfits are recorded')]],
        [t('解锁了角色，在哪里看立绘？', 'I unlocked a character. Where can I see their sprites?'),
          t('点击辞书里角色介绍旁的眼睛图标就能打开立绘查看器，服装和表情另有解锁条件。', 'The eye icon in a character’s Codex entry opens the Sprite Viewer, where each outfit and expression has its own unlock condition.'),
          ['#sprite-viewer', t('各角色立绘条件', 'Sprite Viewer requirements')]],
        [t('Bear Day 结束后，Ludwig 还少一个表情', 'Ludwig is still missing an expression after Bear Day'),
          t('图书馆桌边前三次都选了色欲的话，等两人挑好书、休假日结束后，再完全退出游戏并重启。要拿特殊表情，第四次也得选色欲，而前三次全选色欲就已经错过了「捉弄Edwin」。', 'If you chose Lust at the first three Wheels at the library table, wait until the two have picked their books and the day ends, then quit and relaunch the game. You need Lust a fourth time for the special expression, but the first three choices already rule out the prank on Edwin.'),
          ['#bear-day-lookup', t('对照图书馆分支', 'Compare library branches')]],
        [t('反复读敲门前的存档，来访者总是同一人', 'I keep reloading before the knock and getting the same visitor'),
          t('想换人，得读回 Tiger Day 在酒馆后方与 Boris 对峙前的存档，选色欲会遇到 Boris，不干预则会遇到 Jayden。想补对应的立绘，开门时和面对访客时都要选色欲。', 'Who visits depends on the confrontation with Boris behind the tavern on Tiger Day. Choose Lust for Boris or skip the Wheel for Jayden. To unlock either visitor’s sprites, choose Lust at the door and again when facing him.'),
          ['#tiger-day-lookup', t('对照两条访客路线', 'Compare visitor routes')]],
      ]],
      [t('CG 差分', 'CG variants'), [
        [t('看过篝火晚餐，没看到回忆插图', 'I saw the campfire dinner but missed the flashback'),
          t('晚餐插图会自动出现，想看回忆插图，得在 Bear Day 图书馆桌边连续三次选色欲，让 Resnick 钻到桌下，再在篝火旁第一轮真心话大冒险中跳过 Edwin 的轮盘。若错过了图书馆那一段，光读篝火前的存档还不够。', 'The dinner illustration appears automatically, but the flashback depends on an earlier scene. On Bear Day, choose Lust at the first three Wheels at the library table so Resnick slips underneath. At the campfire, skip Edwin’s Wheel on the first turn of Truth or Dare. If you missed the library scene, reload before the first Wheel at the table.'),
          ['cg.html#campfire-conversation', t('篝火插图条件', 'Campfire illustrations')]],
        [t('浴场里总是同一位长官留下来', 'The same officer always stays in the baths'),
          t('公共浴场第一次出现懒惰轮盘时，选懒惰会留下 Garret，跳过则留下 Brigham，两条路线都有插图。', 'At the first Sloth Wheel in the public baths, choose Sloth for Garret or skip it for Brigham. Each officer has an illustration.'),
          ['cg.html#officer-bath', t('浴场分支', 'Officer Bath')]],
        [t('第一晚换了双轮的选择，画面还是一样', 'Why do I see the same images on both sides of the first night’s dual Wheel?'),
          t('双轮只决定谁主导，想看两组不同的画面，读回最后一次可跳过的轮盘前的存档，分别走一次色欲和不干预的分支。', 'The dual Wheel only decides who takes the lead. For the other set of images, reload the last optional Wheel and switch from Lust to skipping it, or vice versa.'),
          ['cg.html#first-night', t('第一晚的两组画面', 'First Night')]],
        [t('Garret 睡着后只看到两种画面', 'I saw only two images after Garret fell asleep'),
          t('办公室里同时出现色欲和懒惰时，连续两次选懒惰，等前两种画面出现后，再选中央的色欲就能看到第三种。', 'In the office, wait until both Essences are available and choose Sloth twice in a row. Once you’ve seen the first two images, choose Lust in the center for the third.'),
          ['cg.html#garret-asleep', t('办公室的选择顺序', 'Garret Asleep')]],
      ]],
    ];
    function add(parent, tag, text) {
      const node = document.createElement(tag);
      if (text) node.textContent = text;
      parent.append(node);
      return node;
    }
    const card = document.createElement('div');
    card.id = 'dw-missing';
    card.setAttribute('role', 'region');
    card.setAttribute('aria-labelledby', 'dw-missing-title');
    const heading = add(card, 'div', t('收集查漏', 'Missing unlocks'));
    heading.id = 'dw-missing-title';
    heading.setAttribute('role', 'heading');
    heading.setAttribute('aria-level', '2');
    add(heading, 'span', t('含剧透', 'Spoilers'));
    const actions = add(card, 'div');
    actions.className = 'dw-missing-actions';
    const buttons = groups.map(([name, entries], i) => {
      const button = add(actions, 'button', name);
      const panel = add(card, 'div');
      panel.id = 'dw-missing-group-' + i;
      panel.hidden = true;
      button.type = 'button';
      button.setAttribute('aria-expanded', 'false');
      button.setAttribute('aria-controls', panel.id);
      for (const [symptom, answer, ...links] of entries) {
        const item = add(panel, 'details');
        add(item, 'summary', symptom);
        add(item, 'p', answer);
        const more = add(item, 'div');
        for (const [href, label] of links) add(more, 'a', label).href = href;
      }
      if (i === 2) add(panel, 'small', t('Public 15.0 没有官方画廊。', 'Public 15.0 has no official gallery.'));
      button.addEventListener('click', () => {
        const open = panel.hidden;
        for (const current of buttons) {
          const active = current === button && open;
          const target = document.getElementById(current.getAttribute('aria-controls'));
          current.setAttribute('aria-expanded', String(active));
          target.hidden = !active;
          if (!active) target.querySelectorAll('details[open]').forEach(item => { item.open = false; });
        }
      });
      return button;
    });
    first.before(card);
    if (location.hash === '#dw-missing') card.scrollIntoView({block: 'start', behavior: 'instant'});
    // On direct entry the mobile header and text can reflow after initial fragment navigation.
    if (location.hash === '#' + card.id) {
      const stop = new AbortController();
      const cancel = () => stop.abort();
      for (const event of ['touchstart', 'pointerdown', 'wheel', 'keydown', 'pagehide'])
        window.addEventListener(event, cancel, { passive: true, signal: stop.signal });
      function settle() {
        document.fonts.ready.then(() => {
          let last, stable = 0, frames = 0;
          function align() {
            if (stop.signal.aborted || location.hash !== '#' + card.id) return cancel();
            const top = card.getBoundingClientRect().top;
            stable = top === last ? stable + 1 : 0;
            last = top;
            if (++frames < 18 && stable < 4) return requestAnimationFrame(align);
            const margin = parseFloat(getComputedStyle(card).scrollMarginTop);
            if (top < margin - 2 || top > margin + 80)
              card.scrollIntoView({block: 'start', behavior: 'instant'});
            cancel();
          }
          requestAnimationFrame(align);
        });
      }
      if (document.readyState === 'complete') settle();
      else window.addEventListener('load', settle, {once:true, signal:stop.signal});
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount, {once: true});
  else mount();
})();
