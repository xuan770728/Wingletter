// A transient pair of raster layers for moving one sticker or scaling the
// specimen. The static layers preserve the original z order. The active image,
// including its shadow, is rasterized only once and transformed during a drag.
// Only the regular renderer is used after release and for saved artwork.
import {opening} from './casework.mjs'
import {laySpecimen} from './lift.mjs'
import {previewItem,previewWing,ground,previewLight,previewLabel} from './paint.mjs'
import {selectFrame} from './model.mjs'
import {mount} from './mounts.mjs'

export function deskPreview(p,index,pixels=720){
 const frame=selectFrame(p),ornate=frame.startsWith('salon'),edge=opening(frame)
 const dark=['night','forest','garnet','slate'].includes(p.paper)
 const ratio=pixels/1200
 const buffers=[]
 function layer(side){
   const canvas=document.createElement('canvas')
   canvas.width=canvas.height=side
   buffers.push(canvas)
   const context=canvas.getContext('2d')
   context.scale(side/1200,side/1200)
   return context
 }
 function clip(c,n=edge){
   c.beginPath();c.rect(n,n,1200-2*n,1200-2*n);c.clip()
 }
 const below=layer(pixels),above=layer(pixels)
 let c=below
 below.save();if(ornate)clip(below,43)
 ground(below,p,frame);clip(below)
 above.save();clip(above)
 const active=layer(index<0?pixels:384)
 function stickers(under){
   p.items.forEach((e,i)=>{
     if(Boolean(e.under)!==under)return
     if(i!==index){previewItem(c,e);return}
     previewItem(active,{...e,x:.5,y:.5,size:.8,angle:0})
     c=above
   })
 }
 stickers(true)
 previewLight(c,p)
 const wing=previewWing(p)
 const dest=index<0?active:c
 const side=index<0?960:955*p.scale,x=600-side/2,y=(index<0?600:553)-side/2
 laySpecimen(dest,wing,x,y,side,dark,ratio)
 if(index<0)c=above
 stickers(false)
 previewLabel(above,p,dark)
 below.restore();above.restore();mount(above,frame)
 const wrap=(styles='')=>{
   const el=document.createElement('div')
   el.style.cssText='position:absolute;inset:0;pointer-events:none;'+styles
   return el
 }
 const stack=wrap(),clipper=wrap('clip-path:inset('+edge/12+'%);')
 active.canvas.style.willChange='transform'
 clipper.append(active.canvas)
 stack.append(below.canvas,clipper,above.canvas)
 const marker=index<0?null:wrap('will-change:transform;')
 const outline=marker&&wrap('margin:auto;border:1px dashed '+(dark?'#e2d3b8':'#384755')+';')
 if(marker){marker.append(outline);stack.append(marker)}
 let source,lastSize
 return {
   draw(face){
     if(!source){
       source=face
       source.style.visibility='hidden'
       source.after(stack)
     }
     const a=p.items[index]
     const size=a?a.size:955*p.scale/1200
     const pose='translate3d('+((a?a.x:.5)-.5)*100+'%,'+((a?a.y:553/1200)-.5)*100+'%,0) rotate('+(a?a.angle:0)+'deg)'
     active.canvas.style.transform=pose+' scale('+size/.8+')'
     if(marker){
       marker.style.transform=pose
       if(lastSize!==size)outline.style.width=outline.style.height=size*100+'%'
       lastSize=size
     }
   },
   dispose(){
     if(source)source.style.visibility=''
     stack.remove()
     for(const canvas of buffers)canvas.width=canvas.height=1
   }
 }
}
