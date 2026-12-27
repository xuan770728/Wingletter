import {test} from 'node:test'
import assert from 'node:assert/strict'
import {deflateRawSync,crc32} from 'node:zlib'
import {readGiftArchive} from '../public/gift-archive.mjs'
import {studies} from '../public/letters.mjs'

// Tiny in-memory fixtures cover both ZIP Store and Deflate without a package.
function archive(entries){
 const parts=[],directory=[]
 let offset=0
 for(const [path,raw,method=8,fakeSize] of entries){
  const name=Buffer.from(path)
  const data=Buffer.from(JSON.stringify(raw))
  const body=method?deflateRawSync(data):data
  const header=Buffer.alloc(30),central=Buffer.alloc(46)
  header.writeUInt32LE(0x04034b50)
  header.writeUInt16LE(20,4)
  header.writeUInt16LE(method,8)
  header.writeUInt32LE(crc32(data),14)
  header.writeUInt32LE(body.length,18)
  header.writeUInt32LE(fakeSize??data.length,22)
  header.writeUInt16LE(name.length,26)
  central.writeUInt32LE(0x02014b50)
  header.copy(central,6,4)
  central.writeUInt32LE(offset,42)
  parts.push(header,name,body);directory.push(central,name)
  offset+=header.length+name.length+body.length
 }
 const end=Buffer.alloc(22)
 end.writeUInt32LE(0x06054b50)
 end.writeUInt16LE(entries.length,8);end.writeUInt16LE(entries.length,10)
 end.writeUInt32LE(Buffer.concat(directory).length,12)
 end.writeUInt32LE(offset,16)
 return new Blob([...parts,...directory,end])
}
test('a pair of legacy gifts imports both private recipes in order and ignores images and pages',async()=>{
 const input=archive([['一/gift.html','<script>ignored</script>'],['一/piece.json',studies.filigree],
  ['二/配方.json',studies.petal,0],['二/front.png','x'.repeat(200000)],['notes.json',{ignored:true}],
  ['__MACOSX/old.json',studies.tidal],['../private.json',studies.tidal]])
 const rows=await readGiftArchive(input)
 assert.deepEqual(rows.map(e=>e.piece),[studies.filigree,studies.petal])
 assert.ok(rows.every(e=>e.origin==='gift'))
})
test('missing, truncated and oversized ZIP recipes are rejected before any collection write',async()=>{
 await assert.rejects(readGiftArchive(new Blob(['broken'])))
 await assert.rejects(readGiftArchive(archive([['gift.html','image only']])),/没有找到/)
 await assert.rejects(readGiftArchive(archive([['piece.json',studies.petal,8,15]])))
 await assert.rejects(readGiftArchive(archive([['piece.json','x'.repeat(132000)]])))
 const good=archive([['a.json',studies.petal,0]])
 const corrupt=new Uint8Array(await good.arrayBuffer())
 corrupt[41]^=1
 await assert.rejects(readGiftArchive(new Blob([corrupt])))
})
