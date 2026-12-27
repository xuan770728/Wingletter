import test from 'node:test'
import assert from 'node:assert/strict'
import {detailFrame,detailWindow,openingFrame,splitLayers,mountBench} from '../public/bench-scene.mjs'
test('a long brush stroke only deposits the newly committed suffix',()=>{
 let state=splitLayers(1800,-1,null,true)
 let cost=0
 for(let n=1801;n<=2600;n++){
   state=splitLayers(n,n-1,state,false)
   cost+=state.cut-state.from
   assert.equal(state.top,0)
 }
 assert.equal(cost,799)
 assert.equal(splitLayers(2600,1538,state,true).rebuild,true)
})
test('a mid-stack selection preserves the exact order on either side of the active layer',()=>{
 const frame=splitLayers(80,24,null,true)
 assert.equal(frame.cut,24);assert.equal(frame.top,55)
 assert.deepEqual(splitLayers(80,24,frame,false),{cut:24,top:55,from:24,rebuild:false})
 assert.equal(splitLayers(81,80,frame,false).rebuild,true)
 assert.equal(splitLayers(80,24,frame,true).rebuild,true)
})
test('moving, rotating, and zooming a flower does not rerasterize any flower or gem',t=>{
 const node=()=>({classList:{toggle(){}},append(){},style:{},getContext(){return {canvas:this,clearRect(){}}}})
 const saved=globalThis.document
 globalThis.document={createElement:node}
 t.after(()=>{if(!saved)delete globalThis.document;else globalThis.document=saved})
 let draws=0
 const render=mountBench(node(),node(),node(),node(),(_,parts)=>draws+=parts.length)
 const rows=Array.from({length:1300},(_,i)=>['@ice',300,300,5,0,i%900])
 rows[532]=['p_florets_5',540,290,60,0,60]
 const frame={rows,selected:532,s:1,x:0,y:0,showGuide:true,mode:'move'}
 render({...frame,dirty:true})
 assert.equal(draws,1300)
 for(let i=1;i<=120;i++){
   rows[532]=['p_florets_5',540+i,290,60+i,i,60]
   render({...frame,x:i,s:1+i/120,dirty:false})
 }
 assert.equal(draws,1300)
})
test('detail view of a tall half-wing enlarges it and targets selected flowers at phone and desktop sizes',()=>{
 const gap={x0:498,x1:945,y0:19,y1:942}
 for(const view of [{w:393,h:489,fit:365/960},{w:900,h:803,fit:706/960}]){
   const wide=detailFrame(view,gap)
   assert.ok(wide.scale>=1.65)
   assert.equal(wide.cx,721.5)
   const flower=detailFrame(view,gap,['p_florets_5',575,693,85])
   assert.equal(flower.cx,575)
   assert.equal(flower.cy,693)
   assert.ok(flower.scale>=1.85)
   assert.equal(detailFrame(view,gap,['@ice',575,693,9]).scale,4)
 }
})

test('the phone starts closer to the gap while preserving access to the whole torn edge',()=>{
 const phone={w:390,h:445,fit:348/960}
 for(const bounds of [{x0:534,x1:942,y0:57,y1:890},{x0:18,x1:426,y0:57,y1:890},{x0:488,x1:808,y0:540,y1:886}]){
   const {cx,cy,scale}=openingFrame(phone,bounds)
   assert.ok(scale>1&&scale<=1.481)
   for(const x of [bounds.x0,bounds.x1])assert.ok(Math.abs(x-cx)*scale*phone.fit<phone.w/2)
   for(const y of [bounds.y0,bounds.y1])assert.ok(Math.abs(y-cy)*scale*phone.fit<(phone.h-76)/2)
 }
 assert.deepEqual(openingFrame({w:940,h:740,fit:.7},{}),{scale:1,cx:480,cy:480})
})

test('fine overlays render visible cells at device scale within a shared backing-store budget',()=>{
 const screen={w:390,h:442,dpr:3,s:3.5,x:-1800,y:-1300}
 const crop=detailWindow(screen)
 assert.ok(crop.left>0&&crop.right<960&&crop.top>0&&crop.bottom<960)
 assert.ok(crop.left*screen.s+screen.x<=-24)
 assert.ok(crop.bottom*screen.s+screen.y>=screen.h+24)
 assert.equal(crop.density,10.5)
 for(const planes of [1,2]){
   const area=detailWindow({...screen,w:1620,h:1300,s:6,x:-1000},planes)
   assert.ok(area.width<=2250&&area.height<=2250)
   assert.ok(area.width*area.height*planes<2360000)
 }
 assert.equal(detailWindow({...screen,s:.33,x:0,y:0}),null)
 assert.equal(detailWindow({...screen,x:500}),null)
})

test('a settled zoom restores exact recipe transforms, preserves layering and cancels obsolete work',t=>{
 const pending=new Map()
 let timer=0
 const later=fn=>{pending.set(++timer,fn);return timer}
 const clear=id=>pending.delete(id)
 const view={setTimeout:later,clearTimeout:clear,requestAnimationFrame:later,cancelAnimationFrame:clear}
 const flush=()=>{for(const [id,f] of pending){pending.delete(id);f()}}
 const node=()=>({ownerDocument:{defaultView:view},style:{},classList:{toggle(){}},children:[],
   append(...children){this.children.push(...children)},
   getContext(){return {canvas:this,clearRect(){},setTransform(...m){this.matrix=m}}}})
 const saved=globalThis.document
 globalThis.document={createElement:node}
 t.after(()=>{if(!saved)delete globalThis.document;else globalThis.document=saved})
 const records=[],stage=node()
 const draw=mountBench(stage,node(),node(),node(),(ctx,list)=>records.push({tile:ctx.canvas,list,m:ctx.matrix}))
 const rows=[['@ice',612,462,16,31,812],['p_florets_5',680,495,53,24,60],['@tide',661,464,12,0,414],['@ice',20,100,33,0,0]]
 const input={rows,selected:1,s:2,x:-1110,y:-750,w:390,h:440,dpr:2.5,showGuide:true,mode:'move'}
 draw({...input,dirty:true})
 const base=records.find(e=>e.tile.className==='rr-active')
 assert.deepEqual(base.list,[rows[1]])
 assert.ok(Math.abs(base.m[0]*680+base.m[4]-base.tile.width/2)<1e-6)
 for(let i=1;i<=30;i++)draw({...input,x:input.x+i})
 assert.equal(pending.size,1)
 assert.equal(records.length,3)
 flush()
 const details=records.filter(e=>e.tile.className==='rr-detail')
 assert.deepEqual(details.map(({list})=>list),[[rows[0]],[rows[2]]])
 assert.ok(details.every(e=>e.m[0]>3&&!e.tile.hidden))
 const latest=records.length
 draw({...input,x:input.x+31})
 assert.equal(pending.size,0)
 draw({...input,x:input.x+200})
 assert.ok(details.every(e=>e.tile.hidden))
 assert.equal(pending.size,1)
 draw.dispose()
 flush()
 assert.equal(records.length,latest)
 assert.ok(details.every(e=>e.tile.width===1))
})
