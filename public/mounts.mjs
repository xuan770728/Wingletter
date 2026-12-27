import {frame as vintage} from './craft.mjs'
import {deep} from './casework.mjs'
const library=new Map()
let frameEpoch=0
export function releaseFrames(){
 frameEpoch++
 library.clear()
}
const mineral={
 smoke:['#2a2c30','#989ca1','#f6f6f4','#464548','#191b1b','#a9abb0','#d6dadb'],
 inkwood:['#0f0e0b','#303033','#141318','#0d0f11','#655541','#fff0c5','#96805d'],
 champagne:['#775638','#f7e3c2','#c8a580','#a4875d','#866c50','#f9e6c5','#e5bd83'],
 arctic:['#baa995','#fffeee','#f6f6eb','#e7dac6','#d7c4a0','#f2e4c5','#fffeef']
}
export function frameReady(id){return !(deep(id)||id.startsWith('salon'))||library.has(id)}
export async function loadFrame(id,read){
 if(!frameReady(id)){
  const epoch=frameEpoch
  const img=await read('frames/'+(deep(id)?id:id.slice(5)))
  if(epoch!==frameEpoch)return
  if(library.size>=10)library.delete(library.keys().next().value)
  library.set(id,img)
 }
}
function falloff(c,d){
 c.save()
 c.beginPath();c.rect(d,d,1200-d*2,1200-d*2);c.clip()
 for(let i=0;i<4;i++){
   let g=c.createLinearGradient(0,d,0,d+(i===0?88:i===3?64:29))
   g.addColorStop(0,'#16120f95');g.addColorStop(.12,'#17121052');g.addColorStop(.55,'#18110f14');g.addColorStop(1,'#100b0600')
   c.fillStyle=g;c.fillRect(0,d,1200,88)
   c.translate(1200,0);c.rotate(Math.PI/2)
 }
 c.restore()
}
// For recessed cases the backing and rails share a single continuous light.
export function recess(c,id,paper,plate){
 const photo=library.get(id)
 if(!deep(id)||!photo)return false
 c.drawImage(photo,0,0,1200,1200)
 c.save()
 if(id==='minuit'){
   if(paper!=='night'){
     c.beginPath();c.rect(37,37,1126,1126);c.clip()
     c.drawImage(plate(paper),0,0);falloff(c,37)
   }
   c.restore();return true
 }
 c.beginPath();c.rect(120,122,955,945);c.clip()
 if(id==='noir'&&paper!=='night'){
   c.drawImage(plate(paper),0,0)
   falloff(c,120)
 }else if(id==='alba'&&paper!=='chalk'){
   c.globalCompositeOperation='multiply'
   c.drawImage(plate(paper),0,0)
 }else if(id==='noir'){
   const pool=c.createRadialGradient(640,225,4,640,225,780)
   pool.addColorStop(0,'#f5d6ab35');pool.addColorStop(.56,'#e1c09612');pool.addColorStop(1,'#211d2601')
   c.fillStyle=pool;c.fillRect(0,0,1200,1200)
   const cast=c.createLinearGradient(300,140,300,232)
   cast.addColorStop(0,'#090a1191');cast.addColorStop(1,'#090a1100')
   c.fillStyle=cast;c.fillRect(0,0,1200,240)
 }
 c.restore()
 return true
}
export function mount(c,id){
 if(deep(id))return
 c.save()
 const panel=library.get(id), palette=mineral[id]
 if(panel){
   falloff(c,101);c.drawImage(panel,0,0,1200,1200)
 }else if(palette){
   for(let i=0;i<4;i++){
     c.save();c.beginPath();c.moveTo(0,0);c.lineTo(1200,0);c.lineTo(1155,45);c.lineTo(45,45);c.closePath();c.clip()
     const edge=c.createLinearGradient(0,0,0,45)
     palette.forEach((col,k)=>edge.addColorStop([0,.03,.06,.72,.82,.89,1][k],col))
     c.fillStyle=edge;c.fillRect(0,0,1200,45)
     c.fillStyle=['#ffffee11','#00000022','#00000037','#fff7ec11'][i];c.fillRect(0,0,1200,45)
     c.fillStyle='#170e0675';c.fillRect(0,43,1200,2)
     for(let j=0;j<58;j++){
       c.fillStyle=j%2?'#1b1a1512':'#ffffff10';c.fillRect(0,(j*.61743%1)*44,1200,.4)
     }
     c.restore();c.translate(1200,0);c.rotate(Math.PI/2)
   }
   falloff(c,45)
   c.lineWidth=1.6;c.strokeStyle=id==='inkwood'?'#bda372a3':'#977d645a';c.strokeRect(92,92,1016,1016)
 }else vintage(c,id)
 c.restore()
}
