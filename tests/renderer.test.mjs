import assert from 'node:assert/strict'
import {test} from 'node:test'
import {drawParts} from '../public/paint.mjs'
import {jeweller} from '../public/pave.mjs'

// Exercise the drawing calls without making a native canvas a test dependency.
test('manual and automatic batches sample the canvas transform once and select the right mip after zoom',()=>{
 class Canvas{
   constructor(width,height){Object.assign(this,{width,height})}
   getContext(){
     return {createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData(){},drawImage(){}}
   }
 }
 let scale=1,reads=0
 const widths=[]
 const ctx={canvas:new Canvas(960,960),save(){},restore(){},beginPath(){},moveTo(){},arc(){},fill(){},rotate(){},translate(){},
   getTransform(){reads++;return {a:scale,b:0}},
   drawImage(im){widths.push(im.width)}
 }
 const rows=Array.from({length:50},(_,i)=>['@ice',40+i,100,5,20,500])
 drawParts(ctx,rows)
 assert.equal(reads,1)
 assert.deepEqual(widths,Array(50).fill(12))
 widths.length=0;scale=8
 drawParts(ctx,rows)
 assert.equal(reads,2)
 assert.deepEqual(widths,Array(50).fill(96))
 widths.length=0;scale=2
 jeweller(ctx,rows.map(([,x,y,r])=>({x,y,r,tone:'ice',rotation:0,variation:.5,fire:0})))
 assert.equal(reads,3)
 assert.deepEqual(widths,Array(50).fill(24))
})
