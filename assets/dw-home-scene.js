(() => {if(!document.body.classList.contains('dw-home'))return;const en=document.documentElement.lang.startsWith('en');const main=document.querySelector('main.content'), grid=document.querySelector('.dw-entry-grid');if(!main||!grid)return;grid.insertAdjacentHTML('beforeend',"<svg class=\"memory-lines\" viewBox=\"0 0 1050 480\" preserveAspectRatio=\"none\" aria-hidden=\"true\"><defs><radialGradient id=\"memoryAura\"><stop stop-color=\"#c16bdf\" stop-opacity=\".31\"/><stop offset=\".42\" stop-color=\"#ad4bd0\" stop-opacity=\".13\"/><stop offset=\"1\" stop-color=\"#b65aca\" stop-opacity=\"0\"/></radialGradient><radialGradient id=\"desktopEyeBloom\"><stop stop-color=\"#e3a1fa\" stop-opacity=\".32\"/><stop offset=\"1\" stop-color=\"#c267e5\" stop-opacity=\"0\"/></radialGradient></defs><ellipse cx=\"525\" cy=\"240\" rx=\"240\" ry=\"205\" fill=\"url(#memoryAura)\"/><g fill=\"none\" stroke=\"currentColor\"><path d=\"M525 240C440 85 320 140 225 104M525 240C610 85 730 140 825 104M525 240C440 395 320 340 225 376M525 240C610 395 730 340 825 376\" stroke-width=\"1\" opacity=\".45\"/><path d=\"M525 70Q720 240 525 410Q330 240 525 70Z\" opacity=\".28\"/><path d=\"M525 99Q682 240 525 381Q368 240 525 99Z\" opacity=\".15\"/><ellipse cx=\"525\" cy=\"240\" rx=\"111\" ry=\"43\" fill=\"url(#desktopEyeBloom)\" stroke=\"none\"/><path class=\"home-eye\" d=\"M445 242Q525 210 605 242Q525 270 445 242Z\"/><g id=\"homeGaze\" class=\"gaze\" stroke=\"none\"><ellipse class=\"home-iris\" cx=\"525\" cy=\"240\" rx=\"11\" ry=\"13\"/><ellipse class=\"home-pupil\" cx=\"525\" cy=\"240\" rx=\"3\" ry=\"10\"/><ellipse class=\"home-glint\" cx=\"522\" cy=\"236\" rx=\"2\" ry=\"3\"/></g><path d=\"M525 129v-14M625 185l12-7M625 297l12 7M525 351v14M425 297l-12 7M425 185l-12-7\" opacity=\".45\"/></g><g fill=\"currentColor\"><circle cx=\"225\" cy=\"104\" r=\"3\"/><circle cx=\"825\" cy=\"104\" r=\"3\"/><circle cx=\"225\" cy=\"376\" r=\"3\"/><circle cx=\"825\" cy=\"376\" r=\"3\"/></g></svg><svg class=\"memory-mobile\" viewBox=\"0 0 390 460\" preserveAspectRatio=\"none\" aria-hidden=\"true\"><defs><radialGradient id=\"mobileAura\"><stop stop-color=\"#d77bff\" stop-opacity=\".65\"/><stop offset=\".35\" stop-color=\"#ad41e1\" stop-opacity=\".33\"/><stop offset=\".7\" stop-color=\"#963cce\" stop-opacity=\".13\"/><stop offset=\"1\" stop-color=\"#8639b3\" stop-opacity=\"0\"/></radialGradient><radialGradient id=\"mobileEyeBloom\"><stop stop-color=\"#f1baff\" stop-opacity=\".6\"/><stop offset=\"1\" stop-color=\"#c458f0\" stop-opacity=\"0\"/></radialGradient></defs><g fill=\"none\" stroke=\"currentColor\"><path d=\"M195 230C145 160 150 110 95 84M195 230C245 160 240 110 295 84M195 230C145 300 150 350 95 376M195 230C245 300 240 350 295 376\" opacity=\".3\"/><path d=\"M195 170Q285 230 195 290Q105 230 195 170Z\" opacity=\".3\"/><ellipse cx=\"195\" cy=\"230\" rx=\"110\" ry=\"68\" fill=\"url(#mobileAura)\" stroke=\"none\"/><ellipse cx=\"195\" cy=\"230\" rx=\"69\" ry=\"24\" fill=\"url(#mobileEyeBloom)\" stroke=\"none\"/><path class=\"home-eye\" d=\"M140 230Q195 204 250 230Q195 250 140 230Z\"/><g stroke=\"none\"><ellipse class=\"home-iris\" cx=\"195\" cy=\"229\" rx=\"8\" ry=\"10\"/><ellipse class=\"home-pupil\" cx=\"195\" cy=\"229\" rx=\"2.5\" ry=\"8\"/><ellipse class=\"home-glint\" cx=\"192.5\" cy=\"226\" rx=\"1.6\" ry=\"2.4\"/></g></g></svg>"+'<div class="memory-center" aria-hidden="true">MEMORIUM</div>');const firstPara=Array.from(main.children).find(e=>e.tagName==='P');if(firstPara)main.insertBefore(grid,firstPara);
// Both the first-visit illustration and the optional full-screen replay use the same eye.
const opening = "<section class=\"entrance memory-opening\" id=\"entrance\"><svg class=\"depth\" viewBox=\"0 0 1200 680\" preserveAspectRatio=\"xMidYMid meet\" aria-hidden=\"true\"><defs><radialGradient id=\"haze\"><stop stop-color=\"#a86aa7\" stop-opacity=\".12\"/><stop offset=\"1\" stop-color=\"#a86aa7\" stop-opacity=\"0\"/></radialGradient><linearGradient id=\"slit\"><stop stop-color=\"#b16cc3\" stop-opacity=\"0\"/><stop offset=\".5\" stop-color=\"#e2b4e4\"/><stop offset=\"1\" stop-color=\"#b16cc3\" stop-opacity=\"0\"/></linearGradient></defs><ellipse cx=\"600\" cy=\"245\" rx=\"330\" ry=\"200\" fill=\"url(#haze)\"/><g class=\"core\" fill=\"none\"><path d=\"M350 245 Q600 75 850 245 Q600 355 350 245Z\" stroke=\"#a47cb6\" opacity=\".18\"/><path d=\"M310 245 Q600 30 890 245\" stroke=\"#8a5da2\" opacity=\".12\"/><path d=\"M440 180l-38-55 80 10M718 139l78-20-43 63M806 286l65 50-81 4M488 339l-65 42 12-71\" stroke=\"#9b73b0\" opacity=\".25\"/><path d=\"M415 245 Q600 225 785 245\" class=\"portal\" stroke=\"url(#slit)\" stroke-width=\"2\"/><path id=\"eyeOpen\" class=\"eye-open\" d=\"M415 245 Q600 225 785 245 Q600 225 415 245Z\"/><path class=\"horn-echo\" d=\"M447 167 C400 144 414 97 444 72 C415 115 435 127 466 122 M753 167 C800 144 786 97 756 72 C785 115 765 127 734 122\" fill=\"none\"/><g id=\"iris\" class=\"iris\"><ellipse cx=\"600\" cy=\"245\" rx=\"22\" ry=\"37\" fill=\"#dc65ee\"/><ellipse cx=\"600\" cy=\"245\" rx=\"6\" ry=\"29\" fill=\"#160e22\"/><ellipse cx=\"592\" cy=\"232\" rx=\"4\" ry=\"7\" fill=\"#edd1ed\" opacity=\".7\"/></g><circle cx=\"600\" cy=\"244\" r=\"3\" fill=\"#efcaf1\" stroke=\"none\"/><path d=\"M600 130v-16M700 188l12-7M700 300l12 7M600 357v16M500 300l-12 7M500 188l-12-7\" stroke=\"#a67caf\" opacity=\".35\"/></g><g fill=\"#c09bcd\" opacity=\".3\"><circle cx=\"310\" cy=\"165\" r=\"1\"/><circle cx=\"400\" cy=\"315\" r=\"1.3\"/><circle cx=\"870\" cy=\"190\" r=\"1\"/><circle cx=\"750\" cy=\"380\" r=\"1\"/><circle cx=\"640\" cy=\"80\" r=\".8\"/><circle cx=\"535\" cy=\"340\" r=\".8\"/></g></svg><div class=\"introtext\"><div class=\"eyebrow\">DEMONS WITHIN \u00b7 \u5fc3\u9b54\u5728\u7109</div><div class=\"intro-title\">攻略与资料</div><p>关键选择、人物志、CG 与辞书</p></div><div class=\"entrancefoot\"><span>Public 15.0</span></div></section>";
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const play = document.createElement('button');
play.type = 'button';
play.className = 'memory-replay';
play.textContent = en ? 'Watch intro' : '观看开场';
play.setAttribute('aria-haspopup', 'dialog');

play.hidden = reduceMotion.matches || !window.HTMLDialogElement?.prototype.showModal;
let dialog, inline, entrance, frame, timer, listeners, diveToken = 0;
const introKey = 'dw.home.intro.seen.v2';

function finish() {
  if (!entrance) return;
  diveToken++;
  clearTimeout(timer);
  cancelAnimationFrame(frame);
  listeners.abort();
  if (inline) {
    grid.classList.remove('opening-eye', 'returning-eye');
    inline.remove();
    inline = entrance = null;
    return;
  }
  document.body.classList.remove('memory-waiting');
  dialog.close();
  dialog.remove();
  dialog = entrance = null;
  if (!play.hidden) play.focus({preventScroll: true});
}

async function pupilDive(){
 const token=++diveToken;
 const layer=document.createElement('div');layer.className='memory-camera';
 const host = inline || dialog;
 host.append(layer);
 const bounds = layer.getBoundingClientRect();
 const bg = getComputedStyle(document.body).backgroundColor;
 if (dialog) layer.style.background = bg;
 function scene(svg,pupil,focus=.5){
  const matrix=svg.getScreenCTM(),r=pupil.getBoundingClientRect();
  const view=[(bounds.left-matrix.e)/matrix.a,(bounds.top-matrix.f)/matrix.d,
               bounds.width/matrix.a,bounds.height/matrix.d];
  const center=[(r.left+r.width/2-matrix.e)/matrix.a,(r.top+r.height*focus-matrix.f)/matrix.d];
  const clone=svg.cloneNode(true);clone.removeAttribute('class');clone.setAttribute('preserveAspectRatio','none');clone.style.cssText='position:absolute;inset:0;width:100%;height:100%;overflow:visible;color:'+getComputedStyle(svg).color;
  const originals=svg.querySelectorAll('*');clone.querySelectorAll('*').forEach((n,i)=>{const st=getComputedStyle(originals[i]);for(const prop of ['fill','stroke','stroke-width','opacity',...(svg.classList.contains('memory-mobile')?['display','visibility','fill-opacity','stroke-opacity']:[])])n.style.setProperty(prop,st.getPropertyValue(prop));n.style.filter='none';n.style.transition='none';n.style.animation='none'});
  clone.querySelector('.portal')?.remove();
  const core=clone.querySelector('.core');if(core){core.style.transform=getComputedStyle(svg.querySelector('.core')).transform;core.style.transformOrigin=getComputedStyle(svg.querySelector('.core')).transformOrigin}
  layer.replaceChildren(clone);return{clone,view,center};
 }
 // Give each clone its starting view before the browser can paint it.
 function move(s, from, to, duration, startAt = 0, endAt = 1) {
   return new Promise(resolve => {
     const start = performance.now();
     function tick(now) {
       if (token !== diveToken) return resolve(false);
       const t = Math.min(endAt, startAt + Math.max(0, now - start) / duration);
       const e = t * t * (3 - 2 * t);
       const width = from[2] * (to[2] / from[2]) ** e;
       const height = from[3] * (to[3] / from[3]) ** e;
       const position = (axis, size) => {
         const center = s.center[axis];
         const a = (center - from[axis]) / from[axis + 2];
         const b = (center - to[axis]) / to[axis + 2];
         return center - (a * (1 - e) + b * e) * size;
       };
       s.clone.setAttribute('viewBox', [position(0,width), position(1,height), width, height].join(' '));
       if (t < endAt) frame = requestAnimationFrame(tick);
       else resolve(true);
     }
     tick(start);
   });
 }
 const first=scene(entrance.querySelector('.depth'),entrance.querySelector('#iris ellipse:nth-child(2)'),.72);
 entrance.hidden = true;
 const half = .1 * bounds.height / bounds.width;
 const tight=(c)=>[c[0]-.1,c[1]-half,.2,2*half];
 if(!await move(first,first.view,tight(first.center),inline ? 980 : 1350,0,.7)||token!==diveToken)return;
 const svg = grid.querySelector(innerWidth <= 700 ? '.memory-mobile' : '.memory-lines');
 const pupil = svg.querySelector('.home-pupil');
 const last=scene(svg,pupil);
 if (inline) grid.classList.add('returning-eye');
 // On short landscapes, center the replay's final frame instead of scrolling the guide.
 const rect = pupil.getBoundingClientRect();
 if (dialog && (rect.bottom > innerHeight || rect.top < 0)) {
   last.view[1] = last.center[1] - last.view[3] / 2;
 }
 if(!await move(last,tight(last.center),last.view,inline ? 1150 : 1550,.3,1)||token!==diveToken)return;
 if (inline) grid.classList.remove('opening-eye', 'returning-eye');
 const fade=layer.animate([{opacity:1},{opacity:0}],{duration:200,fill:'forwards'});
 await fade.finished;
 if (token === diveToken) finish();
}

function openEye() {
 entrance.classList.add('entering');
 const eye = entrance.querySelector('#eyeOpen'), iris = entrance.querySelector('#iris');
 const active = entrance;
 const start = performance.now();
 function open(now) {
   const t=Math.min(1,(now-start)/900),e=t*t*(3-2*t);
   eye.style.opacity=String(Math.min(1,t*5));
   eye.setAttribute('d',`M415 245 C490 ${225-28*e} 675 ${225-28*e} 785 ${245-10*e} Q600 ${225+100*e} 415 245Z`);
   iris.style.opacity=String(Math.max(0,(e-.2)/.8));
   iris.style.transform=`translate(0,${245*(1-e)}px) scale(1,${Math.max(.01,e)})`;
   if (t < 1) frame = requestAnimationFrame(open);
   else pupilDive().catch(() => {
     if (entrance === active) finish();
   });
 }
 frame = requestAnimationFrame(open);
}

// Decorative playback must never consume a tap, focus the page or scroll to the eye.
function startIntro() {
  listeners = new AbortController();
  const stopOn = inline
    ? ['pointerdown', 'click', 'keydown', 'wheel', 'scroll', 'touchstart', 'resize']
    : ['orientationchange'];
  for (const event of stopOn) {
    window.addEventListener(event, finish, {capture:true, passive:true, signal:listeners.signal});
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) finish();
  }, {signal:listeners.signal});
  timer = setTimeout(openEye, inline ? 260 : 650);
}

