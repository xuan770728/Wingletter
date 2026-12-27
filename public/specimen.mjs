// Unframed public face for a glass vitrine. All artwork is laid out in the
// editor's original 1200-unit coordinates, with the thorax at (600,553).
import {previewItem,previewWing} from './paint.mjs'

const probeSize=384
let probe
function measuringGlass(){
 if(!probe){
  const sheet=typeof document==='undefined'?new OffscreenCanvas(probeSize,probeSize):document.createElement('canvas')
  sheet.width=sheet.height=probeSize
  probe=sheet.getContext('2d',{willReadFrequently:true})
 }
 return probe
}

// Register transparent edges at low resolution only. Use true pixel bounds,
// because a raised forewing, a missing wing and a sprig below it can all
// shift the centre. The padding is measured against the longer visible side.
export function silhouette(rgba,width,height){
 let l=width,t=height,r=-1,b=-1
 for(let y=0,i=3;y<height;y++)for(let x=0;x<width;x++,i+=4){
  if(rgba[i]<14)continue
  if(x<l)l=x
  if(x>r)r=x
  if(y<t)t=y
  b=y
 }
 if(r<0)return {x:width/2,y:height/2,span:Math.max(width,height)}
 return {x:(l+r+1)/2,y:(t+b+1)/2,span:Math.max(r-l+1,b-t+1)}
}

function compose(ctx,p,wing){
 for(const a of p.items)if(a.under)previewItem(ctx,a)
 const side=955*p.scale
 ctx.drawImage(wing,600-side/2,553-side/2,side,side)
 for(const a of p.items)if(!a.under)previewItem(ctx,a)
}

// Call after preparePiece. No glass, paper, lettering or projected shadow
// is baked in. The cabinet supplies those at separate physical depths.
export function specimen(canvas,p){
 const wing=previewWing(p),q=measuringGlass()
 // Allow ornaments near a frame edge to extend past that frame at any angle.
 let radius=600
 for(const a of p.items){
  radius=Math.max(radius,1200*(Math.max(Math.abs(.5-a.x),Math.abs(.5-a.y))+a.size*Math.SQRT1_2))
 }
 const step=radius*2/probeSize
 q.clearRect(0,0,probeSize,probeSize)
 q.save()
 q.scale(1/step,1/step)
 q.translate(radius-600,radius-600)
 try{compose(q,p,wing)}finally{q.restore()}
 const bounds=silhouette(q.getImageData(0,0,probeSize,probeSize).data,probeSize,probeSize)
 const x=bounds.x*step+600-radius,y=bounds.y*step+600-radius
 const m=.90*Math.min(canvas.width,canvas.height)/(bounds.span*step)
 const ctx=canvas.getContext('2d')
 ctx.save()
 ctx.setTransform(1,0,0,1,0,0)
 ctx.clearRect(0,0,canvas.width,canvas.height)
 ctx.setTransform(m,0,0,m,canvas.width/2-x*m,canvas.height/2-y*m)
 ctx.imageSmoothingQuality='high'
 try{compose(ctx,p,wing)}finally{ctx.restore()}
}
