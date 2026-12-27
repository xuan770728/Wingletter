import {drawParts} from './paint.mjs'

// A half-wing is nearly as tall as the whole butterfly. Fitting just its
// bounds would pan by a few pixels without revealing any extra detail.
export function detailFrame({w,h,fit}, {x0,x1,y0,y1}, row){
 const aimed=!!row
 const fill=Math.min((w-30)/(x1-x0+40),(h-108)/(y1-y0+18))/fit
 const scale=aimed?Math.min(4,Math.max(1.85,Math.min(w,h)*.16/(fit*row[3]))):Math.min(4,Math.max(1.65,fill))
 return {scale,cx:aimed?row[1]:(x0+x1)/2,cy:aimed?row[2]:(y0+y1)/2}
}

// Keep committed marks in wing coordinates. Only a new stroke suffix needs
// rasterisation. Selection and camera motion are compositor transforms.
export function splitLayers(length,selected,previous,dirty){
 const cut=selected<0?length:selected
 const top=selected<0?0:length-cut-1
 const rebuild=dirty||!previous||previous.cut>cut||
  (previous.cut!==cut&&(previous.top>0||top>0))||previous.top!==top
 return {cut,top,rebuild,from:rebuild?0:previous.cut}
}

const translate=(x,y)=>'translate3d('+x+'px,'+y+'px,0)'

// On small screens leave the body visible while bringing the torn edge
// closer to the middle of the hand. The 100% control still fits both wings.
export function openingFrame({w,h,fit},guide){
 const {x0,x1,y0,y1}=guide
 if(w>=560&&h>=420)return {scale:1,cx:480,cy:480}
 const width=Math.max(60,w-40),height=Math.max(60,h-84)
 const s=Math.min(1.48*fit,width/(x1-x0+28),height/(y1-y0+12))
 const scale=Math.max(1,s/fit),half=width/(2*fit*scale)
 const target=480+((x0+x1)/2-480)*.4
 const cx=Math.max(x1-half,Math.min(x0+half,target))
 return {scale,cx,cy:(y0+y1)/2}
}

// The two 960px layers remain available during pinches and brush strokes.
// After motion stops, spend extra pixels on the visible area only. Even at
// 10x the memory cost is bounded by screen area, not by the virtual board.
export function detailWindow({w,h,s,x,y,dpr=1},planes=1){
 if(!(s>0&&w>0&&h>0&&planes>0))return null
 const left=Math.max(0,Math.floor((-x-24)/s)),right=Math.min(960,Math.ceil((w-x+24)/s))
 const top=Math.max(0,Math.floor((-y-24)/s)),bottom=Math.min(960,Math.ceil((h-y+24)/s))
 if(right<=left||bottom<=top)return null
 const a=right-left,b=bottom-top
 const density=Math.min(s*Math.min(3,dpr),Math.sqrt(2350000/(planes*a*b)),2250/Math.max(a,b))
 if(density<1.16)return null
 return {left,right,top,bottom,density,width:Math.ceil(density*a),height:Math.ceil(density*b)}
}

function reuse(window,request,{w,h,x,y,s}){
 return window&&request&&window.density>=.91*request.density&&
  window.left<=Math.max(0,-x/s)&&window.right>=Math.min(960,(w-x)/s)&&
  window.top<=Math.max(0,-y/s)&&window.bottom>=Math.min(960,(h-y)/s)
}

function inFrame([,x,y,r],bounds){
 // Include the spread of a setting's shadow beyond the girdle.
 const pad=2*r+4
 return x+pad>=bounds.left&&x-pad<=bounds.right&&y+pad>=bounds.top&&y-pad<=bounds.bottom
}