function welcome() {
  if (entrance || document.hidden || reduceMotion.matches || location.hash || scrollY > 0 ||
      performance.getEntriesByType('navigation')[0]?.type === 'back_forward') return;
  const eye = grid.querySelector(innerWidth <= 700 ? '.memory-mobile .home-pupil' : '.memory-lines .home-pupil');
  if (!eye || eye.getBoundingClientRect().bottom > innerHeight) return;
  try {
    if (localStorage.getItem(introKey)) return;
    localStorage.setItem(introKey, '1');
  } catch { return; }
  inline = document.createElement('div');
  inline.className = 'memory-prologue';
  inline.setAttribute('aria-hidden', 'true');
  inline.innerHTML = opening;
  entrance = inline.firstElementChild;
  entrance.removeAttribute('id');
  entrance.querySelector('.introtext').remove();
  entrance.querySelector('.entrancefoot').remove();
  entrance.querySelector('.depth').setAttribute('viewBox', '190 40 820 410');
  grid.append(inline);
  grid.classList.add('opening-eye');
  startIntro();
}

function attachControls() {
  const title = document.querySelector('#title-block-header .quarto-title');
  if (!title) return;
  const bar = document.createElement('div');
  bar.className = 'scene-controls';
  const share = title.querySelector('.dw-share-page');
  const pause = main.querySelector('.blink-toggle');
  bar.append(play);
  if (share) bar.append(share);
  if (pause) {
    pause.title = pause.textContent;
    bar.append(pause);
  }
  title.append(bar);
  requestAnimationFrame(welcome);
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', attachControls);
else queueMicrotask(attachControls);

play.addEventListener('click', () => {
  if (dialog || reduceMotion.matches) return;
  if (inline) finish();
  resetGaze();
  dialog = document.createElement('dialog');
  dialog.className = 'memory-intro';
  dialog.setAttribute('aria-label', en ? 'Demons Within intro' : '心魔在焉开场');
  dialog.innerHTML = en ? opening.replace('攻略与资料', 'Guide &amp; Reference')
    .replace('关键选择、人物志、CG 与辞书', 'Choices, characters, CGs and Codex entries') : opening;
  entrance = dialog.querySelector('#entrance');
  const skip = document.createElement('button');
  skip.type = 'button';
  skip.className = 'memory-dive-skip';
  skip.textContent = en ? 'Skip intro' : '跳过开场';
  skip.addEventListener('click', finish);
  dialog.addEventListener('cancel', event => { event.preventDefault(); finish(); });
  dialog.append(skip);
  document.body.append(dialog);
  dialog.showModal();
  document.body.classList.add('memory-waiting');
  startIntro();
});
window.addEventListener('pagehide', finish);
reduceMotion.addEventListener('change', () => {
  play.hidden = reduceMotion.matches || !window.HTMLDialogElement?.prototype.showModal;
  if (reduceMotion.matches) finish();
});

// Event -> transform -> sleep; no permanent animation loop.
const gaze=document.querySelector('#homeGaze'),room=grid;
const fine=matchMedia('(hover:hover) and (pointer:fine)'),quietMotion=matchMedia('(prefers-reduced-motion:reduce)'),desktop=matchMedia('(min-width:701px)');
let gazeFrame=0,gazeX=0,gazeY=0,roomBounds=null;
const gazeStats={events:0,frames:0,workMs:0}; // Local QA counters, no collection or network.
function allowedGaze(){return !inline&&fine.matches&&!quietMotion.matches&&desktop.matches&&!document.hidden&&!document.body.classList.contains('memory-waiting')}
function queueGaze(x,y){gazeX=x;gazeY=y;if(gazeFrame)return;gazeFrame=requestAnimationFrame(()=>{const t=performance.now();gazeFrame=0;gaze.style.transform=`translate(${gazeX.toFixed(2)}px,${gazeY.toFixed(2)}px)`;gazeStats.frames++;gazeStats.workMs+=performance.now()-t})}
function resetGaze(){if(gazeFrame)cancelAnimationFrame(gazeFrame);gazeFrame=0;gazeX=gazeY=0;gaze.style.transform='translate(0px,0px)';roomBounds=null}
document.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||!allowedGaze())return;gazeStats.events++;const r=roomBounds||(roomBounds=room.getBoundingClientRect());const x=(e.clientX-(r.left+r.width/2))/Math.max(innerWidth/2,1),y=(e.clientY-(r.top+r.height/2))/Math.max(innerHeight/2,1);queueGaze(Math.tanh(x)*9,Math.tanh(y)*3.5)},{passive:true});
document.documentElement.addEventListener('pointerleave',resetGaze);window.addEventListener('blur',resetGaze);document.addEventListener('visibilitychange',resetGaze);window.addEventListener('resize',resetGaze,{passive:true});window.addEventListener('scroll',()=>{roomBounds=null},{passive:true});for(const q of [fine,quietMotion,desktop])q.addEventListener('change',resetGaze);

})();
(()=>{const m=document.querySelector(".memory-mobile");if(m)m.setAttribute("viewBox","0 130 390 200");const g=document.querySelector(".dw-entry-grid");if(g){const i=document.createElement("img");i.src="/assets/resnick-memory.webp";i.alt="";i.setAttribute("aria-hidden","true");i.className="dw-resnick-core";g.append(i)}})();
(()=>{const run=()=>{const main=document.querySelector('main.content'), title=document.querySelector('#title-block-header'), grid=document.querySelector('.dw-entry-grid');if(!main||!title||!grid)return;const en=document.documentElement.lang.startsWith('en');const desc=title.querySelector('.description');if(desc)desc.textContent=en?'Choices, characters, CGs and Codex entries':'关键选择、人物志、CG 与辞书';const ps=[...main.children].filter(e=>e.tagName==='P');const shell=document.createElement('div');shell.className='memory-scene-shell';main.insertBefore(shell,title);shell.append(title);const nav=document.querySelector('.dw-home-fast-path');if(nav)shell.append(nav);shell.append(grid);const notes=document.createElement('section');notes.className='memory-reading';notes.setAttribute('aria-label',en?'Version and reading notes':'版本与阅读说明');const label=document.createElement('h2');label.textContent=en?'Version & reading notes':'版本与阅读说明';notes.append(label);if(ps[0])ps[0].textContent=en?'Demons Within is a furry visual novel by Sleth. This unofficial guide covers the Public 15.0 main story.':'《心魔在焉》是 Sleth 创作的兽人视觉小说，本站以 Public 15.0 为准。';ps.slice(0,4).forEach(e=>notes.append(e));shell.append(notes);};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run();})();
(()=>{
const mobile=innerWidth<=700;const svg=document.querySelector(mobile?'.memory-mobile':'.memory-lines'),eye=svg?.querySelector('.home-eye'),gaze=mobile?svg?.querySelector('.home-iris')?.parentElement:svg?.querySelector('#homeGaze');if(!eye||!gaze)return;
const ns='http://www.w3.org/2000/svg',clip=document.createElementNS(ns,'clipPath'),shape=document.createElementNS(ns,'path');clip.id='homeBlinkClip';clip.append(shape);svg.querySelector('defs').append(clip);const wrap=document.createElementNS(ns,'g');gaze.before(wrap);wrap.append(gaze);wrap.setAttribute('clip-path','url(#homeBlinkClip)');
const original=eye.getAttribute('d');shape.setAttribute('d',original);
const reduce=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(hover:hover) and (pointer:fine)'),desktop=matchMedia('(min-width:701px)');let visible=false,timer=0,frame=0,paused=false;
const stats=window.dwBlinkStats={blinks:0,frames:0,workMs:0,intervals:[]};
const button=document.createElement('button');button.className='memory-replay blink-toggle';button.type='button';const en=document.documentElement.lang.startsWith('en');button.textContent=en?'Pause eye motion':'暂停眨眼';button.setAttribute('aria-pressed','false');(document.querySelector('.memory-scene-shell')||document.querySelector('main.content')).append(button);button.hidden=reduce.matches;
function allowed(){return (innerWidth<=700)===mobile&&!paused&&visible&&!document.hidden&&!reduce.matches&&!document.body.classList.contains('memory-waiting')}
function reset(){clearTimeout(timer);cancelAnimationFrame(frame);timer=frame=0;eye.setAttribute('d',original);shape.setAttribute('d',original)}
function schedule(){reset();button.hidden=reduce.matches;if(!allowed())return;const delay=11000+Math.random()*7000;stats.intervals.push(delay);timer=setTimeout(blink,delay)}
function blink(){timer=0;if(!allowed())return;stats.blinks++;const start=performance.now();function tick(now){if(!allowed()){reset();return}const t=now-start;let openness;if(t<90)openness=1-(t/90)**2;else if(t<120)openness=0;else openness=1-(1-Math.min(1,(t-120)/190))**2;const begin=performance.now();const d=mobile?`M140 230Q195 ${230-26*openness} 250 230Q195 ${230+20*openness} 140 230Z`:`M445 242Q525 ${242-32*openness} 605 242Q525 ${242+28*openness} 445 242Z`;eye.setAttribute('d',d);shape.setAttribute('d',d);stats.frames++;stats.workMs+=performance.now()-begin;if(t<310)frame=requestAnimationFrame(tick);else schedule()}frame=requestAnimationFrame(tick)}
button.addEventListener('click',()=>{paused=!paused;button.textContent=paused?(en?'Resume eye motion':'恢复眨眼'):(en?'Pause eye motion':'暂停眨眼');button.title=button.textContent;button.setAttribute('aria-pressed',String(paused));schedule()});
new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;schedule()},{threshold:0.5}).observe(eye);
new MutationObserver(schedule).observe(document.body,{attributes:true,attributeFilter:['class']});document.addEventListener('visibilitychange',schedule);for(const q of [reduce,fine,desktop])q.addEventListener('change',schedule);window.addEventListener('pagehide',reset);window.addEventListener('pageshow',schedule);
})();

