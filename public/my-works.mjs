// The original wl.vault is still the only collection. Never copy a gallery
// credential, draft, incoming id, author or publication setting into a gift.
import {normalize} from './model.mjs'

export const shelves={all:'全部',made:'我做的',gift:'小机送的',saved:'收藏'}
export const originOf=entry=>['made','gift'].includes(entry.origin)?entry.origin:'saved'
export const newId=()=>crypto.randomUUID?.()||Array.from(crypto.getRandomValues(new Uint32Array(4)),v=>v.toString(16).padStart(8,'0')).join('')

export function readWorks(db){
 const data=JSON.parse(db.getItem('wl.vault')??'[]')
 if(!Array.isArray(data))throw Error('无法读取本机作品。')
 return data
}

export function createWork(piece,origin,id=newId()){
 return {id,source:'mine',origin,piece:normalize(piece),createdAt:new Date().toISOString()}
}

// Match the *whole* normalized recipe, including the private reverse. Two
// visually identical specimens with different letters must both survive.
const fingerprint=piece=>JSON.stringify(normalize(piece))
export function combineWorks(rows,items){
 const known=new Map()
 for(const row of rows){
  try{const k=fingerprint(row.piece);if(!known.has(k))known.set(k,row)}catch{}
 }
 const added=[],entries=[]
 for(const item of items){
  const p=normalize(item.piece)
  const key=JSON.stringify(p)
  if(!known.has(key)){
   const entry=createWork(p,originOf(item))
   known.set(key,entry)
   added.push(entry)
  }
  entries.push(known.get(key))
 }
 return {rows:added.concat(rows),added:added.length,entries}
}

export function receiveGift(db,raw){
 const piece=normalize(raw)
 try{
  const result=combineWorks(readWorks(db),[{origin:'gift',piece}])
  if(result.added)db.setItem('wl.vault',JSON.stringify(result.rows))
  return {...result.entries[0],source:'mine',piece,received:true}
 }catch{
  // A blocked/quota-exhausted store must never prevent viewing a letter.
  return {piece,source:'letter',origin:'gift',received:true}
 }
}

export function backupWorks(rows){
 return JSON.stringify({wingletter:'works-v1',works:rows.map(row=>({
  origin:originOf(row),piece:normalize(row.piece)
 }))})
}
export function restoreWorks(db,text){
 const data=JSON.parse(text)
 if(data?.wingletter!=='works-v1'||!Array.isArray(data.works))throw Error('请选择「我的作品」导出的备份。')
 // Validate all pieces before the single write. Always assign local IDs.
 const result=combineWorks(readWorks(db),data.works)
 if(result.added)db.setItem('wl.vault',JSON.stringify(result.rows))
 return result.added
}
