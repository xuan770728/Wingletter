import {moonwater} from './moonwater.mjs'
import {projectLockets} from './lockets.mjs'
import {composeRoom,position,visibleIndices,clamp,wrap,offset,release} from './orbit.mjs'
import {curate} from './exhibition.mjs'

const filters={all:'大家的蝶',samples:'馆藏示例',own:'我送展的'}
const glyph=(d,w=22)=>'<svg width="'+w+'" height="'+w+'" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.25" fill="none" aria-hidden="true"><path d="'+d+'"/></svg>'
const direction=glyph('M21 12H2m8-7-8 7 8 7',30)
const command=(k,label,inside=label)=>'<button data-moon="'+k+'" type="button" aria-label="'+label+'">'+inside+'</button>'
export function nocturneHTML(mode){
 return '<section class="nocturne" aria-label="月下蝶室">'+
 '<div class="sky-court" tabindex="0" role="group" aria-label="左右滑动换展品，上下拖动改变视角，点蝶走近">'+
 '<div class="orangery"></div><div class="moonbeam"></div><canvas class="lagoon" aria-hidden="true"></canvas><div class="airdust" aria-hidden="true">'+('<i></i>'.repeat(3))+'</div><canvas class="moon-plate" aria-hidden="true" width="1" height="1"></canvas><div class="orrery"></div></div>'+
 '<header class="moon-top"><button data-action="home" aria-label="返回制作台">'+glyph('M16 4 8 12l8 8',18)+'制作台</button>'+
 '<div class="moon-brand">月下蝶室<i>Nocturne</i></div>'+
 '<div class="moon-nav"><button data-moon="menu" aria-controls="moon-menu" aria-expanded="false">'+filters[mode]+glyph('M5 9l7 7 7-7',14)+'</button>'+
 '<button data-action="wall" aria-label="切换到展墙总览">'+glyph('M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',17)+'展墙</button></div></header>'+
 '<div id="moon-menu" hidden>'+Object.entries(filters).map(([k,v])=>'<button data-action="'+(k==='all'?'gallery':k)+'" aria-pressed="'+(mode===k)+'">'+v+'</button>').join('')+
 '<button data-action="vault">从我的作品送展 ↗</button>'+(mode==='own'?'<button data-action="restore">凭证撤展</button>':'')+'</div>'+
 '<div class="moon-status" role="status">正在布展…</div>'+
 '<div class="night-label" hidden><div class="moon-step">'+command('prev','上一件',direction)+'<button data-moon="closer" class="titleplate"><span class="moon-no"></span><b></b><small></small></button>'+command('next','下一件',direction)+'</div>'+
 '<div class="moon-tips">滑动换展品　·　点蝶走近</div><div class="moon-zoom" hidden>'+command('out','退回全景','‹　全景')+command('take','取下观赏','取下观赏　↗')+'</div></div></section>'
}