export function mountBench(stage,base,mask,guide,stroke=drawParts){
 const view=stage.ownerDocument?.defaultView
 const node=(parent,tag,cls)=>{
   const el=document.createElement(tag)
   el.className=cls;parent.append(el)
   return el
 }
 const world=node(stage,'div','rr-world')
 const layer=(name,edge=960)=>{
   const c=node(world,'canvas',name)
   c.width=c.height=edge
   return c.getContext('2d')
 }
 base.className='rr-natural';guide.className='rr-ghost'
 world.append(base,guide)
 const ink=layer('rr-under'),fineInk=layer('rr-detail',1),actor=layer('rr-active',1)
 const cover=layer('rr-over'),fineCover=layer('rr-detail',1)
 const ring=node(stage,'div','rr-ring')
 node(ring,'i','rr-grip')
 let previous=null,actorKey='',lastRow=null,lastTransform='',lastRadius=0,lastCamera=''
 let timer=0,frame=0,finished=null,angleAtCapture=0,pose=''
 const stop=()=>{
   if(timer)view.clearTimeout(timer)
   if(frame)view.cancelAnimationFrame(frame)
   timer=frame=0
 }
 function move(a){
   const [kind,u,v,r,angle]=a
   const transform=kind.startsWith('~')?'none':translate(u,v)+' rotate('+(angle-angleAtCapture)+'deg) scale('+4*r/actor.canvas.width+') translate(-50%,-50%)'
   if(transform!==lastTransform){actor.canvas.style.transform=transform;lastTransform=transform}
 }
 function expose(a,dim){
   const [kind,u,v,r,angle,variant]=a
   if(actor.canvas.width!==dim)actor.canvas.width=actor.canvas.height=dim
   actor.clearRect(0,0,dim,dim)
   angleAtCapture=0
   if(kind.startsWith('~'))stroke(actor,[a],mask)
   else if(actor.setTransform){
     // Use the item's real coordinates and rotation. Substituting an
     // origin here changes both gemstone exposure and the cast shadow.
     const m=dim/(4*r)
     actor.setTransform(m,0,0,m,dim/2-m*u,dim/2-m*v)
     stroke(actor,[a],mask)
     actor.setTransform(1,0,0,1,0,0)
     angleAtCapture=angle
   }else stroke(actor,[[kind,dim/2,dim/2,dim/4,0,variant]])
   pose=a.join('/')
   lastRow=a
 }
 function mark(a,s,x,y,canMove){
   const [kind,u,v,r,angle,variant]=a
   const fabric=kind.startsWith('~')
   const key=fabric?'fabric':kind+'#'+variant
   if(key!==actorKey||fabric&&a!==lastRow){
     expose(a,fabric?960:kind.startsWith('@')?288:384)
     actorKey=key
   }
   move(a)
   const radius=Math.max(canMove?27:14,r*s+4)
   if(lastRadius!==radius){
     ring.style.width=ring.style.height=radius*2+'px'
     lastRadius=radius
   }
   ring.style.transform=translate(x+u*s-radius,y+v*s-radius)+' rotate('+angle+'deg)'
   ring.classList.toggle('moving',canMove)
 }
 function show(state,detail){
   const hide=(ctx,flag)=>{if(ctx.canvas.hidden!==flag)ctx.canvas.hidden=flag}
   hide(ink,detail||!state.cut)
   hide(cover,detail||!state.top)
   hide(fineInk,!detail||!state.cut)
   hide(fineCover,!detail||!state.top)
 }
 function refine(request,state,rows){
   const {width,height,density:m,left,top}=request
   const queue=[]
   function plane(ctx,start,end){
     if(start===end)return
     const tile=ctx.canvas
     if(tile.width!==width)tile.width=width
     if(tile.height!==height)tile.height=height
     tile.style.transform=translate(left,top)+' scale('+1/m+')'
     ctx.setTransform(1,0,0,1,0,0)
     ctx.clearRect(0,0,width,height)
     ctx.setTransform(m,0,0,m,-left*m,-top*m)
     let part=[],pixels=0
     for(let i=start;i<end;i++)if(inFrame(rows[i],request)){
       part.push(rows[i])
       // At high zoom one 500 px jewel costs more than dozens of tiny
       // seats. Yield between large pieces, batch the little ones.
       pixels+=(rows[i][3]*m*2)**2
       if(part.length===16||pixels>32000){queue.push([ctx,part]);part=[];pixels=0}
     }
     if(part.length)queue.push([ctx,part])
   }
   plane(fineInk,0,state.cut)
   plane(fineCover,rows.length-state.top,rows.length)
   let i=0
   function step(){
     frame=0
     const limit=performance.now()+4
     while(i<queue.length){
       const [ctx,marks]=queue[i++]
       stroke(ctx,marks,mask)
       if(performance.now()>limit&&i<queue.length){frame=view.requestAnimationFrame(step);return}
     }
     // Both parts of the stack switch together, with no half-drawn view.
     finished=request
     show(state,true)
   }
   step()
 }
 function present(input){
   const {rows,selected,dirty,s,x,y,showGuide,mode,dpr=1}=input
   stop()
   const camera=translate(x,y)+' scale('+s+')'
   if(camera!==lastCamera){world.style.transform=camera;lastCamera=camera}
   const state=splitLayers(rows.length,selected,previous,dirty)
   if(state.rebuild){
     ink.clearRect(0,0,960,960)
     if(previous?.top)cover.clearRect(0,0,960,960)
     if(state.top)stroke(cover,rows.slice(state.cut+1),mask)
     if(!state.top&&fineCover.canvas.width>1)fineCover.canvas.width=fineCover.canvas.height=1
     if(!state.cut&&fineInk.canvas.width>1)fineInk.canvas.width=fineInk.canvas.height=1
   }
   if(state.from<state.cut)stroke(ink,rows.slice(state.from,state.cut),mask)
   if(state.rebuild||state.from<state.cut)finished=null
   previous=state
   if(guide.hidden===showGuide)guide.hidden=!showGuide
   const a=rows[selected],visible=!!a&&mode!=='pan'
   if(actor.canvas.hidden===!!a)actor.canvas.hidden=!a
   if(ring.hidden===visible)ring.hidden=!visible
   if(a)mark(a,s,x,y,mode==='move')
   const request=detailWindow(input,Number(!!state.cut)+Number(!!state.top))
   if(!reuse(finished,request,input))finished=null
   show(state,!!finished)
   if(!view?.requestAnimationFrame)return
   const dim=a?Math.min(1152,Math.ceil(4*a[3]*s*dpr/96)*96):0
   const sharpen=a&&!a[0].startsWith('~')&&(pose!==a.join('/')||dim>actor.canvas.width)
   if(sharpen||request&&!finished){
     timer=view.setTimeout(()=>{
       timer=0
       if(sharpen){expose(a,Math.max(actor.canvas.width,dim));move(a)}
       if(request&&!finished)refine(request,state,rows)
     },94)
   }
 }
 present.dispose=()=>{
   stop()
   // Release backing stores immediately on iOS. The cached natural base
   // and cut guide belong to the species and are reused by the next visit.
   for(const ctx of [ink,actor,cover,fineInk,fineCover])ctx.canvas.width=ctx.canvas.height=1
 }
 return present
}
