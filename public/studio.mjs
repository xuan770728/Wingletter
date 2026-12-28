import {reading,matchesReading} from './meanings.mjs'
import {loupe} from './loupe.mjs'
import {photograph} from './photograph.mjs'
import {night,nocturneHTML} from './nocturne.mjs?v=86'
import {specimen} from './specimen.mjs'
import {exhibit,galleryHTML} from './exhibition.mjs?v=86'
import {captions} from './model.mjs'
import {deskPreview} from './desk-preview.mjs'
import {openBench} from './bench.mjs'
import {bindTurntable} from './turntable.mjs'
import {isBotanical,botanyStyle,botanySize,botanyPalette,paveSize,paveStyle,paveTone,speciesInfo,stickerInfo,normalize,selectFrame,species,paper,frames,damage,materials,ink,stickers} from './model.mjs'
import {facetLamp} from './facets.mjs'
import {releaseArtwork,trimSheets,prepareSpecimen,plantCount,wingKey,gemCount,facetField,iridescence,isReady,preparePiece,preload,render,thumbnail,tone} from './paint.mjs'
import {studies,jewelStudy,prismStudy,examples} from './letters.mjs'
import {freshPiece,savedDraft} from './starting.mjs'
import {openViewer,viewerHash,giftCode,readDelivery} from './giving.mjs?v=88'
import {readWorks,receiveGift,createWork,originOf,shelves,backupWorks,restoreWorks,combineWorks} from './my-works.mjs'
const root=document.querySelector('#wing')
const $=(sel,scope=document)=>scope.querySelector(sel)
const $$=(sel,scope=document)=>[...scope.querySelectorAll(sel)]
const html=(s='')=>String(s).replace(/[<>&"']/g,x=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[x]))
const cut=(v,a,b)=>Math.min(b,Math.max(a,v))
const clone=p=>JSON.parse(JSON.stringify(p))
const store=(key,fallback)=>{try{return JSON.parse(localStorage.getItem('wl.'+key))??fallback}catch{return fallback}}
function save(key,data){
 try{localStorage.setItem('wl.'+key,JSON.stringify(data));return true}
 catch{toast('本机储存空间不足，请先导出配方备份。');return false}
}
const icons={
 flip:'M12 3v3m0 3v6m0 3v3M5 7C.2 10 .2 14 5 17M3 13l2 4-4 .3M19 17c4.8-3 4.8-7 0-10m2 4-2-4 4-.3',
 search:'M19 19l-4-4M17 10.5A6.5 6.5 0 1 1 4 10.5a6.5 6.5 0 0 1 13 0',
 next:'M9 5l7 7-7 7',prev:'M15 5l-7 7 7 7',spark:'M11 3q0 8 8 9-8 0-8 9-1-9-9-9 8-1 9-9zM19 1v6m-3-3h6',
 pen:'M3 21l5-1 12-12a3.6 3.6 0 0 0-5-5L3 15z M13 5l6 6 M3 15l5 5',
 mail:'M3 5h18v14H3z M3 6l9 7 9-7 M3 19l7-7m4 0 7 7',
 close:'M5 5l14 14M19 5L5 19',undo:'M9 5 3 11l6 6M4 11h10q7 0 7 8',
 flip:'M9 3h8v18H9z M6 9C0 10 0 14 8 15m11-6c6 2 5 5 0 6M5 12l3 3-3 2',
 save:'M4 3h16v18l-8-5-8 5z',download:'M12 3v12m-4-4 4 4 4-4 M4 16v5h16v-5',
 sun:'M8 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0M12 2v2m7 1-2 2m3 5h2m-3 7-2-2m-5 5v-2m-7-1 2-2m-5-5h2m1-7 2 2',
 copy:'M7 7h13v14H7z M4 16H3V3h12v1',share:'M8 9H4v12h16V9h-4M12 15V2m-4 4 4-4 4 4',
 art:'M3 4h18v16H3z M6 16l4-5 4 4 2-2 2 3z M14 8a1 1 0 1 0 2 0 1 1 0 1 0-2 0',
 book:'M4 3h16v18H4z M8 3v18 M11 8h6',
 plus:'M12 4v16M4 12h16',shuffle:'M3 6h3c5 0 7 12 12 12h3m-3-3 3 3-3 3M3 18h3q2 0 4-3m4-6q2-3 4-3h3m-3-3 3 3-3 3',
 loupe:'M17 17l5 5 M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0 M6 10h8 M10 6v8',
 trash:'M3 6h18M6 6l1 15h10l1-15M9 6V3h6v3m-5 4v7m4-7v7'
}
const icon=k=>icons[k]?'<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>':''
const btn=(id,label,style='',ic='')=>'<button type="button" class="button '+style+'" data-action="'+id+'">'+icon(ic)+label+'</button>'
const eyebrow=t=>'<span class="eyebrow">'+t+'</span>'
const thumb=(what,key)=>'<canvas aria-hidden="true" width="144" height="144" data-thumb="'+what+':'+key+'"></canvas>'
const line=s=>'<p class="hint">'+s+'</p>'
// Access localStorage lazily so private browsing restrictions cannot stop the viewer.
const local={getItem:key=>localStorage.getItem(key),setItem:(key,value)=>localStorage.setItem(key,value)}
const storage=()=>readWorks(local)
function setFragment(hash=''){
 if(location.hash!==hash)history.replaceState(history.state,'',location.pathname+location.search+hash)
}
let piece=null,view='home',section=0,selected=-1,flipped=false,current=null,hist=[],timer,activePiece=null,list=[],stopGallery=null
let editId=null
const draft=()=>savedDraft(store('draft',null))
const busy=()=>'<div class="empty">正在打开标本匣…</div>'
const area=(id,placeholder,limit,val='',rows=3)=>'<textarea rows="'+rows+'" maxlength="'+limit+'" id="'+id+'" placeholder="'+html(placeholder)+'">'+html(val)+'</textarea>'
const input=(id,placeholder,limit,val='')=>'<input id="'+id+'" placeholder="'+html(placeholder)+'" maxlength="'+limit+'" value="'+html(val)+'">'
function toast(text){
 const t=$('#toast');t.textContent=text;t.classList.add('shown');clearTimeout(timer)
 timer=setTimeout(()=>t.classList.remove('shown'),3100)
}
function popup(title,inner){
 const d=$('#dialog')
 d.innerHTML='<header><h2>'+title+'</h2><button type="button" class="x" aria-label="关闭" data-action="close">'+icon('close')+'</button></header>'+inner
 if(!d.open)d.showModal()
}
function close(){if($('#dialog').open)$('#dialog').close()}
function feedback(msg){const out=$('#dialog[open] .feedback');if(out)out.textContent=msg;else toast(msg)}
async function copy(value,success='已复制'){
 try{await navigator.clipboard.writeText(value);feedback(success)}
 catch{
  popup('长按复制',area('manual','',180000,value,7)+line('浏览器限制了自动复制，长按上方文字即可选择。'))
  $('#manual').select()
 }
}
function download(blob,name){
 const url=URL.createObjectURL(blob),a=document.createElement('a')
 a.href=url;a.download=name;document.body.append(a);a.click();a.remove()
 setTimeout(()=>URL.revokeObjectURL(url),120000)
}
let idle=0,turn=null,revision=0
const mark='<svg viewBox="0 0 52 42" width="43" height="38" fill="none" stroke="currentColor" stroke-width="1.05"><defs><g id="lobe"><path d="M25.8 19C18 8 3 2 1.8 4.5S4 24 15.8 23C6 25 8 37 14 37s10-5 12-17ZM26 21Q15 17 1.8 4.5M26 21Q13 18 11 31M26 21Q18 24 14 37M26 21Q25 9 20 4M9 9Q8 17 17 18"/></g></defs><use href="#lobe"/><use href="#lobe" transform="translate(52 0) scale(-1 1)"/><path stroke-width="1.6" d="M26 15v15"/></svg>'
function mount(){
 root.innerHTML='<header class="mast"><div class="bar"><button class="mark" data-action="home" aria-label="蝶笺制作台">'+mark+'<span>蝶笺</span><i>Wingletter</i></button><nav>'+btn('home','制作台')+btn('gallery','展厅')+btn('vault','我的作品')+'</nav></div></header><div id="content"></div><footer><a href="/gift">邀请小机</a><button data-action="about">关于蝶笺</button>'+btn('file','导入作品','quiet','mail')+'<a href="/LICENSE.txt">开源许可</a></footer><dialog id="dialog" aria-label="蝶笺操作"></dialog><div id="toast" role="status"></div>'
 $('#dialog').onclick=e=>{if(e.target===$('#dialog')){const r=e.target.getBoundingClientRect();if(e.clientX<r.x||e.clientX>r.right||e.clientY<r.y||e.clientY>r.bottom)close()}}
}
function retire(area){
 for(const c of $$('canvas',area)){
  if(c.relight)c.relight=null
  c.width=c.height=1
 }
}
function navigate(name,content){
 cardsObserver?.disconnect();cardsObserver=null
 $('.loupe[open]')?.close();stopGallery?.();stopGallery=null
 finishAdjustment(false);clearPreview()
 retire($('#content'))
 if(['night','gallery'].includes(name)||['night','gallery'].includes(view))releaseArtwork()
 close();view=name;selected=-1;flipped=false;activePiece=null;turn=null;revision++;backJob++
 $$('nav button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.action===(name==='editor'?'home':name))))
 root.dataset.view=name
 $('#content').innerHTML=content;window.scrollTo(0,0);decorate($('#content'))
}
function decorate(target){
 for(const cnv of $$('[data-thumb]',target)){
  const [group,key]=cnv.dataset.thumb.split(':')
  thumbnail(cnv,group,key).catch(()=>{if(cnv.isConnected)cnv.parentElement.classList.add('failed')})
 }
}
function plate(edge=1350,back=edge){
 return '<div class="mount"><div class="object" data-frame="'+selectFrame(piece)+'" tabindex="0" role="group" aria-label="双面蝴蝶标本，任意方向拖动旋转，横竖轻甩翻面"><div class="rotor"><div class="face"><canvas class="obverse" width="'+edge+'" height="'+edge+'" aria-label="蝴蝶标本正面"></canvas><div class="float-window"><canvas aria-hidden="true" class="relief" width="'+edge+'" height="'+edge+'"></canvas><canvas aria-hidden="true" class="prism" width="540" height="540"></canvas><canvas aria-hidden="true" class="violet" width="540" height="540"></canvas><canvas aria-hidden="true" class="petals" width="1" height="1"></canvas><canvas aria-hidden="true" class="glints" width="1" height="1" hidden></canvas></div><div class="glint"></div></div><i class="spine l"></i><i class="spine r"></i><div class="face back"><canvas aria-hidden="true" class="reverse" width="'+back+'" height="'+back+'" aria-label="标本背面"></canvas></div></div></div></div>'
}
function tools(){
 return '<div class="view-tools"><span class="inscribe" aria-live="polite">拖动旋转</span><button class="flip-view" type="button" data-action="flip">'+icon('flip')+'<span>翻面</span></button><button class="square-up" data-action="straighten" type="button">回正</button><button type="button" data-action="macro" class="macro">'+icon('loupe')+'近看</button></div>'
}
// The frame is deliberately unoccupied. Don't render a default butterfly,
// read the user's private back into the DOM, or preselect an atlas tile.
function home(workbench=false,poetry=false){
 finishAdjustment(false)
 piece=null;section=0;selected=-1;editId=null;hist=[];current=null
 Object.assign(drawers.wing,{group:poetry?'全部':'微距',term:'',page:0,offset:0,poetry})
 const resume=draft()?btn('resume','继续草稿','primary','pen'):''
 const title=workbench?'选一只蝶来补翅':poetry?'按心意选蝶':'选择你的蝴蝶'
 const hint=workbench?'选好后进入手工补翅台':'选好一只蝶，它就会出现在这里'
 navigate('editor','<section class="editor choosing" data-bench="'+workbench+'">'+
   '<div class="desk"><div class="scene"><div class="vacant" role="img" aria-label="尚未选蝶的空画框"></div>'+
   '<p class="first-hint">'+hint+'</p></div><div class="deskmeta">'+
   btn('file','打开回信','quiet','mail')+'<a class="button quiet" href="/gift">邀请小机 ↗</a>'+resume+'</div></div>'+
   '<section class="panel"><div id="options"><div class="row plate-caption"><h2>'+title+'</h2>'+
   '<a class="edition-link" href="#filigree">银丝花翼 ↗</a></div>'+shelf('wing')+'</div></section></section>')
 connectDrawer()
}
async function begin(id,replace=false){
 const start=$('.editor.choosing')
 if(!start)return
 const bench=start.dataset.bench==='true'
 if(id&&draft()&&!replace){
  popup('上次的草稿还在',line('选用新蝶会替换这台设备上未完成的草稿。可以先继续草稿并保存作品。')+
    '<div class="pair">'+btn('resume','继续草稿','primary')+btn('begin:'+id,'用新蝶替换')+'</div>')
  return
 }
 const entry=id?{piece:freshPiece(id),editId:null}:draft()
 if(!entry)return home(bench)
 edit(entry.piece,entry.editId,bench?1:0)
 if(id)save('draft',{piece,editId:null,v2:true})
 if(bench)await place()
}
// Coalesce pointer/range events. During a continuous edit the only per-frame
// work is moving the active sprite. High-resolution masks are rebuilt on
// commit. Keep a reference to the actual draft for pagehide and navigation.
let preview=null,pending=null,editTimer=0
function clearPreview(){
 cancelAnimationFrame(idle);idle=0
 preview?.dispose()
 preview=null
}
function movePreview(index){
 if(idle)return
 const p=piece
 idle=requestAnimationFrame(()=>{
   idle=0
   if(view!=='editor'||piece!==p||(!preview&&!isReady(p)))return
   const face=$('.obverse');if(!face)return
   if(!preview){
     revision++;backJob++
     face.parentElement.classList.remove('loading')
     face.parentElement.classList.add('repositioning')
     face.deskKey=null
     preview=deskPreview(p,index,window.innerWidth>760?900:720)
   }
   preview.draw(face)
 })
}
function finishAdjustment(redraw=true){
 if(!pending)return
 const {draft,id}=pending
 clearTimeout(editTimer);pending=null
 save('draft',{piece:draft,editId:id,v2:true})
 if(redraw&&view==='editor'&&piece===draft)draw()
}
function adjust(range){
 if(!pending){
   pending={draft:piece,id:editId}
   const u=$('[data-action="undo"]');if(u)u.disabled=!hist.length
 }
 if(range)movePreview(range==='scale'?-1:selected)
 else{
   clearTimeout(editTimer)
   editTimer=setTimeout(()=>finishAdjustment(),130)
 }
}
window.addEventListener('pagehide',()=>finishAdjustment())
document.addEventListener('visibilitychange',()=>{if(document.hidden)finishAdjustment()})
function draw(){
 clearPreview()
 const face=$('.obverse')
 if(!face)return
 const p=piece,rev=++revision
 function ready(){
  if(rev!==revision||!face.isConnected)return
  face.parentElement.classList.remove('loading')
  const index=view==='editor'&&section===2?selected:-1
  const sig=JSON.stringify([wingKey(p),p.scale,p.items])
  $('.object').dataset.frame=selectFrame(p)
  const frontKey=[sig,selectFrame(p),p.paper,p.title,p.caption,index].join('\0')
  if(face.deskKey!==frontKey){
    render(face,p,false,index,$('.relief'),$('.petals'))
    face.deskKey=frontKey
  }
  const foil=$('.prism')
  face.parentElement.classList.remove('repositioning')
  if(foil.plateSignature!==sig){
    iridescence(foil,p,$('.violet'))
    const gems=$('.glints')
    const cuts=facetField(p)
    gems.hidden=!cuts.length
    const side=cuts.length?900:1
    if(gems.width!==side)gems.width=gems.height=side
    gems.getContext('2d').clearRect(0,0,gems.width,gems.height)
    gems.relight=cuts.length?facetLamp(gems,cuts):null
    gems.parentNode.classList.toggle('live-cut',!!cuts.length)
    gems.relight?.(gems.light||0,gems.rise||0)
    foil.plateSignature=sig
  }
  activePiece=p
  const count=$('#set-count');if(count)count.textContent=isBotanical(p.repair)?countPlants():countStones()
  if(flipped)drawBack()
  else prewarm()
 }
 if(isReady(p))ready()
 else{
  face.parentElement.classList.add('loading')
  preparePiece(p).then(ready).catch(()=>{if(rev===revision){face.parentElement.classList.remove('loading');toast('图像未能载入，请重新选择。')}})
 }
}

let lastInkText="",fontVersion=0,backJob=0
function prewarm(){
 const job=++backJob
 const prepare=()=>{if(job===backJob&&activePiece===piece)drawBack()}
 if(window.requestIdleCallback)window.requestIdleCallback(prepare,{timeout:180})
 else requestAnimationFrame(()=>requestAnimationFrame(prepare))
}
function drawBack(){
 const back=$('.reverse');if(!back)return
 const id=JSON.stringify([fontVersion,selectFrame(piece),!!piece.privateBack,piece.title,piece.note,piece.signature,piece.ink,piece.strokes])
 if(back.plateKey===id)return
 const glyphs=piece.privateBack?'':(piece.note||'')+(piece.signature||'')
 if(glyphs&&lastInkText!==glyphs&&document.fonts?.load){
  lastInkText=glyphs
  document.fonts.load('36px "Ma Shan Zheng"',glyphs).catch(()=>{})
 }
 render(back,piece,true);back.plateKey=id
 back.setAttribute('aria-label',piece.privateBack?'背面私藏':(piece.note||'空白信纸')+' '+(piece.signature||''))
}
function bindPlate(){
 const box=$('.object')
 let picked=null
 turn=bindTurntable(box,{
  ready:()=>{finishAdjustment();if(!flipped)drawBack()},
  face:b=>{
    flipped=b
    $('.inscribe').textContent=b?(piece.privateBack?'背面私藏':view==='editor'&&section!==4?'点「写信」落笔':'背面信笺'):'拖动旋转'
    $('.flip-view span').textContent=b?'翻回':'翻面'
    box.classList.toggle('arranging',!b&&section===2)
    $('.obverse').setAttribute('aria-hidden',String(b))
    $('.reverse').setAttribute('aria-hidden',String(!b))
  },
  grab:(x,y,sx=0,sy=0)=>{
    if(view!=='editor'||section!==2)return null
    const i=piece.items.findLastIndex(a=>Math.max(Math.abs(a.x+(a.under?0:sx)-x),Math.abs(a.y+(a.under?0:sy)-y))<=Math.max(.046,a.size*.45))
    if(i<0)return null
    finishAdjustment()
    picked={i,origin:clone(piece.items[i]),draft:piece,previous:selected,moved:false}
    selected=i
    return picked
  },
  move:(d,dx,dy)=>{
    if(d!==picked||d.draft!==piece||!box.isConnected||selected!==d.i)return
    const a=piece.items[d.i];if(!a)return
    if(!d.moved){snapshot();d.moved=true}
    a.x=cut(d.origin.x+dx,.08,.92);a.y=cut(d.origin.y+dy,.08,.92)
    adjust('drag')
  },
  release:cancelled=>{
    const d=picked;picked=null
    if(!d||!box.isConnected||d.draft!==piece||selected!==d.i)return
    if(d.moved&&cancelled){piece.items[d.i]=d.origin;hist.pop();selected=d.previous}
    if(d.moved)finishAdjustment()
    else if(d.previous!==selected)draw()
    if(d.previous!==selected)options()
    else if(d.moved){
      for(const coord of ['x','y']){
        const input=$('[data-range="'+coord+'"]')
        if(input)input.value=piece.items[selected][coord]
      }
    }
  }
 })
}

async function receive(text){
 const rev=revision
 try{
  const p=await readDelivery(text,openViewer)
  if(rev===revision){setFragment();show(receiveGift(local,p))}
 }
 catch(e){if($('#invalid'))$('#invalid').textContent=e.message;else toast(e.message)}
}
async function importGiftFile(file){
 const rev=revision
 if(/\.zip$/i.test(file.name)){
  const {readGiftArchive}=await import('./gift-archive.mjs')
  const works=await readGiftArchive(file)
  if(rev!==revision)return
  if(works.length===1){setFragment();return show(receiveGift(local,works[0].piece))}
  const group=combineWorks(storage(),works)
  if(group.added&&!save('vault',group.rows))return
  vault();toast('读到 '+works.length+' 件作品，新收入 '+group.added+' 件。')
  return
 }
 if(file.size>131072)throw Error('配方不能超过 128 KB。')
 const text=await file.text()
 if(revision===rev)await receive(text)
}
function readFile(){
 const f=document.createElement('input');f.type='file';f.accept='.json,.txt,.zip,application/json,text/plain,application/zip'
 f.onchange=async()=>{
  const file=f.files[0];if(!file)return
  try{await importGiftFile(file)}catch(e){
   const err=$('#invalid')
   if(err)err.textContent=e.message
   else toast(e.message)
  }
 }
 f.click()
}
const tabs=['选蝶','补翅','拼贴','装裱','写信']
function snapshot(){if(hist.length>35)hist.shift();hist.push(clone(piece))}
function changed(){finishAdjustment(false);save('draft',{piece,editId,v2:true});const u=$('[data-action="undo"]');if(u)u.disabled=!hist.length;draw()}
const drawers={
 wing:{group:'微距',term:'',page:0,offset:0},
 sticker:{group:'全部',term:'',page:0,offset:0}
}
const upFirst=(arr,front)=>[...new Set([...front,...arr])]
const wingKeys=upFirst(Object.keys(species),['m_frost','m_blush','m_azure','m_mint','m_0_0','m_1_0','m_4_2','m_5_2','m_3_1','m_2_0','m_6_0','m_4_0','m_9_3','m_6_2','m_10_0','m_8_1',...Object.keys(species).filter(k=>k.startsWith('m_'))])
const trinkets=upFirst(Object.keys(stickers),['p_fleures_4','p_fleures_5','p_fleures_1','wire_leaf','o_sapphire','diamond','p_florets_6','p_foliage_12','p_florets_10','o_olive','teaRose','p_florets_2','o_poppy','p_foliage_6','p_florets_9','p_relic_4','o_sapphire','p_garden_5','p_tide_10','p_relic_12'])
const groupOf=k=>speciesInfo[k]?(speciesInfo[k][3]?speciesInfo[k][2]:k.startsWith('p_')?'艺术蝶':k.startsWith('m_')?'微距':'初藏'):stickerInfo[k][1]
function reveal(k){
 const state=drawers.wing
 state.term='';state.group=groupOf(k);state.page=Math.floor(wingKeys.filter(i=>groupOf(i)===state.group).indexOf(k)/12);state.offset=0
}
function shelf(group){
 const wing=group==='wing',d=drawers[group],dict=wing?speciesInfo:stickerInfo
 const types=upFirst(Object.keys(dict).map(groupOf),wing?['微距','全部','艺术蝶']:['全部','银丝花翼','花冠','单叶','花卉','金工','枝叶','宝石'])
 return '<div class="findrow"><div class="finder">'+icon('search')+'<input id="lookup" maxlength="48" type="search" autocomplete="off" placeholder="'+(wing?'搜蝶语、名称、颜色、地区或学名':'搜寓意、名称或材质')+'" aria-label="搜索全部藏品" value="'+html(d.term)+'"></div>'+btn('random',wing?(piece?'换一只':'随机选蝶'):'随机加一件','quiet','shuffle')+'</div><div class="filters">'+types.map(k=>btn('filter:'+k,k,'quiet'+(k===d.group?' active':''))).join('')+'</div><div id="drawer" aria-live="polite"></div>'
}
function drawerMatches(group){
 const wing=group==='wing',d=drawers[group],dict=wing?speciesInfo:stickerInfo
 const terms=d.term.normalize('NFKC').trim().toLowerCase().split(/\s+/)
 return (wing?wingKeys:trinkets).filter(k=>(d.group==='全部'||groupOf(k)===d.group)&&
   (!d.term||matchesReading(wing?'species':'stickers',k,dict[k],terms)))
}
function voiceLine(kind,id){
 const text=reading(kind,id)
 return text?'<p class="voice-line">'+html(text)+'</p>':''
}
function wingStory(p){
 return [reading('damage',p.damage),p.damage!=='none'&&reading('materials',p.repair)].filter(Boolean).join(' · ')
}
function letterPrompts(p){
 const parts=new Set(p.items.map(o=>o.kind))
 if(p.repair==='manual')for(const [k] of p.patch)if(Object.hasOwn(stickers,k))parts.add(k)
 for(const n of p.botanyFlowers||[])if(p.repair!=='leaves')parts.add('p_florets_'+n)
 for(const n of p.botanyLeaves||[])if(p.repair!=='flowers')parts.add('p_foliage_'+n)
 const pairs=[[speciesInfo[p.species][0],reading('species',p.species)],['翅面',wingStory(p)],
   ...Array.from(parts,k=>[stickers[k],reading('stickers',k)]),[paper[p.paper],reading('paper',p.paper)]]
 return '<details class="letter-prompts"><summary>回看选材的寓意</summary><dl>'+pairs.map(([k,v])=>'<dt>'+html(k)+'</dt><dd>'+html(v)+'</dd>').join('')+'</dl><p>蝶笺原创，供你落笔时参考。只把亲手写下的话留在背面。</p></details>'
}
function listTiles(group,scroll=false){
 const wing=group==='wing',d=drawers[group],dict=wing?speciesInfo:stickerInfo
 const ids=drawerMatches(group)
 const total=ids.length,end=Math.max(1,Math.ceil(total/12))
 d.page=cut(d.page,0,end-1)
 const picks=ids.slice(d.page*12,d.page*12+12)
 const arrow=(side,iconId,disabled)=>'<button class="turn-page" aria-label="'+(side>0?'下一页':'上一页')+'" data-action="page:'+side+'" '+(disabled?'disabled':'')+'>'+icon(iconId)+'</button>'
 const count='<div class="row pagecount"><span>'+total+' '+(wing?'款蝶形':'件饰物')+'</span><button type="button" class="voice-toggle" aria-pressed="'+!!d.poetry+'" data-action="poetry">'+(d.poetry?'看图鉴':wing?'读蝶语':'看寓意')+'</button><div>'+arrow(-1,'prev',!d.page)+'<span>'+(d.page+1)+' / '+end+'</span>'+arrow(1,'next',d.page>=end-1)+'</div></div>'
 const words=wing?['告白','重逢','温柔','陪伴','想念','守护','自由','相遇','心动','勇气','新生','纪念','约定','祝福','修复','珍惜','分享']:['约定','陪伴','想念','守护','心动','祝福','勇气','重逢']
 const strip=d.poetry?'<div class="voice-words" aria-label="按心意查找">'+words.map(w=>'<button type="button" data-action="feeling:'+w+'" aria-pressed="'+(w===d.term)+'">'+w+'</button>').join('')+'</div>':''
 const cards=picks.map(k=>{
   const name=html(dict[k][0]),meaning=html(reading(wing?'species':'stickers',k))
   const hint=d.poetry?meaning:wing?meaning.split(' · ')[0]:''
   return '<button data-action="'+(wing?'set:species:':'add:')+k+'" class="pick swatch" title="'+name+' · '+meaning+'" aria-label="'+(wing?'选择':'添加')+name+'，'+meaning+'" aria-pressed="'+(wing&&piece?.species===k)+'">'+thumb(group,k)+'<span class="voice-caption">'+name+(hint?'<small>'+hint+'</small>':'')+'</span></button>'
 }).join('')
 $('#drawer').innerHTML=count+strip+(cards?'<div class="picks '+group+(d.poetry?' voice-list':'')+'">'+cards+'</div>':'<div class="empty">没找到，换个词试试。</div>')+
   (d.poetry?'<p class="voice-credit">蝶笺原创寓意 · 你也可以赋予它自己的故事。</p>':'')
 decorate($('#drawer'))
 if(scroll)$('#options').scrollTop=0
}
function connectDrawer(){
 const group=section===0?'wing':'sticker',d=drawers[group],bar=$('.filters')
 bar.scrollLeft=d.offset
 if(!d.offset){
  const b=$('.active',bar);if(b)bar.scrollLeft=b.offsetLeft>bar.clientWidth-80?b.offsetLeft-bar.clientWidth/2:0
 }
 bar.onscroll=()=>{d.offset=bar.scrollLeft}
 $('#lookup').oninput=e=>{
    d.term=e.target.value;d.page=0
    if(d.term){d.group='全部';for(const t of $$('.filters button'))t.classList.toggle('active',t.dataset.action==='filter:全部')}
    listTiles(group)
 }
 listTiles(group)
}
function pickFrom(arr){return arr[Math.floor(Math.random()*arr.length)]}
function chooseNew(keys){
 const recent=store('recent',[]),pool=keys.filter(k=>!recent.includes(k)&&k!==piece?.species)
 const k=pickFrom(pool.length?pool:keys)
 save('recent',[k,...recent].slice(0,24));return k
}
function surprise(){
 const k=chooseNew(Math.random()<.65?wingKeys.filter(v=>v.startsWith('m_')):wingKeys)
 const damage=pickFrom(['none','none','lt','rb','rt','lb','left','right'])
 const repair=pickFrom(['lace','gold','rose','sky','paper','water','leaf','crystal','wood','pave','pave','flowers','leaves','garden','garden'])
 const paper=pickFrom(['mist','jade','chalk','night','ivory','tea','iris'])
 const side=pickFrom([0,1])
 const kind=pickFrom(trinkets.filter(t=>['枝叶','羽翎','花卉','金工','星象'].includes(stickerInfo[t][1])))
 const accent=pickFrom(trinkets.filter(t=>['宝石','矿石'].includes(stickerInfo[t][1])))
 snapshot()
 piece=normalize({...piece,species:k,damage,repair,paper,botanySize:pickFrom(Object.keys(botanySize)),botanyPalette:pickFrom(Object.keys(botanyPalette)),botanyStyle:pickFrom(['full','full','full','veins']),botanySeed:Math.floor(Math.random()*1000000),botanyFlowers:[],botanyLeaves:[],paveSize:pickFrom(Object.keys(paveSize)),paveStyle:pickFrom(Object.keys(paveStyle)),paveTone:pickFrom(Object.keys(paveTone)),paveSeed:Math.floor(Math.random()*1000000),scale:.79+Math.random()*.08,frame:'auto',items:[
   {kind,x:side?.23:.77,y:.73,size:.3,angle:side?-28:32,under:true},
   {kind:accent,x:side?.33:.67,y:.79,size:.082,angle:14}
 ]})
 reveal(k);section=0;selected=-1;turn.reset();changed();options()
}
// Opening an edition is read-only. The existing draft is consulted again
// before the visitor can bring an edition to the studio.
const editions=['filigree','petal','tidal']
function silverTray(active){
 return '<div class="editions" role="group" aria-label="预览银丝花翼系列">'+editions.map((id,i)=>{
  const sample=studies[id],src='/art/hang/'+examples.indexOf(sample)+'.webp'
  return '<a href="#'+id+'" aria-current="'+(active===sample.title?'page':'false')+'"><img width="44" height="44" alt="" src="'+src+'"><span>'+['雾里蓝','薄暮樱','潮汐之心'][i]+'</span></a>'
 }).join('')+'</div>'
}
function edit(p,id=null,idx=0){
 piece=normalize(clone(p));section=idx;hist=[];editId=id;reveal(piece.species)
 navigate('editor','<section class="editor"><div class="desk"><div class="scene">'+plate()+tools()+'</div><div class="deskmeta">'+btn('undo','撤销','quiet','undo')+btn('surprise','灵感一作','quiet','spark')+btn('export','留影','quiet','art')+btn('seal','完成','primary','save')+'</div></div><section class="panel"><div class="tabs">'+tabs.map((t,i)=>btn('tab:'+i,t)).join('')+'</div><div id="options"></div></section></section>')
 bindPlate();draw();options()
}

function toggle(key,value,title,active,image=''){
 return '<button class="pick'+(image?' swatch':'')+'" data-action="set:'+key+':'+value+'" aria-pressed="'+active+'">'+image+'<span>'+title+'</span></button>'
}
const choices=(key,dict,group='')=>'<div class="picks '+group+'">'+Object.entries(dict).map(([id,v])=>toggle(key,id,Array.isArray(v)?v[0]:v,(piece[key]??'auto')===id,group==='paper'?'<i style="background:'+tone[id]+'"></i>':group==='material'&&id==='none'?'<i class="hole"></i>':group?thumb(group,id):'')).join('')+'</div>'
const slider=(key,title,val,min,max,step)=>'<label class="slider"><span>'+title+'</span><input type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+val+'" data-range="'+key+'"></label>'
function countStones(){
 const n=gemCount(piece)
 return n?n.toLocaleString('zh-CN')+' 颗':'排钻中…'
}
function stonePanel(){
 const row=(key,title,dict)=>'<div class="stone-row" role="group" aria-label="'+title+'"><span>'+title+'</span>'+choices(key,dict)+'</div>'
 return '<section class="jewel-bench"><div class="row"><h3>碎钻镶嵌 <span id="set-count" aria-live="polite">'+countStones()+'</span></h3>'+btn('scatter','换排布','quiet','shuffle')+'</div>'+
   row('paveStyle','镶法',paveStyle)+row('paveSize','颗粒',paveSize)+row('paveTone','选色',paveTone)+
   line('轻轻左右挪动画框，看看钻面反光。碎钻不占拼贴名额。')+'</section>'
}
const botanicals={flowers:'繁花',leaves:'叠叶',garden:'花叶混拼'}
function countPlants(){
 const pair=plantCount(piece)
 if(!pair)return '正在铺花叶…'
 const [f,l]=pair
 return [f&&f+' 朵花',l&&l+' 片叶'].filter(Boolean).join(' · ')||'换一片翅膀试试'
}
function specimens(field){
 const isFlower=field==='botanyFlowers',prefix=isFlower?'p_florets_':'p_foliage_'
 const label=isFlower?'花朵':'叶片'
 return '<div class="row pick-header"><h3>'+label+'</h3>'+btn('resetplant:'+field,'跟随配色','quiet')+'</div>'+
 '<div class="plant-picker" role="group" aria-label="自选'+label+'">'+Array.from({length:16},(_,i)=>{
   const key=prefix+(i+1)
   return '<button class="pick" data-action="pickplant:'+field+':'+(i+1)+'" aria-pressed="'+piece[field].includes(i+1)+'" title="'+stickers[key]+'" aria-label="'+stickers[key]+'">'+thumb('sticker',key)+'</button>'
 }).join('')+'</div>'
}
function gardenPanel(){
 const row=(key,title,dict)=>'<div class="stone-row" role="group" aria-label="'+title+'"><span>'+title+'</span>'+choices(key,dict)+'</div>'
 const picked=(piece.repair!=='leaves'?piece.botanyFlowers.length:0)+(piece.repair!=='flowers'?piece.botanyLeaves.length:0)
 const custom=$('#plant-case')?.open
 return '<section class="jewel-bench garden-bench"><div class="row"><span id="set-count" aria-live="polite">'+countPlants()+'</span>'+btn('resow','换排布','quiet','shuffle')+'</div>'+
 row('repair','花材',botanicals)+
 '<div class="plant-methods">'+row('botanyStyle','铺法',botanyStyle)+row('botanySize','大小',{...botanySize,bold:piece.repair==='leaves'?'大片':piece.repair==='garden'?'大号':'大朵'})+'</div>'+
 '<div class="tones">'+row('botanyPalette','配色',botanyPalette)+'</div>'+
 '<details id="plant-case"'+(custom?' open':'')+'><summary>自己挑花叶<span>'+(picked?'已选 '+picked+' 种':'可多选')+'</span></summary>'+
 line('选中的花叶会替代配色里的同类材料。换配色可恢复整组。')+
 (piece.repair!=='leaves'?specimens('botanyFlowers'):'')+(piece.repair!=='flowers'?specimens('botanyLeaves'):'')+
 '</details></section>'
}
const takeOne={flowers:'一朵花',leaves:'一片叶',pave:'一颗钻',rose:'玫瑰窗',leaf:'叶脉',crystal:'主钻群镶',paper:'书页',sky:'星云',gold:'金缮',wood:'枝桠',lace:'蕾丝',water:'海浪'}
function wingChoices(){
 const front='M20 21C18 11 7 4 2 5 0 17 7 22 20 21Z'
 const rear='M20 22C7 20 4 27 9 31 12 34 17 34 20 22Z'
 function side(key,letter){
   const fill=id=>(key===letter+id||key===(letter==='r'?'right':'left'))?'currentColor':'none'
   return '<g'+(letter==='r'?' transform="translate(42 0) scale(-1 1)"':'')+'><path d="'+front+'" fill="'+fill('t')+'"/><path d="'+rear+'" fill="'+fill('b')+'"/></g>'
 }
 return '<div class="wing-shapes">'+Object.entries(damage).map(([id,label])=>toggle('damage',id,label,piece.damage===id,
   '<svg aria-hidden="true" width="34" height="31" viewBox="0 0 42 38" fill="none" stroke="currentColor" stroke-width="1.4">'+side(id,'l')+side(id,'r')+'<path d="M21 16v13m-4-18 4 5 4-5"/></svg>')).join('')+'</div>'
}
function repairPanel(){
 const current=piece.repair,manual=current==='manual',auto=current==='pave'||current==='crystal'||isBotanical(current)
 const intro=manual?piece.patch.length+' 枚拼片':current==='none'?'从一枚开始':materials[current]
 const singles='<div class="picks material">'+Object.entries(takeOne).map(([id,label])=>'<button type="button" class="pick swatch" data-action="place:'+id+'">'+thumb('material',id)+'<span>'+label+'</span></button>').join('')+'</div>'
 return '<div class="breaks"><div class="row plate-caption"><h2>选择翅面</h2><i>Restoration</i></div>'+wingChoices()+'</div><p class="voice-line">'+html(wingStory(piece))+'</p>'+
   '<div class="hand-row">'+btn('place','手工补翅','primary','pen')+'<span>'+intro+'</span></div>'+
   line(manual&&piece.patch.some(([k])=>k.startsWith('wire_'))?'点「手工补翅」逐枚移动花叶和钻石。切换缺口会替换拼片，可撤销。':manual?'点「手工补翅」继续调整。更换缺口或重新铺底会替换当前拼片，可撤销。':'在翅面上轻点放一枚，或用画笔铺一串。')+
   (auto?((current==='pave'||current==='crystal')?stonePanel():gardenPanel()):'')+
   '<div class="row tray-caption"><h3>从材料开始</h3><i>Materials</i></div>'+singles+
   '<details class="auto-start"><summary>按翅形自动铺底</summary>'+line('选一套初稿替换当前补翅，再进手工补翅逐件调整。')+choices('repair',materials,'material')+'</details>'
}
async function place(material){
 const editing=piece
 await openBench(editing,material,p=>{
   if(view!=='editor'||piece!==editing)return
   snapshot()
   if(editing.frame==='auto'&&editing.repair!=='none'&&selectFrame(p)!==selectFrame(editing))p.frame=selectFrame(editing)
   piece=p;changed();options()
   if(flipped)turn.reset()
   $('#options').scrollTop=0
 })
}
function options(){
 const el=$('#options');if(!el)return
 if(flipped)$('.inscribe').textContent=section===4?'背面信笺':'点「写信」落笔'
 $$('.tabs button').forEach((b,i)=>b.setAttribute('aria-pressed',String(section===i)))
 $('[data-action="undo"]').disabled=!hist.length
 $('.object').classList.toggle('arranging',!flipped&&section===2)
 if(section===0){
 const n=speciesInfo[piece.species]
 el.innerHTML='<div class="row plate-caption"><div><h2>'+html(n[0])+'</h2><i>'+html(n[3]|| (piece.species.startsWith('m_')?'Macro study':n[1]))+'</i></div><button type="button" class="edition-link" data-action="new">＋ 新作</button></div>'+voiceLine('species',piece.species)+silverTray()+(piece.repair==='manual'?'<div class="row study">'+btn('place','调整 '+piece.patch.length+' 枚拼片','quiet','pen')+btn('set:damage:none','还原完整蝶','quiet','undo')+'</div>':'')+slider('scale','大小',piece.scale,.52,1.12,.01)+shelf('wing')
 }else if(section===1){
 el.innerHTML=repairPanel()
 }else if(section===2){
 const a=piece.items[selected]
 el.innerHTML='<div class="row plate-caption"><h2>饰物</h2><span>'+trinkets.length+' 件 · 已放 '+piece.items.length+' / 16</span></div>'+
 (piece.items.length?'<div class="layers">'+piece.items.map((e,i)=>'<button class="pick" aria-pressed="'+(i===selected)+'" data-action="layer:'+i+'">'+(i+1)+' '+stickers[e.kind]+'</button>').join('')+'</div>':'')+
 (a?voiceLine('stickers',a.kind)+'<div class="adjust"><div class="row">'+btn('under',a.under?'移到蝶上':'垫在蝶下','quiet')+btn('duplicate','复制','quiet','copy')+btn('remove','移除','quiet','trash')+'</div>'+slider('size','大小',a.size,.04,.72,.01)+slider('angle','转角',a.angle,-360,360,1)+slider('x','横向',a.x,0,1,.01)+slider('y','纵向',a.y,0,1,.01)+'</div>':'')+shelf('sticker')
 }else if(section===3){
 el.innerHTML='<h2>装裱与题名</h2><label>作品名'+input('title','给蝴蝶起个名字',28,piece.title==='无题'?'':piece.title)+'</label><h3>正面题签</h3>'+choices('caption',captions)+'<h3>衬底</h3>'+choices('paper',piece.frame==='minuit'?{...paper,night:'夜蓝丝绒'}:paper,'paper')+voiceLine('paper',piece.paper)+'<h3>相框</h3>'+choices('frame',frames,'frame')+voiceLine('frames',selectFrame(piece))+line(piece.frame==='minuit'?'选「夜蓝丝绒」可使用月影银框的绒面衬底。':piece.frame==='auto'?'按蝶色和修补材料选了「'+frames[selectFrame(piece)]+'」。':'完成时保留这只相框。')
 }else{
 el.innerHTML='<h2>背面的信</h2>'+line('背面会随你落笔更新。点「翻回」看正面。')+letterPrompts(piece)+'<label>想写的话'+area('note','留一句只有收信人懂的话…',120,piece.note)+'</label><label>落款'+input('signature','你的名字或小机的名字',18,piece.signature)+'</label>'+choices('ink',ink)+'<div class="row"><h3>亲笔签绘</h3>'+btn('erase','清空笔迹','quiet')+'</div><canvas id="pen" width="860" height="232" aria-label="在这里手写签名或画画"></canvas>'+line('在上方空白处手写或涂鸦，参展时背面默认私藏。')
 handwriting()
 }
 decorate(el)
 if(section===0||section===2)connectDrawer()
 for(const e of $$('input,textarea',el)){
  if(e.id==='lookup')continue
  let began=false
  e.oninput=()=>{
   if(!began){snapshot();began=true}
   const k=e.dataset.range
   if(k==='scale')piece.scale=Number(e.value)
   else if(k)piece.items[selected][k]=Number(e.value)
   else piece[e.id]=e.value
   adjust(k)
  }
  e.onchange=()=>{began=false;finishAdjustment()}
  e.onblur=()=>{began=false;finishAdjustment()}
 }
}
function handwriting(){
 const p=$('#pen'),c=p.getContext('2d')
 let stroke=null,n=piece.strokes.flat().length
 function update(){
  c.clearRect(0,0,p.width,p.height);c.strokeStyle={coffee:'#352418',blue:'#243952',berry:'#76263b'}[piece.ink]
  c.lineCap=c.lineJoin='round';c.lineWidth=4
  for(const line of piece.strokes){c.beginPath();line.forEach(([x,y])=>c.lineTo(x*860,y*232));c.stroke()}
 }
 function add(e){
  if(!stroke||n>=2400)return
  const b=p.getBoundingClientRect()
  stroke.push([cut((e.clientX-b.left)/b.width,0,1),cut((e.clientY-b.top)/b.height,0,1)]);n++;update()
 }
 p.onpointerdown=e=>{
  if(n>=2400||piece.strokes.length>=120)return toast('签绘区已满，可以清空或撤销。')
  snapshot();p.setPointerCapture(e.pointerId);stroke=[];piece.strokes.push(stroke);add(e)
 }
 p.onpointermove=add;p.onpointercancel=p.onpointerup=()=>{stroke=null;changed()};update()
}
function setTab(i){
 section=i;selected=section===2?selected:-1;options();$('#options').scrollTop=0;draw();if(i===4&&!flipped)turn.flip();else if(i!==4&&flipped)turn.reset()
 if(matchMedia('(max-width: 760px)').matches)window.scrollTo(0,0)
}
function updateArt(key,value){
 snapshot()
 if(key==='damage'&&piece.damage===value)return hist.pop()
 if(key==='damage'&&(value==='none'||piece.repair==='manual'))piece.repair='none'
 if(key==='repair'&&piece.damage==='none'&&value!=='none')piece.damage=value==='pave'||value==='crystal'||isBotanical(value)?'right':'rb'
 const startSetting=key==='repair'&&(((value==='pave'||value==='crystal')&&piece.repair!==value)||(isBotanical(value)&&!isBotanical(piece.repair)))
 if(key==='botanyPalette'){piece.botanyFlowers=[];piece.botanyLeaves=[]}
 piece[key]=value
 if(startSetting||key==='repair'||key==='damage')piece=normalize(piece)
 changed();const y=$('#options').scrollTop;options();$('#options').scrollTop=startSetting?0:y
 if(startSetting&&matchMedia('(max-width: 760px)').matches)window.scrollTo(0,0)
}
function addItem(kind,copyItem=false){
 if(piece.items.length>=16)return toast('抽屉里最多放 16 件饰物。')
 snapshot()
 const a=piece.items[selected]
 piece.items.push(copyItem?{...a,x:cut(a.x+.04,.1,.9),y:cut(a.y+.04,.1,.9)}:{kind,x:.28+piece.items.length%5*.1,y:.68,angle:0,under:false,size:kind==='teaRose'?.48:['pearl','diamond'].includes(kind)||kind.startsWith('p_florets_')||kind.startsWith('p_fleures_')?.12:kind.startsWith('p_foliage_')?.15:.245})
 selected=piece.items.length-1;changed();options();$('#options').scrollTop=0
}
function seal(){
 popup('完成作品','<label>作品名'+input('finalTitle','给蝴蝶起个名字',28,piece.title==='无题'?'':piece.title)+'</label>'+line('将用「'+frames[selectFrame(piece)]+'」装裱，存到本浏览器的「我的作品」。送展需另行确认。')+'<div class="feedback"></div><div class="pair">'+btn('keep',editId?'更新并观赏':'保存并观赏','primary','save')+(editId?btn('keepcopy','另存新作'):'')+'</div>')
}
function keep(asCopy){
 const editing=view==='editor'
 const p=normalize({...piece,title:editing?($('#finalTitle')?.value||(piece.title==='无题'?species[piece.species][0]:piece.title)):piece.title})
 const id=editing&&!asCopy&&editId?editId:undefined
 const rec=createWork(p,editing||current?.source==='trial'?'made':current?.source==='letter'?'gift':'saved',id)
 let old
 try{old=storage()}catch{return feedback('暂时无法读取本机作品，请先导出配方。')}
 if(save('vault',[rec,...old.filter(e=>e.id!==rec.id)])){
  if(editing)save('draft',null)
  show(rec);toast('已保存到「我的作品」。')
 }
}
async function shareWork(){
 const target=piece,rev=revision
 let hash
 try{hash=await viewerHash(target)}
 catch{
  if(rev===revision)popup('这件作品的配方较大',line('请导出配方，私下发给收件人。对方在「我的作品」点「打开回信」即可导入。')+btn('json','导出含背面的配方','primary','download'))
  return
 }
 if(rev!==revision||target!==piece)return
 popup('分享作品',line('蝶笺码不含网址。把整行私发给对方，在蝶笺点「打开回信」即可观赏。码里含未加密的背面文字、落款和笔迹。')+
  '<textarea readonly rows="3" spellcheck="false" id="work-code" aria-label="蝶笺码">'+html(giftCode(hash))+'</textarea>'+
  btn('copycode','复制蝶笺码','primary','copy')+
  '<details class="direct-link"><summary>改用直达链接</summary>'+line('链接含站点账号名和完整作品。聊天工具有可能把整条链接当作搜索词。')+
  '<textarea readonly rows="3" spellcheck="false" id="work-url" aria-label="作品网址">'+html(location.origin+'/'+hash)+'</textarea>'+btn('copywork','复制作品链接','','copy')+'</details><div class="feedback" role="status"></div>')
}
function privateActions(entry){
 const saved=entry.source==='mine'
 const status=saved?'已存入本浏览器的「我的作品」':'浏览器未能保存，请先导出配方或保留原链接'
 return '<p class="work-status" role="status">'+status+'</p>'+
  '<div class="stack work-actions">'+btn('send','添加进展厅','primary','art')+
  btn('edit','继续制作','','pen')+btn('worklink','分享作品','','share')+
  btn('export','保存图片','','download')+btn('vault','我的作品','','book')+'</div>'+
  '<div class="work-more">'+btn('json','导出配方','quiet')+
  (saved?btn('delete','移除作品','quiet'):btn('keep','重新保存','quiet'))+'</div>'
}
function show(entry){
 current=entry;piece=normalize(entry.piece)
 const mine=entry.source==='mine',publicWork=entry.source==='gallery'
 const personal=mine||entry.source==='letter'
 if(mine&&!(entry.received&&location.hash.startsWith('#gift/')))setFragment('#mine/'+encodeURIComponent(entry.id))
 if(publicWork){setFragment('#exhibit/'+encodeURIComponent(entry.id));if(!entry.showBack)piece.privateBack=true}
 const from=personal?'观赏台　·　'+(entry.received||entry.origin==='gift'?'小机的回信':originOf(entry)==='made'?'我的创作':'我的收藏'):
   {trial:'手工试作 · 保存后保留',gallery:'共享展厅',sample:'馆藏示例'}[entry.source]
 const owner=publicWork&&store('keys',{})[entry.id]
 navigate('show','<section class="showcase"><div class="feature">'+plate()+tools()+'</div><div class="details">'+eyebrow(from)+'<h1>'+html(piece.title)+'</h1><p class="byline">'+(entry.author?'署名　'+html(entry.author)+'<br>':'')+species[piece.species][0]+'　·　'+frames[selectFrame(piece)]+'</p>'+
 (entry.source==='sample'&&['rose','ice','midnight','moon','herbarium'].some(k=>studies[k].species===piece.species&&studies[k].title===piece.title)?'<div class="sample-garden case-choices" aria-label="深框馆藏">'+['rose','ice','midnight','moon','herbarium'].map((k,i)=>'<a href="#'+k+'" aria-current="'+(studies[k].title===piece.title?'page':'false')+'">'+['蔷薇','雪落','夜航','月亮','春日'][i]+'</a>').join('')+'</div>':'')+
 (entry.source==='sample'&&editions.some(id=>studies[id].title===piece.title)?silverTray(piece.title):entry.source==='sample'&&[studies.atelier.title,studies.ember.title,prismStudy.title].includes(piece.title)?'<div class="sample-garden" aria-label="花房手作">'+[['atelier',studies.atelier],['ember',studies.ember],['prism',prismStudy]].map(([id,s])=>'<a href="#'+id+'" aria-current="'+(piece.title===s.title?'page':'false')+'">'+html(s.title)+'</a>').join('')+'</div>':entry.source==='sample'&&(piece.repair==='manual'||isBotanical(piece.repair))?'<div class="sample-garden" aria-label="花叶样本">'+Object.entries({...botanicals,frost:'手工'}).map(([k,name])=>'<a href="#'+k+'" aria-current="'+((piece.repair==='manual'?'frost':piece.repair)===k?'page':'false')+'">'+name+'</a>').join('')+'</div>':'')+
 (personal?privateActions(entry):
  (piece.repair==='manual'?line('手工补翅 · '+piece.patch.length+' 枚拼片'):'')+
  (piece.privateBack?line('上传者把背面的信留给了自己。'):'')+
  '<div class="stack">'+(!publicWork&&piece.damage!=='none'?btn('trial','逐枚调整','primary','pen'):'')+
  (publicWork?btn('permalink','分享展签','primary','share'):btn('keep','存入我的作品',piece.damage==='none'?'primary':'','save'))+
  (!publicWork?btn('edit','前往制作台','','pen'):'')+btn('export','保存图片','','download')+
  (publicWork?(owner?btn('withdraw','撤下展品','quiet'):btn('report','举报作品','quiet')):btn('json','导出含背面的配方','quiet','copy'))+
  '</div>'+btn(publicWork?'gallery':entry.source==='sample'?'samples':'vault','返回'+(publicWork?'展厅':entry.source==='sample'?'馆藏示例':'我的作品'),'quiet'))+'</div></section>')
 bindPlate();draw()
}
async function api(method='GET',path='',data){
 const response=await fetch('/api/gallery'+path,{method,cache:'no-store',headers:data?{'Content-Type':'application/json'}:{},body:data?JSON.stringify(data):undefined})
 let value
 try{value=await response.json()}catch{throw Error('暂时连不上展厅，请稍后再试。')}
 if(!response.ok)throw Error(value.error||'展厅没有回应。')
 return value
}
function send(){
 popup('添加进展厅','<p>《'+html(piece.title)+'》的正面、标题和署名将对所有展厅访客可见。</p><label>展厅署名'+input('author','写一个公开的名字',32,store('author',''))+'</label><label class="check"><input id="both" type="checkbox">同时公开背面的文字、落款和笔迹</label>'+line('默认只送正面。撤展密钥保存在本机，发布后可以备份。')+'<div class="feedback" role="alert"></div>'+btn('post','确认送展','primary','art'))
}
let receipt=null
async function post(){
 const author=$('#author').value.trim()
 if(!author)return feedback('请填入署名。')
 const showBack=$('#both').checked,p=normalize(piece)
 if(!showBack){delete p.note;delete p.signature;delete p.strokes}
 const button=$('[data-action="post"]');button.disabled=true
 try{
  const {entry,token}=await api('POST','',{piece:p,showBack,author})
  save('author',author);save('keys',{...store('keys',{}),[entry.id]:token});receipt={id:entry.id,token}
  show({...entry,source:'gallery'})
  popup('已挂进展厅','<p>《'+html(p.title)+'》 · '+html(author)+'</p>'+line(showBack?'正面和背面均已展出。':'仅展出正面，背面的信留在本机。')+line('请把撤展凭证保存在自己手里。更换设备后可以在展厅输入它撤展。展签链接会显示站点账号名。')+'<div class="feedback"></div><div class="pair">'+btn('copyexhibit','复制展签链接','primary','share')+btn('backup','备份撤展凭证')+'</div>'+btn('gallery','去看展墙','quiet','art'))
 }finally{button.disabled=false}
}
function share(){
 popup('分享展签',line('展签链接会显示站点账号名。只想分享公开的正面时，也可以保存正面图片。')+
  '<div class="feedback" role="status"></div>'+btn('copyexhibit','复制展签链接','primary','copy'))
}
function confirmWithdraw(withKey){
 popup('撤下展品',(withKey?area('token','粘贴撤展凭证',280,'',3):line('确认从公共展厅移除《'+html(piece.title)+'》吗？「我的作品」里的原件会保留。'))+'<div class="feedback"></div>'+btn('takeDown','确认撤展','primary'))
}
async function takeDown(){
 let pair
 if($('#token')){
  try{pair=JSON.parse($('#token').value);if(!pair.id||!pair.token)throw Error()}catch{return feedback('凭证无效，请粘贴完整的备份内容。')}
 }else pair={id:current.id,token:store('keys',{})[current.id]}
 await api('DELETE','',{id:pair.id,token:pair.token})
 const keys=store('keys',{});delete keys[pair.id];save('keys',keys)
 gallery();toast('已撤展。')
}
let shelfFilter='all',cardsObserver=null
function itemGrid(records){
 const g=$('#grid')
 g.innerHTML='';list=records.map(e=>({...e,source:'mine'}))
 const paint=async b=>{
  const entry=records[+b.dataset.index]
  try{
   const p=normalize(entry.piece)
   await preparePiece(p)
   if(b.isConnected)render($('canvas',b),p)
  }catch{if(b.isConnected)$('small',b).textContent='轻触作品重新查看'}
 }
 if(typeof IntersectionObserver!=='undefined'){
  cardsObserver=new IntersectionObserver((changes,observer)=>{
   for(const c of changes)if(c.isIntersecting&&c.target.isConnected){observer.unobserve(c.target);paint(c.target)}
  },{rootMargin:'320px'})
 }
 records.forEach((entry,id)=>{
  const b=document.createElement('button')
  b.className='card';b.dataset.action='show:'+id;b.dataset.index=id
  const label=shelves[originOf(entry)]
  b.innerHTML='<canvas width="430" height="430" aria-hidden="true"></canvas><strong>'+html(entry.piece?.title)+'</strong><small>'+label+'　·　'+html(species[entry.piece?.species]?.[0]||'蝶笺')+'</small>'
  g.append(b)
  if(cardsObserver)cardsObserver.observe(b);else paint(b)
 })
}
function vault(filter='all'){
 setFragment('#mine')
 let rows
 try{rows=storage()}catch{
  navigate('vault','<div class="empty"><h2>暂时无法读取我的作品</h2>'+line('请允许浏览器使用本机储存，或重新打开收到的作品链接。')+btn('file','打开回信','','mail')+'</div>')
  return
 }
 shelfFilter=Object.hasOwn(shelves,filter)?filter:'all'
 const select=k=>k==='all'?rows:rows.filter(e=>originOf(e)===k)
 const tabs=Object.entries(shelves).map(([k,label])=>{
  const n=select(k).length
  if(!n&&k==='saved'&&shelfFilter!==k)return ''
  return '<button type="button" class="button quiet'+(k===shelfFilter?' active':'')+'" aria-pressed="'+(k===shelfFilter)+'" data-action="shelf:'+k+'">'+label+' <span>'+n+'</span></button>'
 }).join('')
 navigate('vault','<section class="catalog works"><div class="row"><div>'+eyebrow('WINGLETTER　/　COLLECTION')+'<h1>我的作品</h1></div>'+btn('new','新作','primary','plus')+'</div>'+
  '<div class="work-tools">'+btn('file','打开回信','quiet','mail')+btn('move','备份与迁移','quiet','download')+
  (draft()?btn('resume','继续草稿','quiet','pen'):'')+'</div>'+
  '<p class="hint">作品保存在当前浏览器。换设备或清除数据前，请先备份。</p>'+
  '<div class="subnav" role="group" aria-label="按来源筛选">'+tabs+'</div><div id="grid"></div></section>')
 itemGrid(select(shelfFilter))
 if(!list.length){
  const label=shelfFilter==='gift'?'还没收到小机的蝶笺':shelfFilter==='made'?'来做第一只蝴蝶吧':'这里还没有作品'
  $('#grid').innerHTML='<div class="empty"><h2>'+label+'</h2>'+line('在制作台完成作品，或点开小机送来的链接，蝴蝶就会留在这里。')+
   '<div class="pair">'+btn('home','去制作台','','pen')+'<a class="button" href="/gift">邀请小机 ↗</a></div></div>'
 }
}
function transferWorks(){
 popup('备份与迁移',line('导出本浏览器里的全部作品，包含背面信件，请私下保管。备份不包含草稿和撤展凭证。')+
  line('换浏览器后，在「我的作品」选择导入备份。合并时会跳过相同作品，保留现有内容。')+
  '<div class="feedback" role="status"></div><div class="pair">'+btn('save-works','导出备份','','download')+btn('load-works','导入备份','primary')+'</div>')
}
function loadBackup(){
 const f=document.createElement('input');f.type='file';f.accept='.json,application/json'
 f.onchange=async()=>{
  const file=f.files[0]
  if(!file)return
  if(file.size>16*1024*1024)return feedback('请选择小于 16 MB 的作品备份。')
  try{
   const count=restoreWorks(local,await file.text())
   vault();toast(count?'已合并 '+count+' 件作品。':'这些作品已在本浏览器中。')
  }catch{feedback('无法合并，请检查备份文件或浏览器储存空间。现有作品已保留。')}
 }
 f.click()
}
function inspect(entry,rect,restoreFocus){
 current=entry;piece=normalize(entry.piece)
 if(entry.source==='gallery'&&!entry.showBack)piece.privateBack=true
 selected=-1;flipped=false;activePiece=null;turn=null;revision++
 const d=document.createElement('dialog')
 const edge=cut(Math.ceil(Math.min(innerWidth,innerHeight)*2.6),900,1350)
 d.className='inspection';d.setAttribute('aria-label','近看《'+piece.title+'》')
 d.innerHTML='<div class="take-frame"><div class="take-nav"><button class="return-work" autofocus>‹　回到展厅</button><button class="read-work">作品详情 ↗</button></div>'+
 '<div class="in-hand">'+plate(edge,Math.min(1080,edge))+tools()+'</div><div class="take-name"><h2>'+html(piece.title)+'</h2><div>'+html(entry.author)+'　·　'+(piece.privateBack?'背面私藏':species[piece.species][0])+'</div></div></div>'
 $('#content').append(d)
 const leave=()=>{
  if(!d.isConnected)return
  d.close();retire(d);d.remove();turn=null;activePiece=null;flipped=false;revision++;backJob++
  releaseArtwork({keepSheets:true})
  restoreFocus()
 }
 $('.return-work',d).onclick=leave
 $('.read-work',d).onclick=()=>{leave();show(entry)}
 d.oncancel=e=>{e.preventDefault();leave()}
 d.onclick=e=>{if(e.target===d||e.target.classList.contains('take-frame'))leave()}
 d.showModal()
 bindPlate();draw()
 const m=$('.mount',d),r=m.getBoundingClientRect()
 if(r.width&&rect.width&&m.animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  const dx=rect.left+rect.width/2-r.left-r.width/2,dy=rect.top+rect.height/2-r.top-r.height/2
  m.animate([{transform:'translate('+dx+'px,'+dy+'px) scale('+rect.width/r.width+')'},{transform:'none'}],{duration:510,easing:'cubic-bezier(.2,.74,.24,1)'})
 }
}
let collectionMode='all'
function gallery(mode='all',wall=false){
 collectionMode=mode
 const scene=wall?'gallery':'night'
 navigate(scene,wall?galleryHTML(mode):nocturneHTML(mode))
 const route=wall?'#wall':'#gallery'
 if(location.hash!==route)history.replaceState(history.state,'',location.pathname+location.search+route)
 const samples=examples.map((piece,print)=>({piece,print,author:'蝶笺馆藏',source:'sample',showBack:true}))
 if(wall)samples.sort((a,b)=>Number(editions.some(k=>studies[k]===b.piece))-Number(editions.some(k=>studies[k]===a.piece)))
 const asPublic=e=>({...e,source:'gallery'})
 const getPage=async cursor=>{
  if(mode==='own'){
   const ids=Object.keys(store('keys',{})).reverse(),result=[]
   for(let i=0;i<ids.length;i+=6){
    const found=await Promise.all(ids.slice(i,i+6).map(id=>api('GET','?id='+encodeURIComponent(id))))
    if(view!==scene)break
    found.forEach(x=>result.push(...x.entries))
   }
   return {records:result.map(asPublic)}
  }
  const {entries,next}=await api('GET',cursor?'?cursor='+encodeURIComponent(cursor):'')
  return {records:entries.map(asPublic),next}
 }
 let queue=Promise.resolve()
 const paint=(canvas,e,active=()=>true)=>{
  // A new wall or a quick swipe can invalidate jobs while images decode.
  const job=queue.then(async()=>{
   if(!active())return
   const p=normalize(e.piece),used=await prepareSpecimen(p)
   if(!active())return
   specimen(canvas,p)
   if(!$('.inspection[open]'))trimSheets(used)
  })
  queue=job.catch(()=>{})
  return job
 }
 const options={mode,samples,getPage,paint,inspect}
 stopGallery=wall?exhibit($('.museum'),options):night($('.nocturne'),options)
}
async function enlarge(){
 if($('.loupe[open]'))return
 const target=piece,side=flipped,wasViewing=$('.object')
 await preparePiece(target)
 if(!wasViewing?.isConnected)return
 if(target!==piece||$('.loupe[open]'))return
 const cv=document.createElement('canvas')
 cv.width=cv.height=2800;render(cv,target,side)
 loupe(root,cv,side?'信笺背面':'标本正面',view==='night'||$('.inspection[open]')?null:crop=>exportView(side,crop,cv).catch(e=>feedback(e.message)))
}
async function exportView(side=flipped,crop=null,impression=null){
 const target=piece
 await preparePiece(target)
 if(target!==piece||impression&&!impression.isConnected)return
 const modes=side?[['back','背面']]:[['desk','窗边'],['velvet','夜绒'],['detail','微距'],['front','正面原图']]
 if(crop&&!side)modes.splice(2,1,['detail','所选近景'])
 popup(side?'背面 · 含信件内容':'为标本留影',
 '<section class="prints">'+(side?'':'<div class="print-type">'+modes.map(([id,label])=>'<button data-print="'+id+'" type="button">'+label+'</button>').join('')+'</div>')+
 '<div class="drying"><img class="exported" hidden alt="保存前预览"><span role="status"></span></div><p class="print-info"></p><div class="pair">'+btn('save-photo','下载图片','primary','download')+btn('share-photo','存入相册','', 'share')+'</div></section>')
 const d=$('#dialog'),image=$('.exported'),b=$('[data-action=save-photo]'),share=$('[data-action=share-photo]'),info=$('.print-info'),status=$('.drying span')
 const cv=impression||document.createElement('canvas')
 let job=0,url='',silk=null,printed=!!impression,clothKey=''
 function release(){
  if(url)URL.revokeObjectURL(url)
  url='';image.removeAttribute('src');image.hidden=true;b.onclick=share.onclick=null
 }
 d.addEventListener('close',()=>{job++;release();if(!impression)cv.width=cv.height=1;silk=null},{once:true})
 async function expose(mode){
  const v=++job
  release();b.disabled=true;share.hidden=true
  for(const el of $$('[data-print]'))el.setAttribute('aria-pressed',String(el.dataset.print===mode))
  status.textContent='正在冲印…';info.textContent=''
  const paper=['desk','detail','velvet'].includes(mode)
  const valid=()=>job===v&&d.open&&image.isConnected
  try{
   if(paper&&mode!=='detail'&&mode!==clothKey){
    const cloth=new Image();cloth.src=mode==='desk'?'/art/silk.webp':'/art/velvet.webp'
    await cloth.decode();if(!valid())return
    silk=cloth;clothKey=mode
   }
   await new Promise(resolve=>requestAnimationFrame(resolve))
   if(!valid())return
   if(!printed) {cv.width=cv.height=2800;render(cv,target,side);printed=true}
   let plate=cv
   if(mode==='detail'&&crop){
    plate=document.createElement('canvas')
    plate.width=plate.height=crop.side
    plate.getContext('2d').drawImage(cv,crop.x,crop.y,crop.side,crop.side,0,0,crop.side,crop.side)
   }else if(paper){
    plate=photograph(document.createElement('canvas'),cv,silk,{frame:selectFrame(target),detail:mode==='detail',evening:mode==='velvet'})
   }
   const type=paper?'image/jpeg':'image/png',name='Wingletter-'+mode+(paper?'.jpg':'.png')
   const size=plate.width+' × '+plate.height+(paper?' JPG':' PNG')
   const blob=await new Promise(resolve=>plate.toBlob(resolve,type,.966))
   if(paper)plate.width=plate.height=1
   if(!valid())return
   if(!blob)throw Error()
   url=URL.createObjectURL(blob);image.src=url;image.hidden=false
   status.textContent='';info.textContent=size+'　·　长按图片也可保存'
   b.disabled=false;b.onclick=()=>download(blob,name)
   if(navigator.canShare&&navigator.share&&typeof File!=='undefined'){
    const files=[new File([blob],name,{type})]
    if(navigator.canShare({files})){
     share.hidden=false
     share.onclick=async()=>{try{await navigator.share({files})}catch(err){if(err.name!=='AbortError')info.textContent='请长按图片存入相册。'}}
    }
   }
  }catch{if(valid()&&image.hidden)status.textContent=(mode==='desk'||mode==='velvet')?'桌布载入失败，试试正面原图。':'未能冲印，请关闭后重试。'}
 }
 for(const el of $$('[data-print]'))el.onclick=()=>expose(el.dataset.print)
 await expose(crop&&!side?'detail':modes[0][0])
}
function continuePiece(){
 if(location.hash)history.replaceState(history.state,'',location.pathname+location.search)
 edit(piece,current.source==='mine'&&current.origin!=='gift'&&!current.received?current.id:null,piece.damage!=='none'?1:0)
}
async function handle(key){
 finishAdjustment()
 const [a,k,v]=key.split(':')
 const s=piece?.items[selected]
 if(['home','new','vault','resume'].includes(a)&&location.hash)history.replaceState(history.state,'',location.pathname+location.search)
 switch(a){
 case 'home':if(view!=='editor')home();else window.scrollTo(0,0);break
 case 'macro':await enlarge();break
 case 'flip':turn?.flip();break
 case 'straighten':turn?.straighten();break
 case 'close':close();break
 case 'file':popup('打开回信',
  '<textarea rows="4" id="reply" aria-label="蝶笺码、作品链接或配方" autocapitalize="off" autocorrect="off" autocomplete="off" spellcheck="false" placeholder="粘贴蝶笺码、作品链接或配方…"></textarea>'+
  '<div class="feedback" role="alert" id="invalid"></div><div class="pair">'+btn('read','打开作品','primary','mail')+btn('pickfile','选 JSON 或 ZIP')+'</div>'+
  line('点开后跳到了 Google 搜索？把搜索结果页的完整网址粘贴到这里试试。只在本机提取作品，不会重新搜索。')+
  line('打开后存入本浏览器的「我的作品」，不会自动送展。ZIP 只读取其中的配方。'));break
 case 'read':await receive($('#reply').value);break
 case 'pickfile':readFile();break
 case 'test':show({piece:examples[1],source:'sample'});break
 case 'new':home();break
 case 'begin':await begin(k,true);break
 case 'edit':if(draft())popup('继续制作',line('会用这件作品替换本机未完成的草稿。')+btn('replace','替换草稿','primary'));else continuePiece();break
 case 'replace':continuePiece();break
 case 'resume':{
   if($('.editor.choosing'))await begin(null)
   else{const d=draft();if(d)edit(d.piece,d.editId);else home()}
   break
 }
 case 'tab':setTab(Number(k));break
 case 'page':{const group=section===0?'wing':'sticker';drawers[group].page+=+k;listTiles(group,true);break}
 case 'poetry':{
   const group=section===0?'wing':'sticker',d=drawers[group]
   d.poetry=!d.poetry;listTiles(group)
   $('#drawer .voice-toggle')?.focus({preventScroll:true})
   break
 }
 case 'feeling':{
   const input=$('#lookup')
   input.value=input.value===k?'':k
   input.oninput({target:input})
   const chosen=$('#drawer .voice-words [aria-pressed=true]')
   if(chosen)chosen.parentElement.scrollLeft=chosen.offsetLeft-16
   break
 }
 case 'filter':{const group=section===0?'wing':'sticker',d=drawers[group];d.page=0;d.group=k;d.term='';$('#lookup').value='';for(const t of $$('.filters button'))t.classList.toggle('active',t.dataset.action==='filter:'+k);listTiles(group);break}
 case 'surprise':surprise();break
 case 'place':await place(k);break
 case 'trial':{
  const src=piece
  await openBench(src,null,next=>{
   if(view!=='show'||piece!==src)return
   if(src.frame==='auto'&&selectFrame(src)!==selectFrame(next))next.frame=selectFrame(src)
   show({piece:next,source:'trial'})
   toast('已修改预览，点「存入我的作品」保留这份新作。')
  })
  break
 }
 case 'resow':updateArt('botanySeed',(piece.botanySeed+1+Math.floor(Math.random()*999999))%1000000);break
 case 'pickplant':{
   const sel=piece[k]
   updateArt(k,sel.includes(+v)?sel.filter(n=>n!==+v):sel.concat(+v))
   break
 }
 case 'resetplant':updateArt(k,[]);break
 case 'scatter':updateArt('paveSeed',((piece.paveSeed||0)+1+Math.floor(Math.random()*999999))%1000000);break
 case 'undo':if(hist.length){piece=hist.pop();selected=-1;reveal(piece.species);options();changed()}break
 case 'random':{const group=section===0?'wing':'sticker'
 const keys=drawerMatches(group)
 if(!keys.length)return toast('换个词，再试试。')
 const k=chooseNew(keys)
 if(!piece)await begin(k)
 else if(section===0){reveal(k);updateArt('species',k)}else addItem(k);break}
 case 'set':if(k==='species'&&!piece)await begin(v);else updateArt(k,v);break
 case 'layer':selected=+k;options();draw();break
 case 'add':addItem(k);break
 case 'duplicate':addItem(s.kind,true);break
 case 'remove':snapshot();piece.items.splice(selected,1);selected=-1;options();changed();break
 case 'under':snapshot();s.under=!s.under;options();changed();break
 case 'erase':snapshot();piece.strokes=[];options();changed();break
 case 'seal':seal();break
 case 'keep':keep(false);break
 case 'keepcopy':keep(true);break
 case 'show':show(list[+k]);break
 case 'export':await exportView();break
 case 'json':download(new Blob([JSON.stringify(normalize(piece),null,0)],{type:'application/json'}),'Wingletter.json');break
 case 'worklink':await shareWork();break
 case 'copycode':await copy($('#work-code').value,'已复制蝶笺码，请在私聊中发送。');break
 case 'copywork':await copy($('#work-url').value,'已复制，请在私聊中发送。');break
 case 'delete':popup('移除作品',line('仅从这个浏览器移除《'+html(piece.title)+'》。已发布的展品需要另行撤展。')+btn('destroy','确认删除','primary'));break
 case 'destroy':if(save('vault',storage().filter(x=>x.id!==current.id)))vault();break
 case 'vault':vault();break
 case 'shelf':vault(k);break
 case 'move':transferWorks();break
 case 'save-works':{
  const rows=storage()
  if(!rows.length)return feedback('还没有可备份的作品。')
  download(new Blob([backupWorks(rows)],{type:'application/json'}),'Wingletter-works.json');break
 }
 case 'load-works':loadBackup();break
 case 'gallery':await gallery();break
 case 'wall':gallery(collectionMode,true);break
 case 'night':gallery(collectionMode);break
 case 'all-wall':gallery('all',true);break
 case 'own':case 'samples':await gallery(a,view==='gallery');break
 case 'send':send();break
 case 'post':await post();break
 case 'permalink':share();break
 case 'copyexhibit':await copy(location.origin+'/#exhibit/'+current.id,'已复制这件展品的链接。');break
 case 'backup':copy(JSON.stringify(receipt),'凭证已复制，切勿公开分享。');break
 case 'withdraw':confirmWithdraw(false);break
 case 'restore':confirmWithdraw(true);break
 case 'takeDown':await takeDown();break
 case 'report':popup('举报作品',line('确认将这件作品标记给展厅管理员审核？')+btn('flag','确认举报','primary'));break
 case 'flag':await api('POST','/report',{id:current.id});close();toast('已提交举报。');break
 case 'about':popup('关于蝶笺','<p>Wingletter 是一间开放源码的数字标本室。每件作品都可以完整、残缺，或者被另一种材料补好。</p>'+line('「微距」与艺术图样为 AI 创作，带学名的蝶种是独立绘制的物种插画，均不作物种鉴定。我的作品和草稿保留在当前浏览器。展厅只接收你确认上传的作品。')+'<a class="button primary" href="/LICENSE.txt">查看开源许可 · MIT</a>');break
 }
}
async function route(){
 const sample=location.hash.slice(1)
 if(sample==='mine')return vault()
 if(sample.startsWith('mine/')){
   let record
   try{record=storage().find(e=>encodeURIComponent(e.id)===sample.slice(5))}catch{}
   if(record)return show({...record,source:'mine'})
   vault();toast('这件作品不在当前浏览器中，请打开原赠礼链接或导入配方。');return
 }
 if(sample==='open'){
   history.replaceState(history.state,'',location.pathname+location.search)
   home()
   return handle('file')
 }
 if(sample==='gift'||sample.startsWith('gift/')){
   const hash=location.hash,rev=revision
   try{
     const gift=await openViewer(hash)
     if(rev!==revision||hash!==location.hash)return
     return show(receiveGift(local,gift))
   }catch(err){
     if(rev!==revision||hash!==location.hash)return
     navigate('loading','<div class="empty"><div><h2>还没能拆开这封蝶笺</h2><p>'+html(err.message)+'</p>'+btn('file','粘贴完整回信','primary','mail')+'<p><a href="/gift">重新邀请小机</a></p></div></div>')
     return
   }
 }
 if(sample==='gallery')return gallery()
 if(sample==='wall')return gallery('all',true)
 if(sample==='meanings')return home(false,true)
 if(sample==='workbench'){
   history.replaceState(history.state,'',location.pathname+location.search)
   return home(true)
 }
 if(Object.hasOwn(studies,sample))return show({piece:studies[sample],source:'sample'})
 if(sample==='prism')return show({piece:prismStudy,source:'sample'})
 if(location.hash==='#pave')return show({piece:jewelStudy,source:'sample'})
 const match=location.hash.match(/^#exhibit\/([a-f0-9-]{36})$/)
 if(match){
  navigate('loading',busy())
  try{
   const res=await api('GET','?id='+match[1])
   if(view!=='loading')return
   if(res.entries[0])return show({...res.entries[0],source:'gallery'})
   home();toast('这件作品已不在展厅。')
  }catch{home();toast('暂时无法载入展品。')}
 }else home()
}
async function start(){
 const fontLink=document.getElementById("letterfont")||document.createElement("link");fontLink.rel="stylesheet";fontLink.href="https://fonts.googleapis.com/css2?family=Ma+Shan+Zheng&display=swap";fontLink.media="all";document.head.appendChild(fontLink)
 mount()
 $('#content').innerHTML=busy()
 try{if(!['#gallery','#wall'].includes(location.hash))await preload()}
 catch{$('#content').innerHTML='<div class="empty">图鉴载入失败，请检查网络后重试。'+btn('retry','重试')+'</div>';$('[data-action="retry"]').onclick=()=>location.reload();return}
 decorate($('.mast'))
 root.addEventListener('click',e=>{
  const b=e.target.closest('[data-action]');if(!b||b.disabled)return
  handle(b.dataset.action).catch(err=>feedback(err.message||'操作未完成，请重试。'))
 })
 window.addEventListener('hashchange',route)
 window.addEventListener('storage',e=>{
  if(view==='vault'&&e.key==='wl.vault'&&!$('#dialog').open)vault(shelfFilter)
 })
 await route()
 document.fonts?.addEventListener('loadingdone',()=>{fontVersion++;if(activePiece)flipped?drawBack():prewarm()})
}
start()
