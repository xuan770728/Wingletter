import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {lexicon} from '../public/lexicon.mjs'
import {designTips,reading,readings,matchesReading,colors,jewels,finishes} from '../public/meanings.mjs'
import * as model from '../public/model.mjs'
import {openGift,openViewer,viewerHash,composeGift} from '../public/giving.mjs'
import {invitation} from '../public/invitation.mjs'
import {handle} from '../server/node.mjs'

const prefix='https://wingletter-atelier.xuan770728.chatgpt.site'
const guide=readFileSync(new URL('../public/meanings.txt',import.meta.url),'utf8')
const project=new URL('../',import.meta.url)
const cli=fileURLToPath(new URL(existsSync(new URL('wingletter.mjs',project))?'wingletter.mjs':'opensource/wingletter.mjs',project))
const command=(...args)=>JSON.parse(execFileSync(process.execPath,[cli,...args],{encoding:'utf8'}))
const letter=['写给春天','赠礼人','花叶拼起了另一边。']
test('all 300 wing readings and the 261 ornament meanings match the printable catalogue',()=>{
 assert.equal(new Set(Object.values(lexicon.species).map(x=>x[1])).size,300)
 assert.equal(Object.keys(lexicon.stickers).length,261)
 for(const key of ['species','stickers','damage','materials','paper','frames','ink','botanyPalette','paveTone']){
  const ids=key==='materials'?{...model.materials,manual:'手工补翅'}:model[key]
  assert.deepEqual(Object.keys(lexicon[key]).sort(),Object.keys(ids).sort())
  for(const [id,value] of Object.entries(ids)){
   const meaning=reading(key,id)
   assert.ok(meaning)
   assert.ok(guide.includes([id,Array.isArray(value)?value[0]:value,meaning].join('　')),key+' '+id)
  }
 }
 assert.equal(reading('species','__proto__'),'')
 assert.match(reading('species','m_frost'),/温柔.*柔软/)
 assert.match(reading('species','m_blush'),/告白.*软肋/)
 assert.match(reading('species','m_azure'),/勇气.*奔向你/)
})
test('every wing has a working short link including the hyphenated scientific id',()=>{
 for(const id of Object.keys(model.speciesInfo)){
  for(const end of ['',...Object.keys(finishes)]){
   const code=id+'-iris-opal'+(end?'-'+end:'')
   const p=openGift('#gift/'+code+'/'+letter.map(encodeURIComponent).join('/'))
   assert.equal(p.species,id)
   assert.equal(p.note,letter[2])
   assert.ok(p.items.some(i=>i.kind==='o_opal'))
   assert.ok(p.items.some(i=>i.kind==='p_florets_11'))
   assert.equal(p.damage,end==='space'||end==='gold'?'rb':end==='garden'?'right':'none')
   assert.equal(p.repair,end==='garden'||end==='gold'?end:'none')
   assert.deepEqual(model.normalize(p),p)
  }
 }
 for(const bad of ['ice-mist-blue-foo','ice-mist-blue-whole-gold','m_mint','b_polygonia_c-album-bad-opal','constructor-pink-opal','__proto__-pink-jade-whole','m_fake-snow-opal']){
   assert.throws(()=>composeGift(bad,...letter))
 }
})
test('every offline choice maps to real art and preserves the note, without injecting explanatory fields into gifts',async()=>{
 const prompt=invitation(prefix)
 assert.ok(prompt.includes(designTips()))
 assert.ok(guide.includes(designTips()))
 assert.match(prompt,/不编造回忆/)
 assert.ok(prompt.includes(prefix+'/meanings.txt'))
 for(const [code,[name,id]] of Object.entries(readings)){
  assert.equal(model.speciesInfo[id][0],name)
  assert.ok(prompt.includes(code+' '+name))
  for(const palette of Object.keys(colors))for(const [stone,[,,kind]] of Object.entries(jewels)){
   const gift=composeGift([code,palette,stone].join('-'),...letter)
   assert.equal(gift.species,id)
   assert.ok(gift.patch?.some(([k])=>k===kind)||gift.items.some(i=>i.kind===kind))
   assert.equal(gift.note,letter[2])
   assert.equal('meaning' in gift,false)
  }
 }
 const p=composeGift('m_6_1-iris-opal-garden',...letter)
 assert.deepEqual(await openViewer(await viewerHash(p)),p)
})
test('the agent, standalone server and studio agree on readings',async()=>{
 const rows=command('list','重逢','--kind','species')
 assert.ok(rows.matches.some(r=>r.id==='m_6_1'&&r.meaning.includes('认出你')))
 assert.ok(rows.matches.every(r=>matchesReading('species',r.id,r.info,['重逢'])))
 assert.ok(command('list','守护','--kind','stickers').matches.length>0)
 assert.ok(command('list','重聚','--kind','species').matches.some(r=>r.id==='m_6_1'))
 const tray=command('inspire')
 for(const kind of ['species','stickers','damage','repair','paper','frame']){
  assert.deepEqual(Object.keys(tray[kind]),Object.keys(tray.meanings[kind]))
 }
 for(const path of ['gift','llms.txt','meanings.txt','meanings.mjs','lexicon.mjs']){
  const res=await handle(new Request(prefix+'/'+path),null)
  assert.equal(res.status,200)
  const text=await res.text()
  if(path==='meanings.txt')assert.equal(text,guide)
  if(path==='gift'||path==='llms.txt')assert.match(text,/meanings\.txt/)
 }
})