const sceneOrder=[26,27,2,28,25,1,3,9,18,12,14,20,16,6,13,22,8,23,19,5,11,15,4,10,21,0,7,17,24]
const number=n=>String(n).padStart(2,'0')
const reduce=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches
export function night(el,{mode,samples,getPage,paint,inspect}){
 const $=s=>el.querySelector(s),stage=$('.sky-court'),wall=$('.orrery'),floor=moonwater($('.lagoon'))
 const rest=$('.night-label'),label=$('.titleplate'),menu=$('#moon-menu'),status=$('.moon-status')
 const sky=$('.orangery'),mist=$('.moonbeam'),zoomBar=$('.moon-zoom')
 const works=[],nodes=new Map(),source=samples.slice().sort((a,b)=>sceneOrder.indexOf(samples.indexOf(a))-sceneOrder.indexOf(samples.indexOf(b)))
 let alive=true,model,cursor=null,fetching=false,offline=false
 let p=0,target=0,lean=0,lift=0,roll=0,tip=0,drag=null,animation=0,last=0,zoom=0,near=false,caption=-1,blocked=0
 const current=()=>wrap(Math.round(p),works.length)
 const quiet=reduce()
 const tones=['#87ceff','#d5b8bc','#e8d9ba','#f0c58e','#97cfb3','#b4abff']
 const projector=projectLockets($('.moon-plate'),request)
 let held=false,jobs=Promise.resolve(),detail=null
 const releaseSurface=c=>{if(c?.getContext)c.width=c.height=1}
 function lower(){
  if(detail){
   const {node,canvas}=detail
   node.pic=node.small;node.tried=false
   releaseSurface(canvas)
   detail=null
  }
 }
 function detach(node){
  if(detail?.node===node)lower()
  releaseSurface(node.small);releaseSurface(node.shadow)
  node.pending?.removeAttribute('src')
  node.pic=node.small=node.shadow=node.pending=null
  node.b.remove()
 }
 function clear(){
  for(const node of nodes.values())detach(node)
  nodes.clear()
 }
 // Limit expensive visitor recipes to one at a time and discard superseded
 // work before allocating a backing store. Only one approaching print can
 // ever hold a second, high-resolution copy.
 const make=i=>{
  const b=document.createElement('button'),entry=works[i]
  b.className='locket';b.dataset.item=i;b.type='button'
  b.setAttribute('aria-label','走近《'+entry.piece.title+'》 · '+entry.author)
  const node={b,pic:null,small:null,pending:null,shadow:null,fit:.45,job:false}
  nodes.set(i,node);wall.append(b)
  const valid=()=>alive&&nodes.get(i)===node
  const commit=im=>{
   if(!valid())return
   node.pic=node.small=im
   try{projector.mount(node,im)}catch{}
   request()
  }
  const print=(sharp=false)=>{
   const active=()=>valid()&&(!sharp||!held&&near&&i===current())
   if(sharp)node.job=true
   jobs=jobs.then(async()=>{
    let sheet
    try{
     if(!active())return
     sheet=document.createElement('canvas')
     sheet.width=sheet.height=sharp?768:388
     await paint(sheet,entry,active)
     if(!active())return
     if(sharp){
      lower();detail={node,canvas:sheet};node.pic=sheet
      request()
     }else commit(sheet)
     sheet=null
    }catch{
     if(active()&&!node.pic){b.classList.add('miss');request()}
    }finally{
     releaseSurface(sheet)
     if(sharp)node.job=false
    }
   })
  }
  const idx=samples.indexOf(entry)
  if(idx>=0){
   const img=node.pending=new Image()
   img.onload=()=>{node.pending=null;commit(img)}
   img.onerror=()=>{node.pending=null;if(valid())print()}
   img.src='/art/hang/'+idx+'.webp'
  }else print()
  node.enlarge=()=>{
   if(node.job||!node.pic||detail?.node===node||node.tried)return
   node.tried=true;print(true)
  }
  return node
 }
 function announce(){
  const i=current(),e=works[i]
  if(!e)return
  caption=i
  label.querySelector('b').textContent=e.piece.title||'无题'
  label.querySelector('small').textContent=e.author+(e.source!=='sample'&&!e.showBack?' · 仅正面':'')
  label.querySelector('.moon-no').textContent='N°  '+number(i+1)+'   /   '+number(works.length)+(cursor?'⁺':'')
  label.setAttribute('aria-label',(near?'取下观赏':'走近')+'《'+e.piece.title+'》')
  rest.hidden=false
  escalate(i)
  for(const b of el.querySelectorAll('.moon-step>button:not(.titleplate)'))b.disabled=works.length<2
 }
 function escalate(i){
  if(cursor&&!offline&&!fetching&&i>=works.length-5)more()
 }
 function draw(){
  if(!alive||held||!model)return
  const {w,h}=model
  const keep=new Set(),glows=[],planes=[]
  if(detail&&(!near||detail.node!==nodes.get(current())))lower()
  const visible=visibleIndices(p,works.length)
  for(const {index:i,u} of visible){
   const anchor=position(model,u,zoom,lean,lift)
   if(anchor.opacity<.005||anchor.x+anchor.diameter<0||anchor.x-anchor.diameter>w)continue
   const {x,y,depth,diameter:width}=anchor
   const node=nodes.get(i)||make(i)
   keep.add(i)
   const {b}=node
   anchor.twist=Math.sin(u*1.7)*4+lean*2
   anchor.node=node;planes.push(anchor)
   const size=Math.max(32,width)
   b.style.left=(x-size/2)+'px';b.style.top=(y-size/2)+'px'
   b.style.width=b.style.height=size+'px'
   b.style.zIndex=String(Math.floor(100+depth*600))
   const isLead=i===current()
   b.tabIndex=isLead?0:-1
   if(near&&isLead&&!b.classList.contains('close')){
    b.classList.add('close');b.setAttribute('aria-label','取下观赏《'+works[i].piece.title+'》')
   }else if((!near||!isLead)&&b.classList.contains('close')){
    b.classList.remove('close');b.setAttribute('aria-label','走近《'+works[i].piece.title+'》')
   }
   if(near&&zoom>.92&&isLead&&Math.abs(u)<.05&&!drag&&width>425)node.enlarge()
   glows.push({x,y,size:width,depth,color:tones[i%tones.length]})
  }
  for(const [i,node] of nodes)if(!keep.has(i)){detach(node);nodes.delete(i)}
  const flat=!projector.paint(planes)
  wall.classList.toggle('flat',flat)
  if(flat)for(const {node} of planes){
   if(node.pic&&node.pic.parentNode!==node.b)node.b.replaceChildren(node.pic)
  }
  floor.set(glows)
  const wind=Math.sin(p*.43)*.013+lean*.024
  sky.style.transform='translate3d('+wind*w+'px,'+lift*h*.025+'px,0) scale('+(1.035+zoom*.163)+')'
  mist.style.transform='translateX('+(wind*1.4*w)+'px)'
  if(caption!==current())announce()
 }
 function request(){if(!animation&&alive)animation=requestAnimationFrame(step)}
 function step(time){
  animation=0
  const dt=Math.min(46,Math.max(7,time-(last||time-17)));last=time
  const ease=(a,b,s)=>quiet||Math.abs(a-b)<.0005?b:b+(a-b)*Math.exp(-dt/s)
  if(!drag){
   p=ease(p,target,112)
   lean=ease(lean,roll,180)
   lift=ease(lift,tip,165)
  }
  zoom=ease(zoom,near?1:0,192)
  draw()
  if(zoom!==+near||!drag&&(p!==target||lean!==roll||lift!==tip))request()
  else last=0
 }
 function resize(){
  if(!alive)return
  model=composeRoom(stage.clientWidth,stage.clientHeight)
  projector.resize(model.w,model.h)
  request()
 }
 function moveCamera(next,focus=false){
  if(!works.length)return
  near=focus;target=next;drag=null;tip=roll=0
  zoomBar.hidden=!near;$('.moon-tips').hidden=near
  el.classList.toggle('nearby',near)
  caption=-1
  floor.ripple(model.w*.5,model.h*.89)
  request()
 }
 function take(){
  if(!works.length)return
  const i=current(),b=nodes.get(i)?.b
  if(!b)return
  const rect=b.getBoundingClientRect()
  held=true;lower();floor.pause(true)
  function resume(){
   if(!alive)return
   held=false;floor.pause(false);request();stage.focus({preventScroll:true})
  }
  try{inspect(works[i],rect,resume)}catch(err){resume();throw err}
 }
 const setMenu=open=>{menu.hidden=!open;$('[data-moon="menu"]').setAttribute('aria-expanded',String(open))}
 function click(e){
  if(e.detail&&performance.now()<blocked&&stage.contains(e.target))return
  const b=e.target.closest('button'),a=b?.dataset.moon
  if(a==='menu')return setMenu(menu.hidden)
  setMenu(false)
  if(a==='retry')return more()
  if(!works.length)return
  if(b?.hasAttribute('data-item')){
   const i=+b.dataset.item
   if(near&&i===current())take()
   else moveCamera(Math.round(p+offset(i,p,works.length)),true)
   return
  }
  switch(a){
   case 'out':moveCamera(target);return
   case 'take':take();return
   case 'closer':near?take():moveCamera(target,true);return
   case 'prev':moveCamera(target-1,near);return
   case 'next':moveCamera(target+1,near);return
  }
  if(stage.contains(e.target)&&near)moveCamera(target)
 }
 function down(e){
  if(e.isPrimary===false||e.button!==0||drag)return
  if(!menu.hidden){setMenu(false);blocked=performance.now()+420;return}
  blocked=0
  const r=stage.getBoundingClientRect()
  floor.ripple(e.clientX-r.left,e.clientY-r.top)
  if(!works.length)return
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,from:p,lean,lift,start:Math.round(p),last:e.clientX,t:e.timeStamp,speed:0,moved:false}
 }
 function move(e){
  if(!drag||e.pointerId!==drag.id)return
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y
  if(!drag.moved){
   if(Math.hypot(dx,dy)<5)return
   drag.moved=true
   try{stage.setPointerCapture(e.pointerId)}catch{}
  }
  const span=clamp(model.w*.32,135,375),dt=Math.max(5,e.timeStamp-drag.t)
  drag.speed=drag.speed*.35+.65*(drag.last-e.clientX)/span/dt
  drag.t=e.timeStamp;drag.last=e.clientX
  if(!near&&works.length>1)p=drag.from-dx/span
  lean=clamp(drag.lean+dx/span,-1,1)
  lift=clamp(drag.lift+dy/(model.h*.25),-1,1)
  request()
 }
 function up(e){
  if(!drag||e.pointerId!==drag.id)return
  const d=drag;drag=null
  if(d.moved){
   blocked=performance.now()+450
   if(!near&&works.length>1){
    target=release(p,e.timeStamp-d.t<90?d.speed:0,d.start)
   }
   roll=near?lean:lean*.18;tip=near?lift:lift*.43
  }
  request()
 }
 function key(e){
  if(document.querySelector('dialog[open]')||e.ctrlKey||e.altKey||e.metaKey)return
  if(e.key==='Escape'){if(!menu.hidden)setMenu(false);else if(near)moveCamera(target);return}
  if(!menu.hidden)return
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
   e.preventDefault();moveCamera(target+(e.key==='ArrowLeft'?-1:1),near)
  }
  if(e.target===stage&&e.key==='Enter'){e.preventDefault();near?take():moveCamera(target,true)}
 }
 async function more(){
  if(!alive||fetching)return
  fetching=true
  try{
   const items=[]
   let after=cursor
   const seen=new Set()
   do{
    const result=mode==='samples'?{records:source,next:null}:await getPage(after)
    if(!alive)return
    items.push(...result.records)
    seen.add(after)
    if(result.next&&seen.has(result.next))throw Error('展厅记录正在变化')
    after=result.next||null
   }while(after&&items.length<24)
   if(!cursor){
    works.splice(0,works.length,...curate(items,source,mode));p=target=0
    clear()
   }else{
    const old=works.length,ids=new Set(works.map(e=>e.id))
    works.push(...items.filter(r=>!ids.has(r.id)))
    const shift=Math.floor(p/old)*old
    p-=shift;target-=shift
    if(drag) {drag.from-=shift;drag.start-=shift}
   }
   cursor=after;offline=false
   status.hidden=!!works.length
   if(!works.length)status.innerHTML='还没有送展的作品。<button data-action="vault">去我的作品挑一只 ↗</button>'
  }catch{
   if(!alive)return
   offline=true
   if(!works.length&&mode==='all')works.push(...source)
   status.hidden=false
   status.innerHTML=(works.length?(works.every(e=>e.source==='sample')?'目前仅显示馆藏。':'当前仅显示已载入的展品。'):'暂时无法连接展厅。')+command('retry','重新连接')
  }finally{
   fetching=false
   caption=-1;request()
  }
 }
 const observer=new ResizeObserver(resize);observer.observe(stage)
 stage.addEventListener('pointerdown',down)
 window.addEventListener('pointermove',move)
 window.addEventListener('pointerup',up)
 window.addEventListener('pointercancel',up)
 window.addEventListener('keydown',key)
 el.addEventListener('click',click)
 resize();more()
 return ()=>{
  alive=false;cancelAnimationFrame(animation);observer.disconnect();floor.destroy()
  window.removeEventListener('pointermove',move)
  window.removeEventListener('pointerup',up)
  window.removeEventListener('pointercancel',up)
  window.removeEventListener('keydown',key)
  stage.removeEventListener('pointerdown',down)
  el.removeEventListener('click',click);clear();projector.destroy()
 }
}
