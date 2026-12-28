// A gift travels in a host-free code or URL fragment. No recipient identity, gallery
// credentials, redirects, network lookups or executable markup in this format.
import {normalize,speciesInfo} from './model.mjs'
import {colors,jewels,finishes,readings} from './meanings.mjs'
import {studies,decode} from './letters.mjs'

const wings={ice:'filigree',rose:'petal',sea:'tidal'}
const cuts=Object.fromEntries(Object.entries(jewels).map(([key,entry])=>[key,entry[2]]))
// Each palette has several different exposures of small blossoms and large
// flower heads. Leave the buds, silver veins and diamond seats in place.
const palettes={
 mist:[['p_fleures_1','p_fleures_2','p_fleures_3'],['p_fleures_4','p_fleures_5','p_fleures_6','p_fleures_8']],
 pink:[['p_florets_5','p_fleures_9'],['p_florets_6','p_florets_5','p_fleures_8']],
 snow:[['p_fleures_9','p_florets_2'],['p_fleures_5','p_fleures_8','p_florets_2']],
 iris:[['p_fleures_2','p_florets_11','p_fleures_3'],['p_fleures_6','p_florets_12','p_fleures_8']]
}
const limit=8192
const fail=()=>{throw Error('这封蝶笺不完整或材料代号有误。请一次只粘贴一份完整的蝶笺码或作品链接。')}
const field=s=>{
 try{return decodeURIComponent(s).trim()}catch{fail()}
}
export function composeGift(design,title,signature,note){
 // Decode from the right. A scientific ID can itself contain a hyphen.
 const key=design.toLowerCase()
 let wing=key,palette,gem,finish
 if(!Object.hasOwn(wings,key)){
  const parts=key.split('-')
  if(Object.hasOwn(finishes,parts.at(-1)))finish=parts.pop()
  gem=parts.pop()
  palette=parts.pop()
  wing=parts.join('-')
  if(!Object.hasOwn(palettes,palette)||!Object.hasOwn(cuts,gem))fail()
 }
 const species=Object.hasOwn(readings,wing)?readings[wing][1]:wing
 if(!Object.hasOwn(speciesInfo,species)||!title||!signature||!note)fail()
 // The three original silhouettes keep their fitted wirework exactly as sent.
 // For other wings use the actual silhouette and a small flower-and-gem spray.
 if(finish||!Object.hasOwn(wings,wing)){
  const [, ,flower,botanyPalette]=colors[palette]
  const repair=finish==='garden'?'garden':finish==='gold'?'gold':'none'
  const damage=finish==='garden'?'right':finish==='gold'||finish==='space'?'rb':'none'
  return normalize({species,title,signature,note,repair,damage,frame:'minuit',paper:'night',ink:'blue',scale:.91,
    botanyPalette,botanyFlowers:[flower],botanyLeaves:[9,11],botanySize:'medium',botanyStyle:'full',
    items:[
     {kind:'p_foliage_11',x:.806,y:.696,size:.17,angle:28,under:true},
     {kind:'p_foliage_9',x:.701,y:.794,size:.15,angle:-112,under:true},
     {kind:'p_florets_'+flower,x:.762,y:.758,size:.122,angle:-19},
     {kind:'p_florets_'+flower,x:.813,y:.721,size:.071,angle:25},
     {kind:cuts[gem],x:.729,y:.788,size:.065,angle:17}
    ]})
 }
 const sample=studies[wings[wing]]
 // Vary the petal rotation and the sparkle of each stone deterministically.
 // Nothing in an incoming link is written to the example or to a draft.
 let state=17
 for(const ch of title+signature+note)state=(state*31+ch.codePointAt(0))%2147483647
 const next=()=>((state=(state*48271)%2147483647)/2147483647)
 const patch=sample.patch.map(([id,x,y,r,angle,shine])=>{
  if(id.startsWith('@'))shine=600+Math.floor(399*next())
  if(gem&&Object.values(cuts).includes(id))id=cuts[gem]
  if((id.startsWith('p_fleures_')||id.startsWith('p_florets_'))&&id!=='p_fleures_7'){
   if(palette){
    const picks=palettes[palette][r>45?1:0]
    id=picks[Math.floor(next()*picks.length)]
   }
   angle+=Math.round(40*next()-20)
  }
  return [id,x,y,r,angle,shine]
 })
 const p=normalize({...sample,patch,title,signature,note,strokes:[]})
 if(!p.note||!p.signature)fail()
 return p
}
export function openGift(hash){
 if(typeof hash!=='string'||hash.length>limit||!hash.startsWith('#gift/'))fail()
 const parts=hash.slice(6).split('/')
 if(parts.length===2&&parts[0]==='v1'){
  try{
   const data=parts[1]
   if(!/^[\w-]+$/.test(data))fail()
   const bytes=Uint8Array.from(atob(data.replaceAll('-','+').replaceAll('_','/')),s=>s.charCodeAt(0))
   return normalize(JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes)))
  }catch{fail()}
 }
 if(parts.length!==4)fail()
 return composeGift(...parts.map(field))
}
export function giftCode(hash){
 if(!hash.startsWith('#gift/'))fail()
 return '蝶笺/'+hash.slice(6)
}

