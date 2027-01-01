;(() => {
'use strict'
const en=document.documentElement.lang.startsWith('en')
const t=(zh,english)=>en?english:zh
const {profiles:P,topics,variants}=window.dwCast
const R=Object.fromEntries(Object.entries(P).map(([k,v])=>[k,v.relations]))
const further=Object.assign({},...Object.values(P).map(p=>p.extraRelations))
const glyph={
 book:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',
 pair:'M3 6h7v14H3zM14 4h7v14h-7z',
 lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3m-4 5v2',
 unlock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0m-4 8v2',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
 moon:'M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12Z',
 home:'M2 11 12 3l10 8M5 9v12h14V9M10 21v-7h4v7',
 down:'m5 9 7 7 7-7',right:'M4 12h16m-6-6 6 6-6 6',minus:'M5 12h14',swap:'M3 8h17l-4-4M21 16H4l4 4'}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+glyph[k]+'"/></svg>'
const $=s=>document.querySelector(s),main=$('main'),root=document.documentElement
const ids=['resnick','edwin','ludwig','sam','garret','russel','boris','jayden','gunther']
const face=k=>'<span class="face '+k+'" aria-hidden="true" style="background-position:'+({resnick:0,ludwig:100/7,edwin:200/7,jayden:300/7,boris:400/7,garret:500/7,sam:600/7,gunther:700/7}[k]||0)+'% 0"></span>'
const ref=s=>'<details class="source"><summary>'+t('出处','Sources')+'</summary>'+s.split('｜').join('<br>')+'</details>'
const a=(url,txt,on=false)=>'<a href="#'+url+'"'+(on?' class="on" aria-current="page"':'')+'>'+txt+'</a>'
const art='<svg viewBox="0 0 240 240" fill="none" stroke="currentColor" aria-hidden="true"><circle cx="120" cy="120" r="94" stroke-opacity=".45"/><circle cx="120" cy="120" r="91" stroke-opacity=".16"/>'+Array.from({length:12},(_,i)=>'<g transform="rotate('+30*i+' 120 120)"><path d="M120 5L124 17L120 26L116 17Z" fill="currentColor" opacity="'+(i%3?'.53':'1')+'"/><path d="M124 17L137 14L145 22L159 20L168 31" stroke-opacity=".5"/><circle cx="138" cy="14" r="1.6" fill="currentColor"/></g>').join('')+'</svg>'
let all=false,opened=new Set(),reverse=false,cur='resnick',other='edwin',topic=0,pair=false
const light=()=>root.classList.contains('light'),tint=k=>P[k][light()?'light':'accent']
const show=id=>opened.has(id)!==all
function gate(id,label,src,paragraphs){
 const open=show(id)
 const warning=t('含剧透','Spoilers')
 return '<button class="gate" data-lock="'+id+'" aria-expanded="'+open+'">'+icon(open?'unlock':'lock')+'<span>' +label+'<small>'+(open?src.split('｜').join('<br>'):warning)+'</small></span><i aria-hidden="true">'+(open?'−':'+')+'</i></button>'+(open&&paragraphs.length?'<div class="gated">'+paragraphs.map(v=>'<p>'+v+'</p>').join('')+'</div>':'')
}
// Keep the choices and full references inside their own spoiler gates.
const captions={
 resnick:{edwin:['相处多年的默契','Old friends'],ludwig:['队医的判断','Medical judgment'],russel:['农场的草坡','The hillside'],boris:['肩伤','A sore shoulder'],jayden:['毛发护理','Grooming']},
 edwin:{resnick:['室友的近况','Life with Resnick'],ludwig:['医务室','In the infirmary'],boris:['酒馆里的玩笑','A tavern joke'],jayden:['酒馆里的谈话','At the tavern']},
 ludwig:{resnick:['生日宴','At the party'],edwin:['薄荷油','Peppermint oil'],russel:['初次见面','First impressions'],boris:['药材供应','Medical supplies'],jayden:['回到哨所','Back at the outpost']},
 russel:{resnick:['弟弟的藏书','Resnick’s books'],edwin:['酒馆的常客','Tavern regulars'],boris:['弟弟的猜测','Resnick’s guess'],jayden:['弟弟的猜测','Resnick’s guess']},
 boris:{jayden:['巡夜的安排','Night patrol'],edwin:['替朋友看伤','Treating a friend'],resnick:['肩伤','A sore shoulder'],ludwig:['药材供应','Medical supplies'],russel:['酒馆里的谈话','At the tavern']},
 jayden:{boris:['夜巡','Night patrol'],edwin:['对 Edwin 的印象','Impressions of Edwin'],resnick:['给朋友的答复','A reply to a friend'],ludwig:['回到哨所','Back at the outpost'],russel:['酒馆里的谈话','At the tavern']}
}
function relation(k,j){
 const [tag,text,src,...more]=R[k][j]
 const id=k+'-'+j
 const supplement=(further[id]||[]).map(([title,source,...ps],i)=>gate(id+'-more'+i,title,source,ps)).join('')
 return '<div class="row"><div class="title"><a class="big" href="#'+j+'">'+P[j].name+'</a><span class="small">'+tag+'</span></div>'+ref(src)+'</div><p>'+text+'</p>'+(more.length?gate(k+'-'+j,more[2]||t(...captions[k][j]),more[1],more.slice(0,1)):'')+supplement
}
const relations=k=>Object.keys(R[k]).sort((a,b)=>Number(R[k][a][0].startsWith(t('间接关联','Indirect')))-Number(R[k][b][0].startsWith(t('间接关联','Indirect'))))
function contact(){
 const k=cur,j=other,via=R[k][j][0].startsWith(t('间接关联','Indirect'))
 return '<div class="acts">'+relations(k).map(s=>'<button data-to="'+s+'" aria-pressed="'+(s===j)+'">'+face(s)+P[s].name+'</button>').join('')+'</div><div class="box">'+relation(k,j)+'<div class="moves"><button class="link" id="reverse" aria-expanded="'+reverse+'">'+icon('swap')+(reverse?t('收起对读','Hide comparison'):via?t('对读 · ','Compare · ')+P[j].name:t('从 '+P[j].name+' 这边看',P[j].name+'’s perspective'))+'</button><a class="link" href="#'+j+'">'+P[j].name+t(' 的资料 ',' · Profile ')+icon('right')+'</a></div>'+(reverse?'<div class="reverse" style="--tint:'+tint(j)+'">'+relation(j,k)+'</div>':'')+'</div>'
}
const eyebrow='<div class="eyebrow"><strong>'+t('心魔在焉','Demons Within')+'</strong>Public 15.0</div>'
const heading=s=>'<h2 class="sect">'+s+'</h2>'
function profile(){
 const k=cur,d=P[k],reading={edwin:3,russel:0,ludwig:2,resnick:0,boris:8,jayden:8,garret:12,sam:13,gunther:14}[k],notesLabel=k==='gunther'?t('行事与身手','Skills'):t('日常与爱好','Interests'),items=[[t('种族','Species'),d.species],[['russel','gunther'].includes(k)?t('所属','Affiliation'):t('编制','Unit'),d.unit],[k==='russel'?t('身份','Role'):t('职务','Position'),d.role],d.detail||[k==='ludwig'?t('成长地','Grew up in'):t('家庭','Family'),d.family]]
 const notes=d.notes.map(([h,p,s,v,b],i)=>'<div class="unit"><div class="row"><h3>'+h+'</h3>'+ref(s)+'</div><p>'+p+'</p>'+(v?gate(k+'note'+i,t('相关经历','Background'),b,[v]):'')+'</div>').join('')
 return '<nav class="team" aria-label="'+t('人物','Characters')+'" >'+ids.map(x=>a(x,face(x)+P[x].name,k===x)).join('')+'</nav><div class="layout"><aside><div class="card"><div class="portrait">'+art+face(k)+'</div><dl>'+items.map(([t,v])=>'<div><dt>'+t+'</dt><dd>'+v+'</dd></div>').join('')+'</dl></div><nav class="shortcuts">'+[t('人物关系','Relationships'),notesLabel,t('个人经历','Background')].map((s,i)=>'<a href="#'+profileHash()+'-'+['links','notes','history'][i]+'">'+s+'</a>').join('')+'</nav></aside><article><div class="row">'+eyebrow+ref(d.src)+'</div><h1>'+d.name+'</h1>'+d.intro.map(p=>'<p>'+p+'</p>').join('')+'<section id="'+k+'-links">'+heading(t('人物关系','Relationships'))+'<div id="links">'+contact()+'</div></section><section id="'+k+'-notes">'+heading(notesLabel)+notes+'</section><section id="'+k+'-history">'+heading(t('个人经历','Background'))+d.extra.map(([h,b,...ps],i)=>gate(k+'extra'+i,h,b,ps)).join('')+'</section><a class="link" href="#compare-'+reading+'">'+icon('pair')+t(' 人物对读 · ',' Compare · ')+topics[reading][0]+icon('right')+'</a></article></div>'
}
const perspective=en?{
 7:{edwin:'Day off with Edwin · Camping',ludwig:'Day off with Ludwig · Birthday party',russel:'Both branches · Campfire'},
 11:{boris:'If Boris joins',jayden:'If Jayden joins'},
 17:{boris:'Boris treats the shoulder',jayden:'Conversation with Jayden at the window',edwin:'Both visitors'},
 18:{resnick:'Day off with Edwin · Recollection',jayden:'Day off with Edwin · First aid',ludwig:'Day off with Ludwig · Infirmary',boris:'If Boris did not treat the shoulder · Tavern gossip'}
}:{
 7:{edwin:'休假选 Edwin · 露营夜里',ludwig:'休假选 Ludwig · 生日宴',russel:'两条路线 · 营火旁'},
 11:{boris:'Boris 加入时',jayden:'Jayden 加入时'},
 17:{boris:'先由 Boris 治肩',jayden:'先在窗边与 Jayden 交谈',edwin:'两条访客分支'},
 18:{resnick:'休假选 Edwin · 本人回忆',jayden:'休假选 Edwin · 街边急救',ludwig:'休假选 Ludwig · 医务室检查',boris:'未替 Resnick 治肩 · 酒馆传闻'}
}
function compare(){
 const [,h,ks,src,lock,...texts]=topics[topic],key='c'+topic,visible=!lock||show(key)
 const controls=topics.map(([s,,,,l],i)=>'<button data-topic="'+i+'" aria-pressed="'+(i===topic)+'">'+(variants[i]?icon(variants[i].every((_,v)=>show('c'+i+'-'+v))?'unlock':'lock'):l?icon(show('c'+i)?'unlock':'lock'):'')+s+'</button>').join('')
 const top='<div class="compare">'+eyebrow+'<h1>'+t('人物对读','Side by Side')+'</h1><div class="topics">'+controls+'</div>'
 const cards=(ks,texts)=>'<div class="columns">'+ks.split(' ').map((k,i)=>'<article class="column" style="--tint:'+tint(k)+'"><a class="person" href="#'+k+'">'+face(k)+P[k].name+icon('right')+'</a>'+(perspective[topic]?.[k]?'<div class="branch">'+perspective[topic][k]+'</div>':'')+'<p>'+texts[i]+'</p></article>').join('')+'</div>'
 if(variants[topic])return top+'<h2>'+h+'</h2>'+variants[topic].map(([title,src,ids,...ps],i)=>{
  const id=key+'-'+i
  return gate(id,title,src,[])+(show(id)?cards(ids,ps):'')
 }).join('')+'</div>'
 return top+(lock?gate(key,h,src,[]):'<div class="row"><h2>'+h+'</h2>'+ref(src)+'</div>')+(visible?cards(ks,texts):'')+'</div>'
}
function progress(){
 const f=root.scrollHeight-innerHeight
 $('#progress').hidden=!$('#showProgress').checked||f<innerHeight*.45
 $('#progress').setAttribute('aria-valuenow',Math.round(100*Math.min(1,Math.max(0,scrollY/Math.max(1,f)))))
 $('#progress').style.transform='scaleX('+(f>4?Math.max(0,Math.min(scrollY/f,1)):0)+')'
}

function quick(){
 const down=scrollY>145
 document.body.classList.toggle('down',down)
 const label=pair?t('人物对读','Compare'):P[cur].name
 if($('#picker').textContent!==label)$('#picker').innerHTML=label+icon('down')
}
const pageTitle=document.title
function syncLocation(){
 document.title=!location.hash?pageTitle:
  (pair?t('人物对读','Side by Side'):P[cur].name)+t(' · 心魔在焉人物志',' · Demons Within Character Profiles')
 const lang=$('#language')
 lang.hash=!pair&&selected&&location.hash==='#'+cur?profileHash():location.hash
 lang.search=!pair&&reverse?'?with='+other+'&both=1':''
}
// The fragment records the selected pair, never the spoiler switches.
const profileHash=()=>cur+(selected?'-'+other:'')
let selected=false
const keepUnit=s=>s.replace(/57-([HJ])/g,'57&#8209;$1')
function replaceContent(container,html,focus,preserve){
 const references=preserve?[...container.querySelectorAll('.source')].map(el=>el.open):[]
 const top=focus && $(focus)?.getBoundingClientRect().top
 container.innerHTML=keepUnit(html)
 if(references.length)container.querySelectorAll('.source').forEach((el,i)=>{if(references[i])el.open=true})
 if(focus){
  const target=$(focus)
  target?.focus({preventScroll:true})
  if(target && top!=null)scrollBy(0,target.getBoundingClientRect().top-top)
 }
}
function render(focus,preserve=true){
 root.style.setProperty('--tint',pair?'var(--gold)':tint(cur))
 syncPrivacy()
 syncLocation()
 $('#privacy').setAttribute('aria-checked',all)
 $('.tabs').innerHTML=a(profileHash(),icon('book')+t('人物资料','Profiles'),!pair)+a('compare-'+topic,icon('pair')+t('人物对读','Side by Side'),pair)
 replaceContent(main,pair?compare():profile(),focus,preserve)
 progress();quick()
}
let last=''
function revealTopic(){
 const target=$('.topics').nextElementSibling
 if(!narrow.matches){
  $('[data-topic][aria-pressed=true]').focus({preventScroll:true})
  return
 }
 if(!target.matches('button'))target.tabIndex=-1
 target.focus({preventScroll:true})
 target.scrollIntoView({block:'start'})
}
function route(){
 const [id,part,sub]=location.hash.slice(1).split('-')
 pair=id==='compare'
 let section=part
 const previous=profileHash()
 if(pair)topic=Number.isInteger(+part)&&topics[+part]?+part:0
 else{
  const who=ids.includes(id)?id:'resnick'
  const peers=relations(who)
  const q=new URLSearchParams(location.search)
  const peer=peers.includes(part)?part:null
  if(who!==cur){cur=who;other=peers[0];selected=false;reverse=false}
  if(peer){
   section=sub||'links'
   if(other!==peer)reverse=false
   other=peer;selected=true
  }
  if(!last&&q.has('with')){
   if(!peer&&peers.includes(q.get('with'))){
    other=q.get('with');selected=true
    if(!section)section='links'
   }
   reverse=q.get('both')==='1'&&other===q.get('with')
   q.delete('with');q.delete('both')
   const query=q.toString()
   const suffix=['notes','history'].includes(section)||(!selected&&section==='links')?'-'+section:''
   history.replaceState(history.state,'',location.pathname+(query?'?'+query:'')+'#'+profileHash()+suffix)
  }
 }
 const next=pair?'compare':cur
 if(last!==next||pair||previous!==profileHash())render(null,false)
 else syncLocation()
 if(pair&&last===next)revealTopic()
 else if(!pair&&['notes','links','history'].includes(section))document.getElementById(cur+'-'+section).scrollIntoView()
 else scrollTo(0,0)
 last=next
}
main.onclick=e=>{
 const b=e.target.closest('button')
 if(!b)return
 if(b.dataset.lock){
  const key=b.dataset.lock
  opened.has(key)?opened.delete(key):opened.add(key)
  render('[data-lock="'+key+'"]')
 }else if(b.dataset.topic!=null){
  if(+b.dataset.topic===topic)revealTopic()
  else location.hash='compare-'+b.dataset.topic
 }else if(b.dataset.to||b.id==='reverse'){
  if(b.id==='reverse')reverse=!reverse
  else {other=b.dataset.to;reverse=false}
  selected=true
  history.replaceState(history.state,'','#'+profileHash())
  $('.tabs a').hash=profileHash()
  for(const link of document.querySelectorAll('.shortcuts a'))link.hash=profileHash()+'-'+link.hash.split('-').pop()
  syncLocation()
  replaceContent($('#links'),contact(),b.id?'#reverse':'[data-to="'+other+'"]',b.id==='reverse')
  progress();quick()
 }
}

window.addEventListener('hashchange',route)
window.addEventListener('scroll',()=>{progress();quick()},{passive:true})
window.addEventListener('resize',progress)
new ResizeObserver(progress).observe(document.body)
const displayKey='carambi.display.v1.dw', themeKey='quarto-color-scheme'
const spoilerKey='dw.profiles.spoilers.v1', tabKey='dw.profiles.tab.v1'
const fallback=new Map()
function read(key){
 if(fallback.has(key))return fallback.get(key)
 try{return localStorage.getItem(key)}catch{return null}
}
function store(key,value){
 try{
  if(value===null)localStorage.removeItem(key)
  else localStorage.setItem(key,value)
  fallback.delete(key)
 }catch{
  fallback.set(key,value)
  $('#status').textContent=t('设置仅在本页生效','Settings apply to this page only')
  setTimeout(()=>$('#status').textContent='',2500)
 }
}
function display(){
 try{
  const d=JSON.parse(read(displayKey))
  if(d && typeof d==='object' && !Array.isArray(d))return d
 }catch{}
 return {}
}
function saveSetting(key,value){
 if(key==='theme')store(themeKey,value==='auto'?null:value)
 else store(displayKey,JSON.stringify({...display(),[key]:value}))
}
function restorePrivacy(){
 all=read(spoilerKey)==='on'
 opened.clear()
 try{
  const state=JSON.parse(sessionStorage.getItem(tabKey))
  if(state && Array.isArray(state.opened) && state.persist===read(spoilerKey)){
   all=state.all===true
   opened=new Set(state.opened.filter(v=>typeof v==='string'))
  }
 }catch{}
}
function syncPrivacy(){
 try{
  if(!opened.size&&!all)sessionStorage.removeItem(tabKey)
  else sessionStorage.setItem(tabKey,JSON.stringify({all,opened:[...opened],persist:read(spoilerKey)}))
 }catch{}
}
const system=matchMedia('(prefers-color-scheme: dark)'),narrow=matchMedia('(max-width:740px)')
function placeTabs(){
 const tabs=$('.tabs')
 if(narrow.matches)$('#body').prepend(tabs)
 else $('.tools').before(tabs)
}
function appearance(){
 const pref={...display(),theme:read(themeKey)}
 const light=pref.theme==='default'||(pref.theme!=='alternate'&&!system.matches)
 root.classList.toggle('light',light)
 for(const field of document.querySelectorAll('[data-setting]')){
  const key=field.dataset.setting
  const value=pref[key]||(key==='theme'?'auto':'default')
  for(const b of field.querySelectorAll('button'))b.setAttribute('aria-pressed',b.value===value)
  if(key!=='theme'){
   if(value==='default')delete root.dataset[key]
   else root.dataset[key]=value
  }
 }
 $('#showProgress').checked=pref.progress!==false
 progress()
}
$('#settings').onclick=()=>{
 $('#sample').textContent=P[cur].intro[0].split(en?/(?<=\.) /:/(?<=。)/)[0]
 $('#options').showModal()
}
$('#options').onclick=e=>{
 const field=e.target.closest('fieldset')
 if(!field||!e.target.matches('button'))return
 saveSetting(field.dataset.setting,e.target.value)
 appearance();render()
}
$('#showProgress').onchange=e=>{saveSetting('progress',e.target.checked);progress()}
narrow.addEventListener('change',placeTabs)
system.addEventListener('change',()=>{appearance();render()})
for(const d of document.querySelectorAll('dialog')){
 d.addEventListener('click',e=>{
  if(e.target.closest('.dismiss'))d.close()
  if(e.target!==d)return
  const r=d.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()
 })
}
$('#picker').onclick=()=>{
 const mode=$('.tabs a:not(.on)')
 $('#entries').innerHTML='<nav aria-label="'+t('切换人物','Choose a character')+'" >'+ids.map(k=>a(k,face(k)+P[k].name,!pair&&k===cur)).join('')+'</nav>'+
 '<div class="outline">'+($('.shortcuts')?.innerHTML||'')+'</div>'+
 '<a class="jump" href="'+mode.hash+'">'+mode.textContent+' →</a>'
 $('#directory').showModal()
}
$('#entries').onclick=e=>{
 const target=e.target.closest('[data-to],a')
 if(!target)return
 $('#directory').close()
 if(target.hash===location.hash){e.preventDefault();if(target.closest('.outline'))route();else window.scrollTo(0,0)}
}
function clear(){
 all=false;opened.clear();reverse=false
 if(read(spoilerKey)==='on')store(spoilerKey,'off')
 render()
}
function enableSpoilers(){
 all=true;opened.clear()
 store(spoilerKey,'on')
 render()
}
$('#reset').onclick=clear
$('#privacy').onclick=()=>{
 if(all)clear()
 else if(read(spoilerKey)==='off')enableSpoilers()
 else{
  $('#notice').returnValue=''
  $('#notice').showModal()
 }
}
$('#notice').onclose=()=>{
 if($('#notice').returnValue==='confirm')enableSpoilers()
}
$('#privacy').disabled=false
window.addEventListener('storage',e=>{
 if(e.key===spoilerKey||e.key===null){all=read(spoilerKey)==='on';opened.clear();render()}
 if(e.key===displayKey||e.key===themeKey||e.key===null){appearance();render()}
})
window.addEventListener('pageshow',e=>{
 if(e.persisted){restorePrivacy();appearance();render()}
})
restorePrivacy()
placeTabs();appearance();route()
// The reader now handles fragments. Native targets would reopen the index on navigation.
const castIndex=$('#cast-index')
for(const entry of castIndex.querySelectorAll('section[id]'))entry.removeAttribute('id')
castIndex.open=false
castIndex.addEventListener('click',e=>{
 const link=e.target.closest('a')
 if(link && link.hash===location.hash){e.preventDefault();scrollTo(0,0)}
})

})()
