import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {magnify,captureArea} from '../public/loupe.mjs'
import {composeRoom,position,wrap,offset,visibleIndices,release,fitRing} from '../public/orbit.mjs'
import {normalize} from '../public/model.mjs'
import {studies} from '../public/letters.mjs'
import {photograph} from '../public/photograph.mjs'
import {createRequire} from 'node:module'
const require=createRequire(import.meta.url)
let canvas
try{canvas=require('@napi-rs/canvas')}catch{}
test('a sighted detail uses only real source pixels even against the edge of the case',()=>{
 for(const z of [1.16,1.45,3.75,6]){
  const side=375
  const centred=captureArea({x:0,y:0,z},side,2800)
  assert.ok(Math.abs(centred.x+centred.side/2-1400)<=.5)
  assert.equal(centred.side,Math.round(2800*.87/z))
  for(const v of [-1,1]){
   const p=captureArea({x:side*(z-1)/2*v,y:side*(z-1)/2*-v,z},side,2800)
   assert.ok(p.x>=0&&p.x+p.side<=2800&&p.y>=0&&p.y+p.side<=2800)
   assert.ok(Math.abs(p.x+p.y+p.side-2800)<=1)
  }
 }
})
const center={x:0,y:0},fit={...center,z:1}
test('pinch stays under fingertips, reset never strands the specimen beyond the glass',()=>{
 const scene={w:390,h:844},anchor={x:64,y:-100},move={x:76,y:-90}
 const next=magnify(fit,anchor,move,3,374,scene)
 assert.equal((move.x-next.x)/next.z,anchor.x)
 assert.equal((move.y-next.y)/next.z,anchor.y)
 const edge=magnify(next,center,{x:30000,y:-22000},30,374,scene)
 assert.equal(edge.z,6);assert.ok(Math.abs(edge.x)<1122&&Math.abs(edge.y)<1122)
 const reset=magnify(edge,center,center,.01,374,scene)
 assert.ok(!reset.x&&!reset.y&&reset.z===1)
})
test('pointed wing tips and ornaments clear the circular metal rim',()=>{
 const mask=new Uint8Array(4*112*112)
 mask[(56*112+28)*4+3]=255
 assert.equal(fitRing(mask,112),.5)
 mask[(3*112+105)*4+3]=180
 assert.ok(fitRing(mask,112)<.4&&fitRing(mask,112)>.35)
})
test('installation is continuous at the seam and has unique, bounded, tappable pendants',()=>{
 for(const n of [1,2,3,10,11,24,26,280]){
  for(const x of [-n-.1,-.2,0,.51,n,n*3+.02]){
   const indices=visibleIndices(x,n)
   assert.equal(new Set(indices.map(a=>a.index)).size,Math.min(11,n))
   assert.equal(indices[0].index,wrap(Math.round(x),n))
   for(const {index,u} of indices)assert.ok(index>=0&&index<n&&Math.abs(u)<=5.51)
  }
 }
 assert.equal(offset(0,25,26),1)
 assert.equal(release(.38,0,0),1)
 assert.equal(release(0,-.006,0),-1)
})
test('the principal specimen stays on screen when approached in portrait or landscape',()=>{
 for(const [w,h] of [[320,568],[393,852],[428,925],[900,390],[1440,860]]){
  const model=composeRoom(w,h),a=position(model,0,0),b=position(model,0,1)
  assert.ok(a.diameter>=Math.min(w,h)*.39)
  assert.ok(b.diameter>a.diameter&&b.diameter<w&&b.diameter<h*.62)
  assert.ok(Math.abs(b.x-w/2)<.1&&b.opacity===1)
 }
})
test('published handmade samples match the editable CLI recipes piece for piece',()=>{
 for(const [file,key,n] of [['19-atelier','atelier',64],['20-ember','ember',71]]){
  const p=studies[key]
  assert.equal(p.patch.length,n)
  assert.equal(p.repair,'manual')
  assert.ok(['p_foliage_','p_florets_','@'].every(kind=>p.patch.some(a=>a[0].startsWith(kind))))
  const f=new URL('../opensource/examples/'+file+'.json',import.meta.url)
  let src
  try{src=readFileSync(f)}catch{src=readFileSync(new URL('../examples/'+file+'.json',import.meta.url))}
  assert.deepEqual(normalize(JSON.parse(src)),p)
 }
})
test('the edge-to-edge portrait and detail crop are repeatable and contain no alpha or bars',{skip:!canvas},()=>{
 const cc=canvas.createCanvas
 const front=cc(360,360),silk=cc(120,150)
 for(const c of [front,silk]){const k=c.getContext('2d');k.fillStyle=c===front?'#98383a':'#dec383';k.fillRect(0,0,c.width,c.height)}
 for(const detail of [false,true]){
  const a=photograph(cc(1,1),front,detail?null:silk,{width:240,detail})
  assert.equal(a.height,detail?240:300)
  const two=photograph(cc(1,1),front,detail?null:silk,{width:240,detail})
  assert.deepEqual(a.toBuffer('image/png'),two.toBuffer('image/png'))
  const c=a.getContext('2d')
  for(const x of [0,120,239])for(const y of [0,a.height-1]){
   const [r,g,b,alpha]=c.getImageData(x,y,1,1).data
   assert.ok(alpha===255&&r+g+b>100)
  }
 }
})
