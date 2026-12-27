// 运行 node print-wall.mjs 可按 public/letters.mjs 内的 examples 顺序
// 重新生成透明馆藏小图。需要 @napi-rs/canvas 可选依赖。
// 输出到本包的 public/art/hang，覆盖相同序号的小图，不会清理其他文件。
import {createRequire} from 'node:module'
import {existsSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {pathToFileURL,fileURLToPath} from 'node:url'
const root=fileURLToPath(new URL('./public',import.meta.url))
if(!existsSync(join(root,'specimen.mjs')))throw Error('缺少 public/specimen.mjs，请检查源码包是否完整。')
const require=createRequire(import.meta.url)
const {Image,createCanvas,Path2D,ImageData,DOMMatrix}=require('@napi-rs/canvas')
Object.assign(globalThis,{Path2D,ImageData,DOMMatrix,
 OffscreenCanvas:class{constructor(w,h){return createCanvas(w,h)}},
 Image:class extends Image{
  set src(src){
   if(!/^\/art\/[\w./-]+\.webp$/.test(src)||src.includes('..'))throw Error('仅接受本包内的素材路径。')
   super.src=readFileSync(root+src)
  }
  get src(){return super.src}
 }
})
const mod=file=>import(pathToFileURL(join(root,file+'.mjs')))
const {specimen,silhouette}=await mod('specimen')
const {examples}=await mod('letters')
const {normalize}=await mod('model')
const painter=await mod('paint')
const directory=join(root,'art/hang')
mkdirSync(directory,{recursive:true})
await painter.preload()
let sum=0
const files=[]
for(const [index,raw] of examples.entries()){
 const p=normalize(raw)
 await painter.preparePiece(p)
 const silver=p.patch?.some(([k])=>k==="wire_fore")
 const side=silver?375:index===0?450:index<5?388:index<17?338:246
 const canvas=createCanvas(side,side)
 specimen(canvas,p)
 // Quantize alpha only on the small shipping previews. This removes
 // nearly invisible opacity noise on the solid interior of the wings.
 const ctx=canvas.getContext('2d'),pixels=ctx.getImageData(0,0,side,side),alpha=pixels.data
 for(let i=3;i<alpha.length;i+=4)alpha[i]=alpha[i]<6?0:alpha[i]>245?255:alpha[i]
 ctx.putImageData(pixels,0,0)
 const bytes=canvas.toBuffer('image/webp',silver?77:index<17?78:70)
 const b=silhouette(alpha,side,side)
 sum+=bytes.length
 console.log(index,p.title,bytes.length,'span',Math.round(b.span/side*100)+'%')
 files.push(bytes)
}
console.log('Total',sum)
files.forEach((bytes,index)=>writeFileSync(join(directory,index+'.webp'),bytes))
