import {test} from 'node:test'
import assert from 'node:assert/strict'
import {studies} from '../public/letters.mjs'
import {backupWorks,createWork,readWorks,receiveGift,restoreWorks,originOf} from '../public/my-works.mjs'

function browser(){
 const db=new Map()
 return {getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)}
}
test('each browser has its own collection and old vault entries survive',()=>{
 const a=browser(),b=browser()
 const old={piece:studies.tidal,source:'mine',id:'old'}
 a.setItem('wl.vault',JSON.stringify([old]))
 const first=receiveGift(a,studies.filigree)
 const again=receiveGift(a,{...studies.filigree,token:'do not store',author:'hidden'})
 assert.equal(again.id,first.id)
 assert.equal(again.origin,'gift')
 const second=receiveGift(a,{...studies.filigree,note:'a different letter'})
 assert.notEqual(first.id,second.id)
 const rows=readWorks(a)
 assert.deepEqual(rows.map(originOf),['gift','gift','saved'])
 assert.deepEqual(rows[2],old)
 assert.doesNotMatch(a.getItem('wl.vault'),/do not store|hidden/)
 assert.deepEqual(readWorks(b),[])
})
test('blocked, corrupt and full storage never mask the gift or overwrite existing data',()=>{
 const broken=browser()
 broken.setItem('wl.vault','bad JSON')
 for(const db of [broken,{getItem(){throw Error('unavailable')}},{getItem:()=>null,setItem(){throw Error('full')}}]){
  const result=receiveGift(db,studies.tidal)
  assert.equal(result.source,'letter')
  assert.deepEqual(result.piece,studies.tidal)
 }
 assert.equal(broken.getItem('wl.vault'),'bad JSON')
})
test('a backup only carries recipes and source categories, merges duplicates and cannot overwrite a record by id',()=>{
 const b=browser(),entry=createWork(studies.filigree,'made','private-id')
 const backup=backupWorks([{...entry,deleteToken:'private-token',author:'test-author'},createWork(studies.tidal,'gift')])
 assert.doesNotMatch(backup,/private-id|private-token|test-author/)
 const mine=receiveGift(b,studies.petal)
 assert.equal(restoreWorks(b,backup),2)
 assert.equal(restoreWorks(b,backup),0)
 assert.deepEqual(readWorks(b).map(originOf),['made','gift','gift'])
 assert.equal(readWorks(b)[2].id,mine.id)
 const before=b.getItem('wl.vault')
 const invalid=JSON.stringify({wingletter:'works-v1',works:[{piece:studies.rose},{piece:{species:'invalid'}}]})
 assert.throws(()=>restoreWorks(b,invalid))
 assert.equal(b.getItem('wl.vault'),before)
})
