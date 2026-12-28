import {test} from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
import {spawnSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {handle} from '../server/node.mjs'
import {normalize} from '../core/model.mjs'
import {studies} from '../public/letters.mjs'
import {composeGift,openGift,openViewer,readDelivery,giftCode,packGift,viewerHash} from '../public/giving.mjs'
import {invitation,codeInvitation,bindCopy} from '../public/invitation.mjs'

const origin='https://wingletter-atelier.xuan770728.chatgpt.site'
const base=new URL('../',import.meta.url)
const kit=existsSync(new URL('wingletter.mjs',base))?base:new URL('opensource/',base)
const cli=fileURLToPath(new URL('wingletter.mjs',kit))
const example={title:'海上来信',signature:'小舟',note:'今晚的海面上，有一小片月光在等你。'}
const path='sea-snow-opal/'+Object.values(example).join('/')

test('all 48 short designs make complete deterministic v1 recipes and never mutate the collection',()=>{
 const before=JSON.stringify(studies),results=new Set()
 for(const wing of ['ice','rose','sea'])for(const flowers of ['mist','pink','iris','snow'])for(const stone of ['blue','ruby','jade','opal']){
  const id=wing+'-'+flowers+'-'+stone
  const p=composeGift(id,...Object.values(example))
  const link=new URL(origin+'/#gift/'+id+'/'+Object.values(example).join('/'))
  assert.deepEqual(openGift(link.hash),p)
  assert.deepEqual(normalize(p),p)
  assert.equal(p.note,example.note)
  assert.equal(p.signature,example.signature)
  assert.equal(p.title,example.title)
  assert.ok(p.patch.some(([k])=>k==='wire_fore'))
  assert.ok(p.patch.some(([k])=>k===({blue:'o_sapphire',jade:'o_emerald',opal:'o_opal',ruby:'o_ruby'})[stone]))
  results.add(JSON.stringify(p))
 }
 assert.equal(results.size,48)
 assert.equal(JSON.stringify(studies),before)
})
test('raw Chinese, encoded reserved characters and the plain code survive delivery',()=>{
 const expected=composeGift('sea-snow-opal',...Object.values(example))
 assert.deepEqual(readDelivery('蝶笺/'+path),expected)
 assert.deepEqual(readDelivery('[拆开你的蝶笺]('+origin+'/#gift/'+path+')'),expected)
 assert.deepEqual(readDelivery(origin+'/#gift/'+path),expected)
 assert.deepEqual(readDelivery(JSON.stringify(expected)),expected)
 const fields=['冰 / 海 🦋','A+B',"70% #1 / (test)\n给你。"]
 const p=openGift('#gift/ice/'+fields.map(encodeURIComponent).join('/'))
 assert.deepEqual([p.title,p.signature,p.note],fields)
 assert.equal(p.species,'m_frost')
 assert.deepEqual(openGift(packGift(p)),p)
})
test('broken links do not silently load a collection study or retain private metadata',()=>{
 for(const input of ['#gift/ice','#gift/ice/a/b/','#gift/v1/xxxx','#gift/sea-rose/hi/me/you','#gift/__proto__/A/B/C',
  '#gift/ice-snow-toString/a/b/c','#gift/ice/a/b/%xx','#gift/ice/a/b/'+('好'.repeat(121)),
  '#gift/ice/abc/def/x/extra','#gift/v1/'+('A'.repeat(8192))])assert.throws(()=>openGift(input))
 const raw={...studies.filigree,deleteToken:'private',author:'someone',privateBack:true}
 const restored=openGift(packGift(raw))
 assert.deepEqual(restored,studies.filigree)
 assert.throws(()=>packGift({...raw,patch:Array.from({length:800},()=>['@ice',40,40,4,12])}))
})
test('the no-dependency CLI only returns a local fragment and validates pasted recipes',async()=>{
 const p={...studies.filigree,...example}
 const send=input=>spawnSync(process.execPath,[cli,'link','-'],{input:JSON.stringify(input),encoding:'utf8'})
 const sent=send(p)
 assert.equal(sent.status,0,sent.stderr)
 const link=new URL(sent.stdout.trim())
 assert.equal(link.origin,origin)
 assert.equal(link.pathname,'/')
 assert.equal(link.search,'')
 assert.deepEqual(await openViewer(link.hash),p)
 assert.ok(link.href.length<1800)
 const bad=send({...p,species:'not-a-wing'})
 assert.notEqual(bad.status,0)
 assert.equal(bad.stdout,'')
 assert.ok(!bad.stderr.includes(p.note))
})
test('the single public invitation is readable without JavaScript or a database',async()=>{
 const get=async path=>handle(new Request(origin+path),null)
 const page=await get('/gift')
 assert.equal(page.status,200)
 assert.match(page.headers.get('content-type'),/^text\/html/)
 const text=await page.text()
 assert.match(text,/summary_large_image/)
 assert.ok(text.includes(origin+'/#gift/蝶形-花色-主石/作品名/落款/背面的信'))
 assert.ok(!text.includes(example.note))
 assert.match(text,/href="\/#open"/)
 assert.ok(invitation(origin).includes(origin+'/gift'))
 assert.ok(invitation(origin).includes(origin+'/#gift/'))
 for(const path of ['/llms.txt','/gift.css','/invitation.mjs','/giving.mjs','/art/cover.jpg','/art/hang/26.webp','/art/frames/minuit.webp']){
  const r=await get(path)
  assert.equal(r.status,200,path)
  await r.arrayBuffer()
 }
 const studio=readFileSync(new URL('public/studio.mjs',base),'utf8')
 assert.match(studio,/case 'read':await receive/)
 assert.match(studio,/await openViewer\(hash\)/)
})

test('the invitation carries offline instructions and stays selectable if clipboard writing is restricted',async()=>{
 const text=invitation(origin),label={},status={}
 const copy={querySelector:()=>label}
 const manual={focus(){},select(){},setSelectionRange(a,b){this.range=[a,b]}}
 let sent
 bindCopy({copy,status,manual},text,()=>{throw Error('no clipboard')})
 await copy.onclick()
 assert.equal(manual.hidden,false)
 assert.equal(manual.value,text)
 assert.deepEqual(manual.range,[0,text.length])
 bindCopy({copy,status,manual},text,s=>{sent=s})
 await copy.onclick()
 assert.ok(sent.includes(origin+'/#gift/'))
 assert.ok(sent.includes('sea-snow-opal'))
 assert.equal(manual.hidden,true)
 assert.match(label.textContent,/已复制/)
})

test('viewer links preserve complex edits, accept the old format and cap untrusted expansion',async()=>{
 const hash=await viewerHash(studies.filigree)
 assert.match(hash,/^#gift\/z1\//)
 assert.ok(hash.length<packGift(studies.filigree).length)
 assert.deepEqual(await openViewer(packGift(studies.filigree)),studies.filigree)
 assert.deepEqual(await readDelivery('[礼物]('+origin+'/'+hash+')',openViewer),studies.filigree)
 assert.deepEqual(await openViewer('#gift/'+path),openGift('#gift/'+path))
 const {gzipSync}=await import('node:zlib')
 const oversized=gzipSync(JSON.stringify({...studies.filigree,unused:'a'.repeat(140000)})).toString('base64url')
 for(const bad of ['#gift/z1/'+oversized,hash.slice(0,-3),hash+'$',hash+'/tail']){
  await assert.rejects(openViewer(bad))
 }
})
test('an offline attachment has an explicit trusted route back to the same online viewer',async()=>{
 const {giftPage}=await import(new URL('gift.mjs',kit))
 const hash=await viewerHash(studies.petal)
 const bytes=Buffer.from('fixture')
 const page=await giftPage(bytes,bytes,null,null,'minuit',null,[],null,hash)
 const target=page.match(/<a class="viewer"[^>]*href="([^"]+)"/)[1]
 assert.equal(target,origin+'/'+hash)
 assert.deepEqual(await openViewer(new URL(target).hash),studies.petal)
 const bad=await giftPage(bytes,bytes,null,null,'minuit',null,[],null,'#gift/v1/x" onmouseover="bad')
 assert.doesNotMatch(bad,/onmouseover|class="viewer"/)
})

test('the default invitation, simple codes and lossless codes work without a host',async()=>{
 const prompt=codeInvitation()
 assert.doesNotMatch(prompt,/https?:|chatgpt\.site|github\.com|xuan770728|#gift/i)
 assert.match(prompt,/代码块/)
 assert.match(prompt,/蝶笺\/蝶形-花色-主石\/作品名\/落款\/背面的信/)
 const code='蝶笺/ice-snow-opal/初雪/旅人/愿你也听见雪落。'
 const expected=openGift('#gift/'+code.slice(3))
 for(const message of [code,'`'+code+'`','给你\n```text\r\n '+code+'\r\n```\n收好呀。']){
  assert.deepEqual(readDelivery(message),expected)
 }
 assert.throws(()=>readDelivery(code+'\n'+code))
 assert.throws(()=>readDelivery('```text\n'+code+'\n后半段\n```'))
 const catalogue=readFileSync(new URL('../public/meanings.txt',import.meta.url),'utf8')
 assert.doesNotMatch(catalogue,/https?:|chatgpt\.site|github\.com|xuan770728|#gift/i)
 assert.match(catalogue,/【蝶形 · 300】/)
 for(const hash of [packGift(expected),await viewerHash(studies.filigree)]){
  const token=giftCode(hash)
  assert.match(token,/^蝶笺\/[vz]1\/[\w-]+$/)
  assert.deepEqual(await readDelivery(token,openViewer),await openViewer(hash))
 }
 const sent=spawnSync(process.execPath,[cli,'code','-'],{input:JSON.stringify(studies.petal),encoding:'utf8'})
 assert.equal(sent.status,0,sent.stderr)
 assert.match(sent.stdout.trim(),/^蝶笺\/[vz]1\/[\w-]+$/)
 assert.deepEqual(await readDelivery(sent.stdout,openViewer),studies.petal)
})

test('copying a Google result recovers the gift locally without decoding fields twice',async()=>{
 const fields=['雪 / 光','A+B','50% #2 / %2F 🦋']
 const hash='#gift/ice-snow-opal/'+fields.map(encodeURIComponent).join('/')
 const link='https://example.org/'+hash
 const wrap=(q,path='search',key='q')=>{
  const url=new URL('https://www.google.com/'+path)
  url.searchParams.set(key,q)
  url.searchParams.set('hl','zh-CN')
  return url.href
 }
 for(const text of [wrap(link),wrap('"'+link+'"'),wrap(encodeURIComponent(link)),wrap(link,'url','url'),
   wrap(link,'url'),wrap('https://example.org/')+hash,'[打开]('+wrap(link)+')']){
  const p=readDelivery(text)
  assert.deepEqual([p.title,p.signature,p.note],fields)
 }
 const full=await viewerHash(studies.tidal)
 assert.deepEqual(await readDelivery(wrap('https://example.org/'+full),openViewer),studies.tidal)
 for(const text of [wrap(''),wrap('https://example.org/'),wrap(link+'…'),wrap(link+'...'),wrap(link)+'&q=second',
   wrap('javascript:alert(1)#gift/ice/a/b/c'),wrap('#gift/ice/x/y/%E5'),wrap('X'.repeat(131073))]){
  assert.throws(()=>readDelivery(text),err=>!err.message.includes('example.org')&&!err.message.includes('A+B'))
 }
})