(()=>{const run=()=>{const en=document.documentElement.lang.startsWith('en'),grid=document.querySelector('.dw-entry-grid');if(!grid)return;const entries=[...grid.querySelectorAll('.dw-entry')];const full=entries[1]?.querySelector('h2 a:not(.anchorjs-link)');if(full&&!en)full.textContent='本源之轮全选项';const description=document.querySelector('#title-block-header .description');if(en&&description)description.textContent=description.textContent.replace('Codex and Sprite Viewer','Memory Codex and Sprite Viewer');
const note=document.createElement('p');note.className='scene-spoiler-note';note.textContent=en?'Contains branch outcomes. Check a scene after reaching it.':'攻略含分支结果，建议到达对应场景后再查阅。';grid.before(note);
const quick=[...document.querySelectorAll('main a')].find(a=>a.getAttribute('href')==='guide/choices.html')?.parentElement;if(quick){const group=document.createElement('span');group.className='mobile-collection-group';quick.append(group);for(const [i,label] of [[2,en?'CG scenes':'CG'],[3,en?'Codex & sprites':'辞书与立绘']]){const source=entries[i]?.querySelector('h2 a:not(.anchorjs-link)');if(!source)continue;const a=document.createElement('a');a.className='mobile-collection-quick';a.href=source.href;a.textContent=label;group.append(a)}}};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run();})();
