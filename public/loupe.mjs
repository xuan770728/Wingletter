// One full-resolution impression, no re-paint during a gesture. Offsets are
// relative to the centre of the viewport, also in rotated phone layouts.
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
export function magnify(old,finger,to,factor,side,viewport){
 const z=clamp(old.z*factor,1,6),k=z/old.z
 function axis(id,size){
  const r=Math.min((z-1)*side*.5,Math.max(size*.18,(z*side-size)/2+Math.min(110,size*.18)))
  return clamp(to[id]-(finger[id]-old[id])*k,-r,r)
 }
 return {z,x:axis('x',viewport.w),y:axis('y',viewport.h)}
}
// The four reticle corners are 87% of the fitted side apart. Limit the
// result to real pixels even at 6x and at extreme pan positions.
export function captureArea(state,size,pixels){
 const side=Math.round(pixels*.87/state.z)
 const low=v=>clamp(Math.round(pixels*(.5-v/(size*state.z))-side/2),0,pixels-side)
 return {x:low(state.x),y:low(state.y),side}
}
const origin={x:0,y:0,z:1}
export function loupe(root,art,face,onSave){
 const d=document.createElement('dialog')
 d.className='loupe';d.setAttribute('aria-label','微距查看'+face)
 d.innerHTML='<div class="loupe-field"></div><div class="optics-head"><button type="button" autofocus>‹　返回</button><span>'+face+'</span>'+
 (onSave?'<button type="button">留影 ↗</button>':'<span></span>')+'</div><div class="optics-foot"><span>双指缩放 · 单指移动</span><div><button type="button" aria-label="缩小">−</button><input type="range" aria-label="放大倍数" min="1" max="6" step=".05"><button type="button" aria-label="放大">＋</button><button type="button" aria-label="复原大小"></button></div></div>'
 const stage=d.firstChild
 const reticle=document.createElement('i')
 reticle.className='reticle'
 reticle.hidden=true
 reticle.setAttribute('aria-hidden','true')
 d.append(reticle)
 const slider=d.querySelector('input'),[back,save]=d.querySelectorAll('.optics-head button')
 const [less,more,ratio]=d.querySelectorAll('.optics-foot button')
 const contacts=new Map()
 let frame=0,state={...origin},size,w,h,lastTap=null,start
 art.setAttribute('aria-label',face);stage.append(art)
 root.append(d);d.showModal()
 function project(){
  frame=0
  art.style.transform='translate3d('+state.x+'px,'+state.y+'px,0) scale('+state.z+')'
  if(save&&face==='标本正面'){
   const aiming=state.z>=1.15
   if(aiming===reticle.hidden){
    reticle.hidden=!aiming
    save.textContent=aiming?'拍这里 ↗':'留影 ↗'
    d.querySelector('.optics-foot span').textContent=aiming?'移动标本取景 · 四角内为照片范围':'双指缩放 · 单指移动'
   }
  }
  slider.value=state.z
  ratio.textContent=Number(state.z.toFixed(1))+'×'
 }
 function zoom(factor,focus=origin,dest=focus){
  state=magnify(state,focus,dest,factor,size,{w,h})
  if(!frame)frame=requestAnimationFrame(project)
 }
 function fit(){
  const next=art.offsetWidth
  if(!next||!stage.clientWidth||!stage.clientHeight)return
  if(w===stage.clientWidth&&h===stage.clientHeight&&size===next)return
  w=stage.clientWidth;h=stage.clientHeight
  if(size){
   const k=next/size
   state=magnify({...state,x:state.x*k,y:state.y*k},origin,origin,1,next,{w,h})
  }
  size=next
  reticle.style.width=size*.87+'px'
  contacts.clear();start=null;lastTap=null
  project()
 }
 const observer=new ResizeObserver(fit);observer.observe(stage);fit()
 function point(e){return {x:e.clientX-w/2,y:e.clientY-h/2}}
 function centre(){
  const [a,b]=contacts.values()
  return b?{x:(a.x+b.x)/2,y:(a.y+b.y)/2,r:Math.max(2,Math.hypot(a.x-b.x,a.y-b.y))}:{...a,r:1}
 }
 stage.onpointerdown=e=>{
  if(contacts.size>1||e.button!==0)return
  stage.setPointerCapture(e.pointerId)
  const p=point(e)
  contacts.set(e.pointerId,p)
  start=contacts.size===1?{...p,t:e.timeStamp}:null
  if(!start)lastTap=null
 }
 stage.onpointermove=e=>{
  if(!contacts.has(e.pointerId))return
  const prev=centre(),p=point(e);contacts.set(e.pointerId,p)
  const next=centre()
  if(start&&Math.hypot(p.x-start.x,p.y-start.y)>7)start=null
  zoom(next.r/prev.r,prev,next)
 }
 stage.onlostpointercapture=stage.onpointercancel=stage.onpointerup=e=>{
  if(!contacts.delete(e.pointerId))return
  if(e.type==='pointerup'&&start&&e.timeStamp-start.t<280){
   if(lastTap&&e.timeStamp-lastTap.t<335&&Math.hypot(start.x-lastTap.x,start.y-lastTap.y)<30){
    zoom(state.z>1.2?1/state.z:2.8/state.z,start)
    lastTap=null
   }else lastTap=start
  }
  start=null
 }
 stage.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-clamp(e.deltaY,-160,160)*.004),point(e))},{passive:false})
 slider.oninput=()=>zoom(slider.value/state.z)
 less.onclick=()=>zoom(1/1.45);more.onclick=()=>zoom(1.45)
 ratio.onclick=()=>zoom(1/state.z)
 d.onkeydown=e=>{
  if(e.target===slider)return
  if(['+','=','-','0'].includes(e.key)){
   e.preventDefault();zoom(e.key==='0'?1/state.z:e.key==='-'?1/1.45:1.45)
  }
  if(e.key.startsWith('Arrow')){
   e.preventDefault();zoom(1,origin,{x:e.key==='ArrowLeft'?70:e.key==='ArrowRight'?-70:0,y:e.key==='ArrowUp'?70:e.key==='ArrowDown'?-70:0})
  }
 }
 back.onclick=()=>d.close()
 if(save)save.onclick=()=>onSave(reticle.hidden?null:captureArea(state,size,art.width))
 d.onclose=()=>{observer.disconnect();cancelAnimationFrame(frame);art.width=art.height=1;d.remove()}
}
