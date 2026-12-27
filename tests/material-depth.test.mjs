import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {stickers} from '../public/model.mjs'
import {setChip,setOrnament,materialKey,materialStamp,jewelCuts} from '../public/material-depth.mjs'

test('all 48 physical tile replacements map to distinct registered ornament positions',()=>{
  const keys=Object.keys(stickers).filter(materialKey)
  assert.equal(keys.length,48)
  const used=new Set(),images=new Map()
  for(const key of keys){
    const [sheet,i]=materialKey(key)
    if(!images.has(sheet)){
      const source=readFileSync(new URL('../public/art/sets/'+sheet+'.webp',import.meta.url))
      assert.equal(source.toString('ascii',8,12),'WEBP')
      assert.equal(source.toString('ascii',12,16),'VP8X')
      assert.ok(source[20]&16,'must contain transparency')
      const w=source.readUIntLE(24,3)+1,h=source.readUIntLE(27,3)+1
      assert.equal(w,h);assert.equal(w%4,0)
      images.set(sheet,{width:w,height:h})
    }
    assert.ok(i>=0&&i<16)
    used.add(sheet+i)
    const tile=images.get(sheet),unit=tile.width/4
    let draw
    const c={drawImage(...args){draw=args}}
    assert.ok(materialStamp(c,key,-5,-5,10,10,images))
    assert.deepEqual(draw,[tile,i%4*unit,Math.floor(i/4)*unit,unit,unit,-5,-5,10,10])
  }
  assert.equal(used.size,keys.length)
  assert.equal(materialStamp({},'twig',0,0,50,50,images),false)
  assert.equal(materialStamp({},'o_ruby',0,0,50,50,new Map()),false)
})

test('individual stone lighting coordinates fit their own tile and preserve smooth cabochon faces',()=>{
  for(const [id,spec] of Object.entries(jewelCuts)){
    const {rx,ry,dx,dy,rotation,shape}=spec
    assert.ok(Object.hasOwn(stickers,id))
    assert.ok(rx>0&&Math.abs(dx)+rx<=.5)
    assert.ok(ry>0&&Math.abs(dy)+ry<=.5)
    assert.ok(Number.isFinite(rotation))
    if(shape)for(const [x,y] of shape)assert.ok(Math.abs(x)<=1&&Math.abs(y)<=1)
  }
  for(const key of ['pearl','o_opal','o_moonstone'])assert.ok(jewelCuts[key].dome)
  assert.ok(!jewelCuts.diamond.dome)
})

function fakeCanvas(t) {
  const before=globalThis.OffscreenCanvas
  t.after(()=>{if(before)globalThis.OffscreenCanvas=before;else delete globalThis.OffscreenCanvas})
  globalThis.OffscreenCanvas=class {
    constructor(width,height){this.width=width;this.height=height}
    getContext(){return {canvas:this,fillRect(){},drawImage(){}}}
  }
}

test('setting lights are stationary as an object turns and contact shadows are skipped in clipping masks',t=>{
  fakeCanvas(t)
  const offsets=[]
  let draws=0,spin,origin
  const c={globalAlpha:1,save(){},restore(){},translate(...xy){origin=xy},rotate(a){spin=a},
    drawImage(_,x,y,w){
      const u=x+w/2,v=y+w/2
      offsets.push([Math.cos(spin)*u-Math.sin(spin)*v,Math.sin(spin)*u+Math.cos(spin)*v])
    }}
  const stamp=()=>draws++
  const a={kind:'o_clover',x:.5,y:.5,size:.1,angle:0}
  setOrnament(c,a,stamp)
  assert.equal(draws,2) // silhouette plus visible stamp
  assert.deepEqual(origin,[600,600])
  setChip(c,a.kind,300,350,60,1.746,stamp)
  assert.equal(draws,3) // silhouette reused
  assert.equal(offsets.length,6)
  for(let i=0;i<3;i++)for(let axis=0;axis<2;axis++){
    assert.ok(Math.abs(offsets[i][axis]-offsets[i+3][axis])<1e-9)
    assert.ok(offsets[i][axis]>0)
  }
  c.globalCompositeOperation='destination-out'
  setOrnament(c,a,stamp)
  assert.equal(draws,4)
  assert.equal(offsets.length,6)
})
