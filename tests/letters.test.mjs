import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync } from 'node:fs'
import { examples, invite, decode } from '../public/letters.mjs'
import { normalize, selectFrame, species, materials, frames, stickers } from '../public/model.mjs'
import { handle } from '../server/node.mjs'

test('letter format, leading prose, signature and round-trip',()=>{
 for (const e of examples) {
   const p=decode('回信\n```json\n'+JSON.stringify(e)+'\n```')
   assert.deepEqual(p,normalize(e))
   assert.deepEqual(decode(JSON.stringify(p)),p)
   assert.ok(Object.hasOwn(frames,selectFrame(p)))
   assert.notEqual(selectFrame(p),'auto')
 }
 const untouched=decode('{"species":"morpho","repair":"crystal"}')
 assert.deepEqual(untouched.items,[])
 assert.equal(untouched.repair,'none')
})
test('invalid and oversized inputs never become recipes',()=>{
 for(const raw of ['', '[]', 'not json','x'.repeat(140000), '{"species":"__proto__"}',
  '{"species":"raven","items":[{"kind":"rose","x":1.1}]}',
  JSON.stringify({species:'raven',items:Array(17).fill({kind:'fern'})})])
   assert.throws(()=>decode(raw))
 const p=decode('{"species":"kite","token":"private","showBack":true,"src":"not a recipe field"}')
 assert.ok(!('token' in p || 'showBack' in p || 'src' in p))
})
test('the invitation lists every butterfly, repair and decoration, with a valid example',()=>{
 const prompt=invite('想看细雨')
 for(const obj of [species,materials,stickers])
  for(const k of Object.keys(obj))assert.ok(prompt.includes(k+'='))
 assert.ok(prompt.includes('想看细雨'))
 assert.equal(decode(prompt.split('\n').find(line=>line.startsWith('格式示例'))).species,'lilac')
})
test('browser and server validate with the identical schema',()=>{
 const read=file=>readFileSync(new URL('../'+file+'/model.mjs',import.meta.url),'utf8')
 assert.equal(read('public'),read('core'))
})
test('all studio dependencies are present in the portable server',async()=>{
 for(const asset of ['art/wings.webp','art/curios.webp','studio.mjs','studio.css','paint.mjs','craft.mjs','back.mjs','model.mjs','letters.mjs','favicon.svg']){
   const res=await handle(new Request('http://localhost/'+asset),null)
   assert.equal(res.status,200,asset)
   assert.ok((await res.arrayBuffer()).byteLength>20)
 }
})
