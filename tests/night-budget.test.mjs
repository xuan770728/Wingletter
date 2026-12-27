import test from 'node:test'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {join,dirname} from 'node:path'
import {fileURLToPath} from 'node:url'
import {nocturneHTML} from '../public/nocturne.mjs'
import {composeRoom,position,visibleIndices} from '../public/orbit.mjs'
import {jointPose,panelSize,drawLocket,measurePrint} from '../public/lockets.mjs'
import {glassSkin} from '../public/lunarglass.mjs'

const require=createRequire(import.meta.url)
let raster
try{raster=require('@napi-rs/canvas')}catch{}
const root=join(dirname(fileURLToPath(import.meta.url)),'../public/art')
test('phone and tablet panels are bounded even at very high density',()=>{
 for(const [w,h] of [[0,0],[375,645],[430,736],[393,852],[1024,1366],[1980,1080],[3840,2160]]){
  for(const d of [1,2,3,4]){
   const [a,b]=panelSize(w,h,d)
   assert.ok(a>=1&&b>=1&&a<=2560&&b<=2560&&a*b<=1600000)
   if(w&&w<=430)assert.deepEqual([a,b],[w*Math.min(2,d),h*Math.min(2,d)])
  }
 }
 const markup=nocturneHTML('all')
 assert.equal(markup.match(/<canvas /g).length,2)
 assert.match(markup,/moon-plate/)
 assert.match(markup,/lagoon/)
})
test('both hinges share a thorax, with the hanger above the rim through the drag',()=>{
 for(const [w,h] of [[375,645],[430,736],[1180,768]]){
  const room=composeRoom(w,h)
  for(let step=0;step<=32;step++){
   for(const {u} of visibleIndices(step/8,26)){
    for(const z of [0,.5,1]){
     const a=position(room,u,z,Math.cos(step),Math.sin(step))
     const {hookX,hookY,hinge}=jointPose(a)
     assert.ok(Number.isFinite(hookX)&&hookY<a.y)
     assert.ok(a.y-hookY<.65*a.diameter)
     const l=hinge(9),r=hinge(-11)
     assert.deepEqual(l.slice(2),r.slice(2))
     assert.ok([...l,...r].every(Number.isFinite))
    }
   }
  }
 }
})
test('the night composition uses a real thumbnail and stays visible at all approach angles',{skip:!raster},async()=>{
 const {createCanvas,loadImage}=raster
 const [rim,pic]=await Promise.all(['pendant.webp','hang/2.webp'].map(s=>loadImage(join(root,s))))
 const q=createCanvas(112,112).getContext('2d'),fit=measurePrint(q,pic)
 assert.ok(fit>.32&&fit<=.5)
 const panel=createCanvas(430,736),c=panel.getContext('2d'),m=composeRoom(430,736)
 const glass=glassSkinForTest()
 function glassSkinForTest(){
  const saved=globalThis.OffscreenCanvas
  try{globalThis.OffscreenCanvas=class{constructor(w,h){return createCanvas(w,h)}};return glassSkin(128)}
  finally{if(saved)globalThis.OffscreenCanvas=saved;else delete globalThis.OffscreenCanvas}
 }
 for(const z of [0,1])for(const dx of [0,-1,1]){
  const a=position(m,0,z,dx,dx*.5)
  c.clearRect(0,0,430,736)
  drawLocket(c,a,{pic,fit},rim,glass)
  const img=c.getImageData(0,0,430,736).data
  let blue=0,metal=0
  for(let k=0;k<img.length;k+=4){
   if(img[k+3]<100)continue
   blue+=Number(img[k+2]>140&&img[k+2]>img[k]*1.5)
   metal+=Number(img[k]>110&&img[k]>img[k+2]*1.2)
  }
  assert.ok(blue>1500&&metal>350)
  assert.equal(c.globalAlpha,1)
  assert.deepEqual(c.getLineDash(),[])
 }
})
test('a disposed light field never repaints when the phone becomes visible',async()=>{
 const {moonwater}=await import('../public/moonwater.mjs')
 const noSurface=moonwater({getContext:()=>null})
 noSurface.set([]);noSurface.pause(true);noSurface.destroy()
 const frames=new Map(),events=new Map()
 let id=0,painted=0,observing=0
 const target={addEventListener:(k,f)=>events.set(k,f),removeEventListener:k=>events.delete(k)}
 const env={document:target,matchMedia:()=>target,
  ResizeObserver:class{observe(){observing++}disconnect(){observing--}},
  requestAnimationFrame:f=>{frames.set(++id,f);return id},cancelAnimationFrame:i=>frames.delete(i)}
 const saved=new Map(Object.keys(env).map(k=>[k,globalThis[k]]))
 Object.assign(globalThis,env)
 try{
  for(let pass=0;pass<12;pass++){
   const canvas={clientWidth:430,parentElement:{clientHeight:736},getContext:()=>({
    createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData(){painted++}
   })}
   const pool=moonwater(canvas)
   assert.ok(canvas.height<150)
   pool.set([{x:210,y:320,size:225,depth:1}])
   const [key,render]=[...frames][0];frames.delete(key);render(40)
   assert.equal(painted,pass+1)
   pool.pause(true);assert.equal(frames.size,0)
   pool.pause(false);assert.equal(frames.size,1)
   pool.destroy()
   assert.equal(frames.size+events.size+observing,0)
   assert.equal(canvas.width*canvas.height,1)
  }
 }finally{for(const [k,v] of saved)if(v===undefined)delete globalThis[k];else globalThis[k]=v}
})
