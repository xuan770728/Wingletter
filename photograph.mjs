// Usage: node photograph.mjs path/to/rendered-folder
import {createRequire} from 'node:module'
const {createCanvas,loadImage}=createRequire(import.meta.url)('@napi-rs/canvas')
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {readFile,writeFile} from 'node:fs/promises'
import {photograph} from './public/photograph.mjs'
import {normalize,selectFrame} from './public/model.mjs'
const root=process.argv[2]
if(!root)throw Error('请指定 wingletter.mjs render 产生的文件夹。')
const src=await loadImage(join(root,'front.png'))
const silk=await loadImage(fileURLToPath(new URL('./public/art/silk.webp',import.meta.url)))
const frame=selectFrame(normalize(JSON.parse(await readFile(join(root,'piece.json'),'utf8'))))
const velvet=await loadImage(fileURLToPath(new URL('./public/art/velvet.webp',import.meta.url)))
for(const kind of ['photo','velvet','detail']){
 const evening=kind==='velvet'
 const dst=photograph(createCanvas(1,1),src,evening?velvet:silk,{frame,detail:kind==='detail',evening})
 const filename=join(root,kind+'.jpg')
 await writeFile(filename,dst.toBuffer('image/jpeg',96),{flag:'wx'})
 console.log(filename)
}
