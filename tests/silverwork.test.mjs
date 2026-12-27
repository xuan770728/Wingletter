import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {readFileSync,existsSync} from 'node:fs'
import {studies,examples,decode} from '../public/letters.mjs'
import {normalize} from '../core/model.mjs'
import {opening,deep} from '../public/casework.mjs'
import {stickerInfo} from '../public/model.mjs'
import {botanicalTile} from '../public/botanical-relief.mjs'
import {index} from '../public/collection.mjs'
import {silverBase,facetField,render,preparePiece,repairGuide,releaseArtwork} from '../public/paint.mjs'

const base=new URL('../',import.meta.url)
const pack=existsSync(new URL('wingletter.mjs',base))?base:new URL('opensource/',base)
const editions=['filigree','petal','tidal']
test('silver editions preserve print identities and survive editor, CLI and gallery validation',()=>{
 assert.equal(examples[24],studies.atelier)
 assert.equal(examples[25],studies.ember)
 assert.ok(deep('minuit'))
 assert.equal(opening('minuit'),37)
 for(const [i,name] of editions.entries()){
  const recipe=readFileSync(new URL('examples/'+(21+i)+'-'+name+'.json',pack),'utf8')
  const p=studies[name]
  assert.equal(examples[26+i],p)
  assert.deepEqual(decode(recipe),p)
  assert.deepEqual(normalize(p),p)
  assert.equal(p.patch.length,[52,41,44][i])
  assert.ok(silverBase(p)>=2)
  assert.equal(silverBase({...p,patch:p.patch.slice().reverse()}),0)
  assert.equal(silverBase({...p,patch:p.patch.slice(0,2)}),0)
 }
})
test('the nine pressed specimens use their own grid and the three silver pins need no atlas',()=>{
 const ids=Object.keys(stickerInfo).filter(k=>stickerInfo[k][1]==='银丝花翼')
 assert.equal(ids.length,12)
 for(let i=0;i<9;i++){
  const id='p_fleures_'+(i+1)
  assert.ok(ids.includes(id)&&botanicalTile(id))
  assert.deepEqual(index[id],['porcelain',i,3])
 }
 for(const id of ['wire_leaf','wire_fore','wire_aft'])assert.ok(ids.includes(id)&&!index[id])
})

let engine
try{engine=createRequire(import.meta.url)('@napi-rs/canvas')}catch{}
test('real layers preserve thin holes, blue ice scales, gemstone registration and a private reverse',{skip:!engine},async()=>{
 const {Image,createCanvas,Path2D,ImageData,DOMMatrix}=engine
 Object.assign(globalThis,{Path2D,ImageData,DOMMatrix,
  OffscreenCanvas:class{constructor(w,h){return createCanvas(w,h)}},
  Image:class extends Image{
   set src(src){
    assert.match(src,/^\/art\/[a-zA-Z0-9_/-]+\.webp$/)
    super.src=readFileSync(new URL('public'+src,base))
   }
  }
 })
 const square=n=>createCanvas(n,n)
 const ground=square(1200),support=square(1200),flowers=square(1)
 const sample=(tile,x,y)=>[...tile.getContext('2d').getImageData(x,y,1,1).data]
 const p=studies.filigree
 await preparePiece(p)
 render(ground,p,false,-1,support,flowers)
 assert.equal(flowers.width,1200)
 const [red,,blue,coverage]=sample(support,335,425)
 assert.ok(coverage>200&&blue>red+10)
 assert.equal(sample(flowers,335,425)[3],0)
 const point=(x,y)=>[600+(x-480)*955*p.scale/960,553+(y-480)*955*p.scale/960]
 assert.ok(sample(flowers,...point(681,548))[3]>240)
 assert.ok(sample(support,...point(681,548))[3]<230)
 assert.ok(sample(ground,600,600)[3]===255)
 assert.deepEqual(repairGuide(p).parts,p.patch)
 const gems=facetField(p)
 assert.equal(gems.length,11)
 const [x,y]=point(529,515)
 assert.ok(gems.some(g=>g.tone==='tide'&&Math.hypot(g.x-x,g.y-y)<1))
 const publicOnly=square(480)
 render(publicOnly,{...p,privateBack:true},true)
 const hidden=publicOnly.toBuffer('image/png')
 render(publicOnly,{...p,privateBack:true,note:'Never expose',signature:'Private',strokes:[[[.3,.6]]]},true)
 assert.deepEqual(publicOnly.toBuffer('image/png'),hidden)
 const older=studies.atelier
 await preparePiece(older)
 render(ground,older,false,-1,support,flowers)
 assert.equal(flowers.width,1)
 assert.equal(sample(flowers,0,0)[3],0)
 releaseArtwork()
})
