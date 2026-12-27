import assert from 'node:assert/strict'
import {test} from 'node:test'
import {readFileSync,existsSync} from 'node:fs'
import {index} from '../public/collection.mjs'
import * as web from '../public/model.mjs'
import * as api from '../core/model.mjs'
import {bindTurntable} from '../public/turntable.mjs'
test('all catalogues and server allowlists remain synchronized',()=>{
 for (const k of ['species','stickers','speciesInfo','stickerInfo','frames','paper','materials']) assert.deepEqual(web[k],api[k])
 const ids=Object.keys(web.species)
 assert.ok(ids.length>=296)
 assert.ok(Object.keys(web.stickers).length>=216)
 const latin=Object.values(web.speciesInfo).map(v=>v[3]).filter(Boolean)
 assert.ok(latin.length>=156)
 assert.equal(new Set(latin).size,latin.length)
 for(const species of ids) {
   const p=web.normalize({species})
   assert.deepEqual(api.normalize(p),p)
   assert.ok(Object.hasOwn(web.frames,web.selectFrame(p)))
 }
})
test('every cutout and moulding has an on-disk source',()=>{
 const check=file=>{
  const path=new URL('../public/art/'+file+'.webp',import.meta.url)
  assert.ok(existsSync(path),file)
  assert.equal(readFileSync(path).toString('ascii',8,12),'WEBP')
 }
 for(const sheet of new Set(Object.values(index).map(v=>v[0])))check('sets/'+sheet)
 for(const id of Object.keys(web.frames))if(id.startsWith('salon'))check('frames/'+id.slice(5))
 for(const sheet of ['small-m_','small-wing','small-sticker','curios','wings','desk','velvet'])check(sheet)
})
test('swiping, cancelling and dragging decorations are distinct gestures',()=>{
 let last=false,queued=[],moving=false,moved=false
 globalThis.requestAnimationFrame=fn=>queued.push(fn)
 globalThis.cancelAnimationFrame=()=>{}
 globalThis.matchMedia=()=>({matches:false})
 const layer=()=>({style:{},append(){},setAttribute(){},ownerDocument:{createElement:layer},querySelector:layer})
 const rotor=layer()
 const box={clientWidth:360,style:{setProperty(){}},classList:{add(){},remove(){}},querySelector:()=>rotor,
 getBoundingClientRect:()=>({left:0,top:0,width:360,height:360}),setPointerCapture(){},isConnected:true}
 bindTurntable(box,{face:v=>last=v,ready(){},grab:()=>moving,move(){moved=true},release(){}})
 const ev=(x,type)=>({clientX:x,clientY:100,button:0,isPrimary:true,pointerId:7,type})
 function drag(x,finish='pointerup'){
  box.onpointerdown(ev(30,'pointerdown'))
  box.onpointermove(ev(x,'pointermove'))
  box.onpointerup(ev(x,finish))
  for(const tick of queued)tick(performance.now()+1000)
  queued=[]
 }
 drag(30);assert.equal(last,false)
 drag(45);assert.equal(last,false)
 drag(240,'pointercancel');assert.equal(last,false)
 drag(245);assert.equal(last,true)
 drag(250);assert.equal(last,false)
 moving=true;drag(260);assert.equal(last,false);assert.ok(moved)
})
