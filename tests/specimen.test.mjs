import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {silhouette} from '../public/specimen.mjs'
import {examples} from '../public/letters.mjs'

test('the transparent cabinet mount follows the largest axis of the complete silhouette',()=>{
 const rgba=new Uint8ClampedArray(18*10*4)
 const put=(x,y,a)=>{rgba[4*(x+18*y)+3]=a}
 put(0,0,4)
 put(8,1,185)
 put(12,9,255)
 assert.deepEqual(silhouette(rgba,18,10),{x:10.5,y:5.5,span:9})
 put(2,5,39)
 assert.deepEqual(silhouette(rgba,18,10),{x:7.5,y:5.5,span:11})
})

test('empty or single-pixel silhouettes keep a finite placement',()=>{
 const rgba=new Uint8ClampedArray(7*7*4)
 assert.deepEqual(silhouette(rgba,7,7),{x:3.5,y:3.5,span:7})
 rgba[3]=255
 assert.deepEqual(silhouette(rgba,7,7),{x:.5,y:.5,span:1})
})

test('every tiny display plate is transparent and square, without a baked-in box',()=>{
 for(let i=0;i<examples.length;i++){
  const file=readFileSync(new URL('../public/art/hang/'+i+'.webp',import.meta.url))
  assert.equal(file.toString('ascii',12,16),'VP8X')
  assert.ok(file[20]&0x10,'alpha layer missing on '+examples[i].title)
  assert.equal(file.readUIntLE(24,3),file.readUIntLE(27,3))
 }
})
