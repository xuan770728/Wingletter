import {test} from 'node:test'
import assert from 'node:assert/strict'
import {laySpecimen,chitin,traceBody} from '../public/lift.mjs'

function setup(t){
 const prev=globalThis.OffscreenCanvas
 t.after(()=>{
   if(prev) globalThis.OffscreenCanvas=prev
   else delete globalThis.OffscreenCanvas
 })
 const tiles=[]
 const context=canvas=>({
   canvas,globalAlpha:1,stack:[],draws:[],translations:[],warps:[],
   save(){this.stack.push(this.globalAlpha)},
   restore(){this.globalAlpha=this.stack.pop()},
   drawImage(image,...bounds){this.draws.push({image,bounds,opacity:this.globalAlpha})},
   scale(){},translate(x,y){this.translations.push([x,y])},
   transform(...matrix){this.warps.push(matrix)},
   fillRect(){},createLinearGradient(){return {addColorStop(){}}},
 })
 globalThis.OffscreenCanvas=class{
   constructor(width,height){
     this.width=width;this.height=height
     this.ctx=context(this);tiles.push(this.ctx)
   }
   getContext(){return this.ctx}
 }
 return {tiles,output:context({})}
}

test('wing tips lift higher than the pin and only the projected alpha is sheared',t=>{
 const {tiles,output}=setup(t), wing={width:960}
 laySpecimen(output,wing,20,65,780,true,1)
 const projected=tiles.find(c=>c.warps.length)
 const heights=projected.translations.slice(1).map(([,y])=>y)
 assert.ok(Math.min(...heights)>0)
 assert.ok(heights[0]>Math.min(...heights)*2)
 assert.ok(heights.at(-1)>Math.min(...heights)*2)
 assert.ok(projected.warps[0][1]<0&&projected.warps.at(-1)[1]>0)
 assert.equal(output.warps.length,0)
 assert.equal(output.draws.length,2)
 assert.deepEqual(output.draws[1],{image:wing,bounds:[20,65,780,780],opacity:1})
 assert.equal(output.stack.length,0)
})

test('live shadow underlay, static composition and scaling share a single projection per wing',t=>{
 const {tiles,output}=setup(t), wing={width:960}
 laySpecimen(output,wing,50,50,960,false,2,true)
 assert.equal(output.draws.length,1)
 const count=tiles.length,first=output.draws[0]
 assert.notEqual(first.image,wing)
 laySpecimen(output,wing,25,25,480,true,1)
 assert.equal(tiles.length,count)
 assert.equal(output.draws[1].image,first.image)
 assert.deepEqual(output.draws[1].bounds,first.bounds.map(v=>v/2))
 assert.ok(output.draws[1].opacity>first.opacity)
 assert.equal(output.draws[2].image,wing)
 laySpecimen(output,{width:960},50,50,960,false,2,true)
 assert.notEqual(output.draws[3].image,first.image)
})

test('the reflected pin stays on the thorax and lighting never changes coverage, even inside a translucent wing',()=>{
 let reads=0,result
 const source=new Uint8ClampedArray(960*960*4)
 const index=(x,y)=>4*(960*y+x)
 for(let y=145;y<270;y++){
   for(let x=215;x<=745;x++){
     const opacity=x===216?61:x===217?179:x===218?0:255
     source.set([180,149,141,opacity],index(x,y))
   }
 }
 const ctx={
   canvas:{},
   getImageData(){reads++;return {data:source.slice()}},
   putImageData(image){result=image.data}
 }
 const sheet={}
 chitin(ctx,{species:'m_mint',damage:'none'},sheet)
 const lit=result
 for(let i=3;i<lit.length;i+=4)if(lit[i]!==source[i])assert.fail('coverage changed at '+i)
 assert.ok(lit[index(477,212)]>240)
 assert.ok(lit[index(479,215)]<72)
 assert.ok(lit[index(237,209)]>lit[index(723,209)])
 assert.equal(lit[index(216,209)],180)
 chitin(ctx,{species:'m_mint',damage:'lt'},sheet)
 assert.equal(reads,1,'cutting or repairing the same specimen must reuse the uncut lighting pass')
 assert.equal(result,lit)
 chitin(ctx,{species:'m_mint',damage:'left'}, {})
 assert.equal(reads,2,'a newly loaded image has its own coverage')
 assert.deepEqual(result,lit,'grain and specular details are deterministic')
})

test('the directional shadow softens towards both raised tips, leaving the contact shadow at the pin',t=>{
 const {output,tiles}=setup(t)
 const levels=[]
 const Base=globalThis.OffscreenCanvas
 globalThis.OffscreenCanvas=class extends Base {
   constructor(...args){
     super(...args)
     this.ctx.createLinearGradient=()=>{
       const row=[]
       levels.push(row)
       return {addColorStop(x,color){row.push([x,parseFloat(color.split(',').at(-1))])}}
     }
   }
 }
 laySpecimen(output,{width:960},0,0,960,false,1,true)
 assert.ok(tiles.length>3&&levels.length>=3)
 const broad=levels[0],contact=levels.at(-1)
 const atPin=level=>level.find(([x])=>Math.abs(.5-x)<.005)?.[1]??0
 assert.ok(broad[0][1]>atPin(broad)&&broad.at(-1)[1]>atPin(broad))
 assert.ok(contact[0][1]<atPin(contact)&&contact.at(-1)[1]<atPin(contact))
})

test('a whole-side cut and a hindwing-only cut share the same taper around the abdomen',()=>{
 for(const key of ['m_blush','m_azure','m_frost','m_mint','m_7_0']){
   for(const left of [true,false]){
     function trace(full,upper){
       const calls=[]
       const c={
         lineTo:(...p)=>calls.push(p),quadraticCurveTo:(...p)=>calls.push(p),bezierCurveTo:(...p)=>calls.push(p)
       }
       traceBody(c,key,left,520,454,full,upper,664)
       return calls
     }
     const whole=trace(true,false),upper=trace(false,true),lower=trace(false,false)
     assert.deepEqual(whole.slice(0,upper.length),upper)
     assert.deepEqual(whole.at(-1),lower[0])
     const [a,b,c,d,e,f]=whole.at(-2)
     assert.deepEqual(lower[1],[e,f])
     assert.deepEqual(lower.at(-1),[c,d,a,b,520,454])
   }
 }
})

test('an overhanging forewing is recovered above the seam without moving the opposite repair',()=>{
 const calls=[]
 const ctx={
   save(){},restore(){},clearRect(){},drawImage(...args){calls.push(args)}
 }
 const sheet={width:1920,height:1920}
 chitin(ctx,{species:'m_7_0',damage:'left'},sheet)
 assert.ok(calls[0][1]+calls[0][3]>1084,'sample the whole orange tip beyond the atlas seam')
 for(const [source,,,,,x,y,w,h] of calls){
   assert.equal(source,sheet)
   assert.ok(x>575&&x+w<=960&&y+h<510)
 }
 calls.length=0
 chitin(ctx,{species:'m_7_0',damage:'right'},sheet)
 assert.equal(calls.length,0,'the source coordinates of an old hand repair stay put')
})
