import {capacity,hang,installation,boxContents,mountPrint} from './vitrine.mjs'
export {capacity,hang,lens} from './vitrine.mjs'
const num=n=>String(n).padStart(2,'0')
// All public pages are real submissions. Only the first, underfilled room may
// borrow the small, explicitly labelled permanent collection.
export function curate(records,samples,mode){
 if(mode!=='all'||records.length>=capacity)return records
 const ids=new Set(records.map(e=>e.piece.title+'|'+e.piece.species))
 const other=samples.filter(e=>!ids.has(e.piece.title+'|'+e.piece.species))
 return records.length?[...records,...other.slice(0,capacity-records.length)]:other
}
const arrow=(dir)=>'<svg width="28" height="18" viewBox="0 0 28 18" fill="none" aria-hidden="true" style="transform:scaleX('+dir+')"><path d="M2 9h23m-7-7 7 7-7 7" stroke="currentColor" stroke-width="1.25"/></svg>'
const control=(id,label,inner=label)=>'<button type="button" data-walk="'+id+'" aria-label="'+label+'">'+inner+'</button>'
export const galleryHTML=mode=>'<section class="museum" aria-label="蝶笺 · 蝴蝶森林">'+
 '<div class="museum-filter"><div>'+['all','samples','own'].map((id,i)=>'<button data-action="'+(id==='all'?'all-wall':id)+'" aria-pressed="'+(mode===id)+'">'+['大家的蝶','馆藏示例','我送展的'][i]+'</button>').join('')+'</div>'+
 '<button data-action="night">月下蝶室 ↗</button>'+'</div>'+
 '<div class="room-window"><div class="room-set"><div class="room-light"></div><div class="floor"></div><div class="rig"></div><div class="salon"></div></div></div><div class="room-info"><div class="wall-notice" role="status">正在布展…</div></div>'+
 '<div class="walkway"><div class="wall-rest">'+control('previous','上一面墙',arrow(-1))+'<div aria-live="polite"><div class="wall-count"></div><div class="wall-hint"></div></div>'+control('next','下一面墙',arrow(1))+'</div>'+
 '<div class="wall-focus" hidden>'+control('return','退回全景','‹ 全景')+'<div aria-live="polite"><b></b><small></small></div>'+control('take','放大观赏','放大观赏 ↗')+'</div></div></section>'