// Unwrap copied search results locally. Never follow the destination or pass
// the entire query to the viewer. Leave encoded field delimiters intact.
function unwrapSearch(text){
 let url
 try{url=new URL(text)}catch{fail()}
 if(!/^(?:www\.)?google\.(?:com|com\.hk|co\.uk|com\.tw|co\.jp|ca|de|fr|com\.au|com\.sg)$/i.test(url.hostname)||
    !/^\/(?:search|url)\/?$/.test(url.pathname))return text
 const retry=()=>{throw Error('搜索页里没有完整的蝶笺。请回到原对话，让小机用代码块重发一行蝶笺码。')}
 const q=url.searchParams
 if(q.getAll('q').length>1||q.getAll('url').length>1)retry()
 let value=(url.pathname.startsWith('/url')&&q.get('url')||q.get('q')||'').trim()
 if(url.hash.startsWith('#gift/')&&!value.includes('#gift/'))value+=url.hash
 // One browser may have escaped the whole URL a second time.
 if(!value.includes('#gift/')&&/%23gift(?:%2f|\/)/i.test(value)){
  try{value=decodeURIComponent(value)}catch{retry()}
 }
 if(/^".*"$/.test(value))value=value.slice(1,-1)
 if(!/^(?:(?:https?:\/\/[^\s#]+)?#gift|蝶笺)\//i.test(value)||/(?:…|\.{3}|%E2%80%A6)$/i.test(value)||value.includes('\uFFFD'))retry()
 return value
}
export function readDelivery(input,open=openGift){
 const raw=String(input).trim()
 if(raw.length>131072)fail()
 if(raw.startsWith('{'))return decode(raw)
 // Accept the copy button's text or the whole reply with a fenced code block.
 const lines=raw.split(/\r?\n/).map(line=>line.trim().replace(/^`(蝶笺\/[^`]+)`$/,'$1'))
 const codes=lines.filter(line=>line.startsWith('蝶笺/'))
 if(codes.length>1)fail()
 if(codes.length){
  const i=lines.indexOf(codes[0])
  // Never silently cut off the second half of a wrapped note.
  if(i===0&&lines.length>1)fail()
  if(/^```/.test(lines[i-1]||'')&&lines[i+1]!=='```')fail()
 }
 const markdown=raw.match(/^\[[^\]\n]*\]\(<?(https?:\/\/[^\s>]+)>?\)$/i)
 let text=codes[0]||markdown?.[1]||raw
 if(/^https?:\/\//i.test(text))text=unwrapSearch(text)
 if(text.startsWith('蝶笺/'))return open('#gift/'+text.slice(3))
 if(text.startsWith('#gift/'))return open(text)
 if(/^https?:\/\//i.test(text)){
  const at=text.indexOf('#gift/')
  if(at<0)fail()
  return open(text.slice(at))
 }
 return decode(text)
}
export function packGift(raw){
 const bytes=new TextEncoder().encode(JSON.stringify(normalize(raw)))
 if(bytes.length>limit*3/4)throw Error('配方太长，请改用附件。')
 const token=btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
 const hash='#gift/v1/'+token
 if(hash.length>limit)throw Error('配方太长，请改用附件。')
 return hash
}

// Long handmade recipes can exceed the link lengths handled by chat clients.
// Modern browsers and Node share the same native gzip streams. Old short
// designs and uncompressed v1 links remain readable with no network request.
export const publicStudio='https://wingletter-atelier.xuan770728.chatgpt.site/'
export async function viewerHash(raw){
 const p=normalize(raw)
 const bytes=new TextEncoder().encode(JSON.stringify(p))
 if(bytes.length>131072)fail()
 if(bytes.length>1000&&typeof CompressionStream!=='undefined'){
  const stream=new Blob([bytes]).stream().pipeThrough(new CompressionStream('gzip'))
  const zipped=new Uint8Array(await new Response(stream).arrayBuffer())
  if(zipped.length<bytes.length&&zipped.length<=6137){
   const token=btoa(String.fromCharCode(...zipped)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
   return '#gift/z1/'+token
  }
 }
 return packGift(p)
}

export async function openViewer(hash){
 if(!hash.startsWith('#gift/z1/'))return openGift(hash)
 const token=hash.slice(9)
 if(hash.length>limit||!/^[\w-]+$/.test(token))fail()
 if(typeof DecompressionStream==='undefined')throw Error('请用新版 Safari 或 Chrome 拆开这封蝶笺。')
 try{
  const bytes=Uint8Array.from(atob(token.replaceAll('-','+').replaceAll('_','/')),s=>s.charCodeAt(0))
  const reader=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip')).getReader()
  const result=new Uint8Array(131072)
  let size=0
  for(;;){
   const {done,value}=await reader.read()
   if(done)break
   if(size+value.length>result.length){await reader.cancel();fail()}
   result.set(value,size);size+=value.length
  }
  return normalize(JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(result.subarray(0,size))))
 }catch{fail()}
}
