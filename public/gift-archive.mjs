// Legacy gifts contain an editable recipe next to the offline page.
// Read only small JSON entries in memory. No paths are extracted, no HTML
// is interpreted, and images are never decompressed or sent to a server.
import {normalize} from './model.mjs'
const broken=()=>{throw Error('无法读取这个 ZIP。请解压后单独选择里面的配方 JSON。')}
const chunk=async(file,offset,n)=>{
 if(offset<0||n<0||offset+n>file.size)broken()
 return new DataView(await file.slice(offset,offset+n).arrayBuffer())
}
const u16=(data,i)=>data.getUint16(i,true)
const u32=(data,i)=>data.getUint32(i,true)
const decoder=new TextDecoder('utf-8',{fatal:true})

async function readRecipe(file,offset,method,size,plain,crc){
 const header=await chunk(file,offset,30)
 if(u32(header,0)!==0x04034b50||u16(header,6)&1||u16(header,8)!==method)broken()
 const start=offset+30+u16(header,26)+u16(header,28)
 if(start+size>file.size||method!==0&&method!==8)broken()
 let stream=file.slice(start,start+size).stream()
 if(method===8)stream=stream.pipeThrough(new DecompressionStream('deflate-raw'))
 const bytes=new Uint8Array(plain),reader=stream.getReader()
 let at=0
 for(;;){
  const {done,value}=await reader.read()
  if(done)break
  if(at+value.length>plain){await reader.cancel();broken()}
  bytes.set(value,at);at+=value.length
 }
 if(at!==plain)broken()
 let sum=-1
 for(const byte of bytes){
  sum^=byte
  for(let k=0;k<8;k++)sum=(sum>>>1)^((sum&1)?0xedb88320:0)
 }
 if((~sum>>>0)!==crc)broken()
 try{return normalize(JSON.parse(decoder.decode(bytes)))}catch{return null}
}

async function scan(file){
 if(file.size<22)broken()
 const offset=Math.max(0,file.size-65557)
 const end=await chunk(file,offset,file.size-offset)
 let i=end.byteLength-22
 while(i>=0&&(u32(end,i)!==0x06054b50||i+22+u16(end,i+20)!==end.byteLength))i--
 if(i<0||u32(end,i+4)!==0)broken()
 const count=u16(end,i+10),size=u32(end,i+12),start=u32(end,i+16)
 if(count>1024||size>2097152||start+size>offset+i)broken()
 const directory=await chunk(file,start,size)
 const works=[]
 let pos=0,found=0,total=0
 for(let n=0;n<count;n++){
  if(pos+46>size||u32(directory,pos)!==0x02014b50)broken()
  const entry=pos,len=u16(directory,pos+28)
  pos+=46+len+u16(directory,pos+30)+u16(directory,pos+32)
  if(pos>size)broken()
  const name=new TextDecoder().decode(new Uint8Array(directory.buffer,entry+46,len))
  if(!/\.json$/i.test(name)||/(^|[\\/])(__MACOSX|\._[^\\/]*|\.\.)($|[\\/])/.test(name))continue
  const plain=u32(directory,entry+24),packed=u32(directory,entry+20)
  total+=plain
  if(++found>64||plain>131072||packed>140000||total>2097152||u16(directory,entry+8)&1)broken()
  const p=await readRecipe(file,u32(directory,entry+42),u16(directory,entry+10),packed,plain,u32(directory,entry+16))
  if(p)works.push({piece:p,origin:'gift'})
 }
 return works
}
export async function readGiftArchive(file){
 let works
 try{works=await scan(file)}catch{broken()}
 if(!works.length)throw Error('没有找到可编辑的配方。请向小机索取原作的 piece.json 或观赏台链接。')
 return works
}