const tick=()=>new Promise(resolve=>requestAnimationFrame(resolve))
const release=canvas=>{if(canvas?.getContext)canvas.width=canvas.height=1}
export function exhibit(el,{mode,samples,getPage,paint,inspect}){
 const $=s=>el.querySelector(s),room=$('.room-window'),stage=$('.room-set'),wall=$('.salon'),notice=$('.wall-notice')
 const rest=$('.wall-rest'),focus=$('.wall-focus'),back=$('[data-walk=previous]'),forward=$('[data-walk=next]')
 let page=0,items=[],all=[],selected=-1,positions=[],renderId=0,alive=true,loading=false,offline=false,cursor=null
 const project=installation(room,stage,wall)
 const refresh=()=>{
  positions=hang(items.length,room.clientWidth,room.clientHeight)
  project.layout(positions)
  project.aim(selected)
 }
 const resizeWall=()=>{if(alive)refresh()}
 const resize=new ResizeObserver(resizeWall)
 resize.observe(room)
 // Swap in the owner's full-resolution recipe after the first tap. Keep
 // at most one detail surface in use, also on phones with a high DPR.
 let zoomTicket=0,detail=null,printSize=396
 const clearWall=()=>{
  renderId++;zoomTicket++;detail=null
  for(const box of wall.children){
   release(box.small);box.small=null
   box.querySelectorAll('canvas').forEach(release)
  }
  wall.replaceChildren()
 }
 const sharpen=(i,e)=>{
  const id=++zoomTicket,box=wall.children[i]
  if(detail){
   delete detail.dataset.sharp
   if(detail.isConnected&&detail.small)mountPrint(detail,detail.small,printSize)
   detail=null
  }
  if(!e||!box)return
  const active=()=>alive&&id===zoomTicket&&box.isConnected
  tick().then(tick).then(async()=>{
   if(!active())return
   const close=document.createElement('canvas')
   try{
    close.width=close.height=768
    await paint(close,e,active)
    if(!active())return
    mountPrint(box,close)
    box.dataset.sharp='1'
    detail=box
   }finally{release(close)}
  }).catch(()=>{}) // If offline, retain the existing small print.
 }
 const focusOn=i=>{
  selected=i
  const e=items[i]
  rest.hidden=!!e;focus.hidden=!e
  stage.classList.toggle('near',!!e)
  Array.from(wall.children).forEach((b,index)=>{
   b.setAttribute('aria-pressed',String(index===i))
   b.setAttribute('aria-label',(index===i?'放大观赏':'靠近')+'《'+items[index].piece.title+'》 · '+items[index].author)
  })
  sharpen(i,e)
  if(e){
   focus.querySelector('b').textContent=e.piece.title
   focus.querySelector('small').textContent=e.author+(e.source==='sample'?'':' · '+(e.showBack?'双面':'仅正面'))
  }
  project.aim(i)
 }
 const take=i=>{
  if(!items[i])return
  const box=wall.children[i]
  const rect=box.getBoundingClientRect()
  if(i!==selected)focusOn(i)
  inspect(items[i],rect,()=>{if(alive)box.focus({preventScroll:true})})
 }
 const display=()=>{
  const roster=curate(all,samples,mode),start=capacity*page
  items=roster.slice(start,start+capacity)
  clearWall()
  const only=roster.length<=capacity&&!cursor
  back.setAttribute('aria-label',only?'向左看':'上一面墙')
  forward.setAttribute('aria-label',only?'向右看':'下一面墙')
  rest.classList.toggle('orbit-only',only)
  const batch=renderId
  back.disabled=!only&&page===0
  forward.disabled=!only&&!cursor&&start+items.length>=roster.length
  notice.hidden=!!items.length&&!offline
  if(offline){
   notice.innerHTML=(items.length?'暂时离线，正在展出馆藏。':'展厅暂时未连接。')+control('retry','重新连接')
  }else if(!items.length){
   notice.innerHTML='这台设备还没有在展的作品。<button data-action="vault">去我的作品选一只</button>'
  }
  const borrowed=items.filter(e=>e.source==='sample').length
  const collection=borrowed===items.length?'馆藏示例':borrowed?'访客作品 '+(items.length-borrowed)+' · 馆藏 '+borrowed:'访客作品'
  $('.wall-count').textContent=items.length?'蝴蝶森林　·　'+collection+(only?'':'　'+num(page+1)+' / '+num(Math.ceil(roster.length/capacity))+(cursor?'⁺':'')):'我的展墙'
  $('.wall-hint').textContent=items.length?'拖动环看　·　轻点走近　·　再点取下':'署名送展后，作品会出现在这里'
  items.forEach((e,i)=>{
   const b=document.createElement('button')
   b.className='wall-piece';b.dataset.at=i
   b.innerHTML=boxContents
   wall.append(b)
  })
  refresh();focusOn(-1)
  // Keep full resolution for the piece being inspected. Use the projected
  // size of a single cube to budget the other 23 pairs of wing surfaces.
  printSize=Math.min(396,Math.max(192,Math.ceil((positions[0]?.size||100)*3)))
  const active=()=>alive&&batch===renderId
  const compose=async(node,entry)=>{
   if(!active())return
   const cnv=document.createElement('canvas')
   try{
    cnv.width=cnv.height=printSize
    await paint(cnv,entry,active)
    if(active()){
     node.small=cnv
     if(!node.dataset.sharp)mountPrint(node,cnv)
    }
   }catch{if(active())node.classList.add('lost')}
   finally{if(node.small!==cnv)release(cnv)}
  }
  // Visitor recipes and missing prints share one queue for atlas decoding.
  let queue=Promise.resolve()
  const enqueue=(node,entry)=>{
   queue=queue.then(async()=>{
    if(!active())return
    await tick()
    await compose(node,entry)
   })
  }
  for(const node of wall.children){
   const entry=items[+node.dataset.at],index=samples.indexOf(entry)
   if(index<0){
    enqueue(node,entry)
    continue
   }
   const im=new Image()
   im.src='/art/hang/'+(entry.print??index)+'.webp'
   im.decode().then(()=>{
    if(!active())return
    node.small=im
    if(!node.dataset.sharp)mountPrint(node,im,printSize)
   }).catch(()=>enqueue(node,entry))
  }
 }
 const load=async(next=false)=>{
  if(loading||!alive)return
  loading=true
  if(next){notice.hidden=false;notice.textContent='正在布展…'}
  try{
   const res=mode==='samples'?{records:samples}:await getPage(next?cursor:null)
   while(res.records.length<capacity&&res.next&&alive){
    const continuation=await getPage(res.next)
    if(continuation.next===res.next)throw Error('展墙次序已改变')
    res.records.push(...continuation.records)
    res.next=continuation.next
   }
   if(!alive)return
   offline=false
   if(!next)all=[]
   const ids=new Set(all.map(e=>e.id))
   for(const e of res.records)if(!e.id||!ids.has(e.id)){all.push(e);ids.add(e.id)}
   cursor=res.next||null
   if(next&&all.length>(page+1)*capacity)page++
   display()
  }catch{
   if(!alive)return
   if(next){notice.hidden=false;notice.innerHTML='暂时无法布展。'+control('retryNext','重试')}
   else{offline=true;all=[];cursor=null;page=0;display()}
  }finally{loading=false}
 }
 const change=async dir=>{
  if(loading)return
  if(rest.classList.contains('orbit-only'))return project.clickArrow(dir)
  const requested=page+dir
  if(requested<0)return
  // A partial page is filled before entering it so no work is ever skipped.
  if(dir>0&&cursor&&all.length<(requested+1)*capacity)return load(true)
  if(requested*capacity>=curate(all,samples,mode).length)return
  page=requested;display()
 }
 const click=ev=>{
  let b=ev.target.closest('button')
  // Treat the entire projected cube as a target, including the bevel and
  // the narrow gaps between translucent surfaces on the compositor.
  if(!b&&room.contains(ev.target)&&ev.detail){
   let near=Infinity
   for(const candidate of wall.children){
    const r=candidate.getBoundingClientRect()
    const dx=Math.abs(r.left+r.width/2-ev.clientX)/Math.max(22,r.width*.59)
    const dy=Math.abs(r.top+r.height/2-ev.clientY)/Math.max(22,r.height*.57)
    if(dx<=1&&dy<=1&&dx+dy<near){near=dx+dy;b=candidate}
   }
  }
  if(!b){if(room.contains(ev.target)&&selected!==-1)focusOn(-1);return}
  if(b.hasAttribute('data-at')){
   const i=Number(b.dataset.at)
   if(selected!==i)focusOn(i)
   else take(i)
   return
  }
  switch(b.dataset.walk){
   case 'previous':change(-1);break
   case 'next':change(1);break
   case 'return':focusOn(-1);break
   case 'take':take(selected);break
   case 'retry':load();break
   case 'retryNext':load(true);break
  }
 }
 const keys=ev=>{
  if(document.querySelector('dialog[open]')||ev.altKey||ev.ctrlKey||ev.metaKey)return
  if(ev.key==='Escape'&&selected!==-1){focusOn(-1);return}
  if(!['ArrowLeft','ArrowRight'].includes(ev.key))return
  ev.preventDefault()
  const dir=ev.key==='ArrowRight'?1:-1
  if(selected===-1)change(dir)
  else{
   const next=(selected+dir+items.length)%items.length
   focusOn(next);wall.children[next].focus({preventScroll:true})
  }
 }
 el.addEventListener('click',click)
 window.addEventListener('keydown',keys)
 refresh();load()
 return ()=>{alive=false;project.destroy();resize.disconnect();clearWall();el.removeEventListener('click',click);window.removeEventListener('keydown',keys)}
}
