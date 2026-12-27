import {metalwork} from './silverwork.mjs'
import {plantPress,botanicalTile} from './botanical-relief.mjs'
import {setChip,setOrnament,materialKey,materialStamp,jewelCuts} from './material-depth.mjs'
import {setBrilliants} from './brilliant.mjs'
import {laySpecimen,chitin,traceBody} from './lift.mjs'
import {nacre} from './nacre.mjs'
import {imprint,quietReflection,deep,opening} from './casework.mjs'
const inlays=new WeakMap()
import {asGem,fromGems,fromPlants} from './patch.mjs'
import {arrangePlants,plantSources,plantKey} from './botany.mjs'
import {species,stickers,selectFrame,speciesInfo,isBotanical} from './model.mjs'
import {setStones,jeweller,singleStone,lightStones,pavéSample} from './pave.mjs'
const settings=new WeakMap(),herbaria=new WeakMap(),handmade=new WeakMap()
export const hasGems=p=>p.repair==='pave'||p.repair==='crystal'||p.patch?.some(row=>row[0].startsWith('@')||jewelCuts[row[0]])||p.items?.some(a=>jewelCuts[a.kind])
export function plantCount(p){
 const list=herbaria.get(store.get(wingKey(p)))
 if(!list)return null
 const flowers=list.filter(item=>item.kind==='flower').length
 return [flowers,list.length-flowers]
}
export const wingKey=p=>[p.species,p.damage,p.repair,p.paveSize,p.paveTone,p.paveStyle,p.paveSeed,p.botanyStyle,p.botanyPalette,p.botanySize,p.botanySeed,p.botanyFlowers,p.botanyLeaves,p.patch?JSON.stringify(p.patch):''].join('/')
export function gemCount(p){
 return settings.get(store.get(wingKey(p)))?.length||0
}
import {material} from './craft.mjs'
import {drawBack} from './back.mjs'

const surface=(w=1200,h=w)=>{
 const c=typeof document==='undefined'?new OffscreenCanvas(w,h):document.createElement('canvas')
 c.width=w;c.height=h
 return c
}
export const tone={ivory:'#f2e5cf',tea:'#d6b68d',mist:'#c0ced3',rose:'#e9c3b9',forest:'#556656',night:'#1d212b',chalk:'#eeeae2',slate:'#495562',fig:'#c8917d',iris:'#c6bdcd',jade:'#bed0c2',garnet:'#58232b'}
const store=new Map(), pads=new Map(), atlas=new Map()
function slice(image,dict,n){
 Object.keys(dict).forEach((key,i)=>{
  const size=image.width/n,w=Math.floor(size)-2
  const sprite=surface(w),c=sprite.getContext('2d')
  c.drawImage(image,Math.round(i%n*size)+1,Math.round(Math.floor(i/n)*size)+1,w,w,0,0,w,w)
  atlas.set(key,sprite)
 })
}
import {index} from './collection.mjs'
import {drawOrnament} from './ornaments.mjs'
import {drawButterfly} from './lepidoptera.mjs'
import {mount,frameReady,loadFrame,recess,releaseFrames} from './mounts.mjs'
const requests=new Map(),sheetCache=new Map(),drawn=new Map()
let sheetEpoch=0
export {item as previewItem, insect as previewWing, plate as previewPlate, light as previewLight}
const read=async name=>{
 if(requests.has(name))return requests.get(name)
 const task=(async()=>{const im=new Image();im.src='/art/'+name+'.webp';await im.decode();return im})()
 requests.set(name,task)
 try{return await task}finally{requests.delete(name)}
}
export function initAtlas(wings,curios){
 lastGuide=null
 slice(wings,Object.fromEntries(Object.entries(species).slice(0,9)),3)
 slice(curios,Object.fromEntries(Object.entries(stickers).slice(0,16)),4)
}
let openingAtlas=null
export async function preload(){
 if(atlas.size)return
 if(!openingAtlas){
  openingAtlas=Promise.all([read('wings'),read('curios'),read('sets/solitaires').catch(()=>null)])
   .then(([wings,curios,findings])=>{initAtlas(wings,curios);setBrilliants(findings)})
   .finally(()=>{openingAtlas=null})
 }
 await openingAtlas
}
const lookup=k=>materialKey(k)||index[k]
const sheetNeeded=k=>lookup(k)&&!sheetCache.has(lookup(k)[0])
export function isReady(p){return !!atlas.size&&frameReady(selectFrame(p))&&!p.patch?.some(a=>sheetNeeded(a[0]))&&!plantSources(p.repair).some(sheetNeeded)&&!sheetNeeded(p.species)&&!p.items.some(a=>sheetNeeded(a.kind))}
async function loadSheet(sheet){
 if(!sheet||sheetCache.has(sheet))return
 const epoch=sheetEpoch,pic=await read('sets/'+sheet)
 if(epoch===sheetEpoch)sheetCache.set(sheet,pic)
}
const fillSheet=k=>loadSheet(lookup(k)?.[0])
// Pendant previews need the insect and ornaments, never the original case.
export async function prepareSpecimen(p){
 const used=new Set()
 const add=k=>{const sheet=lookup(k)?.[0];if(sheet)used.add(sheet)}
 add(p.species)
 for(const [kind] of p.patch||[])add(kind)
 for(const kind of plantSources(p.repair))add(kind)
 for(const item of p.items)add(item.kind)
 await Promise.all([preload(),...Array.from(used,loadSheet)])
 return used
}
// Only trim between serial draws. A sheet may serve many tiles on a wing.
export function trimSheets(keep){
 for(const name of sheetCache.keys())if(!keep.has(name))sheetCache.delete(name)
}
export async function preparePiece(p){
 await Promise.all([loadFrame(selectFrame(p),read),prepareSpecimen(p)])
}
function stamp(c,key,x,y,w,h=w,small=false){
 if(key.startsWith('wire_')){
  if(!drawn.has(key)){
   const tile=surface(key==='wire_leaf'?520:1024)
   metalwork(tile.getContext('2d'),key,0,0,tile.width,tile.height)
   if(drawn.size>=10)drawn.delete(drawn.keys().next().value)
   drawn.set(key,tile)
  }
  c.drawImage(drawn.get(key),x,y,w,h);return
 }
 if(materialStamp(c,key,x,y,w,h,sheetCache))return
 if(atlas.has(key)){c.drawImage(atlas.get(key),x,y,w,h);return}
 if(index[key]){
  const [group,n,grid=4]=index[key],im=sheetCache.get(group)
  if(im){
   const sw=im.width/grid,sh=im.height/grid,inset=botanicalTile(key)?2:0
   c.drawImage(im,n%grid*sw+inset,Math.floor(n/grid)*sh+inset,sw-2*inset,sh-2*inset,x,y,w,h)
  }
  return
 }
 if(!drawn.has(key)){
  const wing=key.startsWith('b_'),side=wing?960:550
  const art=surface(small?174:side)
  ;(wing?drawButterfly:drawOrnament)(art.getContext('2d'),key,art.width)
  if(small){c.drawImage(art,x,y,w,h);return}
  if(drawn.size>=10)drawn.delete(drawn.keys().next().value)
  drawn.set(key,art)
 }
 c.drawImage(drawn.get(key),x,y,w,h)
}
let pressOne=plantPress(surface,stamp)
function pixelScale(c){
 const m=c.getTransform()
 return Math.hypot(m.a,m.b)
}
function pressed(c,plants){
 const scale=pixelScale(c)
 for(const g of plants)pressOne(c,plantKey(g.kind,g.tile),g.x,g.y,g.r,g.rotation,g.light,scale)
}
function gardenSample(c,id,w){
 c.save();c.scale(w/128,w/128)
 const leaf=(x,y,r,rotation,tile)=>({x,y,r,rotation,tile,kind:'leaf'})
 const flower=(x,y,r,rotation,tile)=>({x,y,r,rotation,tile,kind:'flower'})
 if(id==='flowers')pressed(c,[flower(42,39,31,.3,1),flower(93,68,25,1,8),flower(51,82,39,-.3,5)])
 else if(id==='leaves')pressed(c,[leaf(38,71,43,-.6,6),leaf(72,50,46,.33,5),leaf(89,82,40,1,9)])
 else pressed(c,[leaf(91,43,42,.68,5),leaf(42,80,45,-1.95,8),leaf(86,86,42,1.91,3),flower(75,82,24,.1,0),flower(44,50,35,.3,4)])
 c.restore()
}
// All papers use the same grain. Generate it once, then tint without
// a GPU readback or another 2.88 million calls to the seeded generator.
let fibres,strokeSeed
function plate(key){
 if(pads.has(key))return pads.get(key)
 const pic=surface(),c=pic.getContext('2d')
 let seed=strokeSeed??1051
 function rand(){seed=(seed*48271)%2147483647;return seed/2147483647}
 if(!fibres){
   fibres=new Int8Array(1200*1200)
   for(let j=0;j<fibres.length;j++)fibres[j]=Math.round((rand()+rand()-1)*19)
   strokeSeed=seed
 }
 const data=c.createImageData(1200,1200),bytes=data.data
 const rgb=parseInt(tone[key].slice(1),16),red=rgb>>16,green=(rgb>>8)&255,blue=rgb&255
 for(let j=0,i=0;j<fibres.length;j++,i+=4){
   const val=fibres[j]
   bytes[i]=red+val;bytes[i+1]=green+val;bytes[i+2]=blue+val;bytes[i+3]=255
 }
 c.putImageData(data,0,0)
 for(let i=0;i<11400;i++){
   c.beginPath();let x=rand()*1200,y=rand()*1200
   c.moveTo(x,y);c.lineTo(x+rand()*20-10,y+rand()*5-3)
   c.lineWidth=.4+rand()*1.3;c.strokeStyle=rand()<.45?'rgba(99,51,24,.10)':'rgba(255,249,231,.14)';c.stroke()
 }
 const g=c.createRadialGradient(700,440,80,640,550,820)
 g.addColorStop(0,'#fffefa1c');g.addColorStop(.7,'#80542805');g.addColorStop(1,'#381f0f3b')
 c.fillStyle=g;c.fillRect(0,0,1200,1200)
 if(pads.size>2)pads.delete(pads.keys().next().value)
 pads.set(key,pic)
 return pic
}
function insect(p,guide=false){
 const id=guide?null:wingKey(p)
 if(!guide&&store.has(id))return store.get(id)
 const side=960,pic=surface(side),c=pic.getContext('2d')
 c.imageSmoothingQuality='high'
 stamp(c,p.species,0,0,side,side)
 chitin(c,p,atlas.get(p.species)??sheetCache.get(index[p.species]?.[0]))
 // Ignore stray flecks at the extreme borders of the atlas tiles.
 if(atlas.has(p.species)){c.clearRect(0,0,side,40);c.clearRect(0,924,side,36)}
 if(p.damage!=='none'){
   const left=p.damage.startsWith('l'),full=p.damage.length>2,top=p.damage.endsWith('t')&&!full
   // Forewing/hindwing boundaries measured in 960-unit atlas coordinates.
   const [root,waist,middle,tip,end,antenna=664]={
     raven:[514,407,390,751,446],morpho:[508,457,490,801,515],
     monarch:[511,491,516,753,511],kite:[509,415,406,742,444],
     emerald:[511,412,383,749,435],apollo:[519,421,396,790,454],
     tiger:[515,395,390,756,401],peacock:[516,417,455,791,455],
     lilac:[517,451,440,790,471],
     m_0_0:[507,485,483,754,495],m_1_0:[506,405,380,750,431],
     m_2_0:[504,382,401,761,420],
     // Off-centre thoraces; keep the cut on the wing side of the body.
     m_3_0:[left?486:536,483,491,734,503,left?664:744],
     m_7_0:[left?443:573,510,516,left?760:878,523,left?683:960],
     m_7_1:[left?458:569,504,536,left?704:816,524,left?675:783],
     m_7_2:[left?489:531,435,410,762,455],
     m_8_0:[left?483:548,440,433,775,449,left?664:700],
     m_8_2:[left?480:548,411,403,762,420],
     m_blush:[518,440,423,818,436],m_azure:[512,488,487,823,499],
     m_frost:[510,494,507,832,494],m_mint:[526,226,313,782,329]
   }[p.species]||(p.species.startsWith("b_")?[507,417,405,756,451]:[505,455,439,771,471])
   function trace(k){
     k.beginPath(); k.moveTo(root,waist)
     k.quadraticCurveTo(650,middle,tip,end);k.lineTo(side,end+5)
   }
   // The sloping inside edge keeps the antennae and body intact.
   function clipWing(k){
     k.save()
     if(left){k.translate(side,0);k.scale(-1,1)}
     if(full){k.beginPath();k.moveTo(root,side);k.lineTo(side,side)}
     else trace(k)
     k.lineTo(side,full||top?0:side)
     traceBody(k,p.species,left,root,waist,full,top,antenna)
     k.closePath();k.clip()
   }
   let patch
   if(guide||p.repair==='manual'){
     const mask=surface(side),ctx=mask.getContext('2d',{willReadFrequently:true})
     clipWing(ctx)
     if(left){ctx.translate(side,0);ctx.scale(-1,1)}
     ctx.drawImage(pic,0,0);ctx.restore()
     if(guide){
       clipWing(c);c.clearRect(0,0,side,side);c.restore()
       return {base:pic,mask}
     }
     patch=surface(side)
     drawParts(patch.getContext('2d'),p.patch,mask)
     handmade.set(pic,mask)
     settings.set(pic,p.patch.filter(v=>v[0].startsWith('@')).map(asGem))
   }else if((p.repair==='pave'||p.repair==='crystal')||isBotanical(p.repair)){
     patch=surface(side)
     const d=patch.getContext('2d',{willReadFrequently:true})
     clipWing(d)
     if(left){d.translate(side,0);d.scale(-1,1)}
     d.drawImage(pic,0,0);d.restore()
     const mask=d.getImageData(0,0,side,side)
     d.clearRect(0,0,side,side)
     if(isBotanical(p.repair)){
       const plants=arrangePlants(mask,p,waist)
       herbaria.set(pic,plants)
       pressed(d,plants)
     }else{
       const gems=setStones(mask,p,waist)
       settings.set(pic,gems)
       jeweller(d,gems)
     }
   }else if(p.repair!=='none'){
     patch=surface(side)
     const d=patch.getContext('2d')
     clipWing(d)
     const y=full?0:top?42:waist-({raven:128,tiger:112,emerald:85}[p.species]||32)
     const w=full?808:top?510:520,h=full?side:top?end+12-y:924-y
     const x=(full?704:top?725:696)-w/2
     if(p.repair==='wood'||p.repair==='lace'){
       // A fine, hollow wire holds the openwork at the outer rim.
       d.save()
       if(left){d.translate(side,0);d.scale(-1,1)}
       d.drawImage(pic,0,0)
       d.globalCompositeOperation='source-in'
       d.fillStyle=p.repair==='wood'?'#ab7a45':'#d7b985';d.fillRect(0,0,side,side)
       d.globalCompositeOperation='destination-out'
       d.drawImage(pic,8,8,side-16,side-16)
       d.restore()
     }
     d.save()
     if(left&&p.repair==='paper'){d.translate(2*x+w,0);d.scale(-1,1)}
     material(d,p.repair,x,y,w,h)
     d.restore()
     if(!full){
       trace(d);d.strokeStyle='#4e270f';d.lineWidth=13;d.stroke()
       d.strokeStyle='#ffd488';d.lineWidth=6;d.stroke()
     }
     d.restore();d.globalCompositeOperation='destination-in';d.drawImage(pic,0,0)
   }
   // Remove the original before placing tracery. Light can pass through the
   // gaps between branches or threads without retaining the old wing.
   clipWing(c);c.clearRect(0,0,side,side);c.restore()
   if(patch){inlays.set(pic,patch);c.drawImage(patch,0,0)}
 }
 if(store.size>3)store.delete(store.keys().next().value)
 store.set(id,pic)
 return pic
}
// Only the butterfly and the chosen gap determine the guide. Reopening
// the bench with a new stack on the same wing reuses the sampled outline.
let lastGuide
function outline(p){
 if(lastGuide?.species===p.species&&lastGuide.damage===p.damage)return lastGuide
 const {base,mask}=insect(p,true)
 const data=mask.getContext('2d').getImageData(0,0,960,960).data
 const points=[]
 let x0=960,y0=960,x1=0,y1=0
 for(let y=0;y<960;y+=3)for(let x=0;x<960;x+=3){
   if(data[(960*y+x)*4+3]<115)continue
   points.push(y*960+x)
   x0=Math.min(x,x0);y0=Math.min(y,y0);x1=Math.max(x,x1);y1=Math.max(y,y1)
 }
 if(!points.length)throw Error('这个位置没有可用的翅面。')
 lastGuide={species:p.species,damage:p.damage,base,mask,points,x0,x1,y0,y1}
 return lastGuide
}
export function repairGuide(p){
 const {base,mask,points,x0,x1,y0,y1}=outline(p)
 let parts=[]
 if(p.repair==='manual')parts=p.patch.map(a=>a.slice())
 else if((p.repair==='pave'||p.repair==='crystal'))parts=fromGems(settings.get(insect(p)))
 else if(isBotanical(p.repair))parts=fromPlants(herbaria.get(insect(p)))
 else if(p.repair!=='none')parts=[['~'+p.repair,(x0+x1)/2,(y0+y1)/2,Math.ceil(Math.hypot(x1-x0,y1-y0)*.51),0,500]]
 return {base,mask,points,x0,x1,y0,y1,parts}
}
export const loadPart=key=>fillSheet(key)
const fabrics=new Map()
function fabric(id){
 if(!fabrics.has(id)){
   const tile=surface(512),k=tile.getContext('2d')
   k.beginPath();k.arc(256,256,255,0,Math.PI*2);k.clip()
   material(k,id,0,0,512,512)
   fabrics.set(id,tile)
 }
 return fabrics.get(id)
}
// Intermediate for individually clipped textiles. Four scratch sizes
// keep a large swatch from slowing all future strokes. This is a bounded
// pool shared by the two bench layers, the live selection and exports.
const scraps=new Map()
function scrap(size){
 const edge=size<=128?128:size<=256?256:size<=512?512:960
 if(!scraps.has(edge))scraps.set(edge,surface(edge).getContext('2d'))
 return scraps.get(edge)
}
export function drawParts(c,parts,mask){
 let scale
 for(const a of parts){
   const [kind,x,y,r,angle,variant=500]=a
   if(kind.startsWith('@')){singleStone(c,asGem(a),scale??=pixelScale(c));continue}
   const rot=angle*Math.PI/180
   if(botanicalTile(kind)){
     pressOne(c,kind,x,y,r,rot,variant/999,scale??=pixelScale(c))
   }else if(kind.startsWith('~')){
     // A small circular swatch of any original textile. Clip that swatch
     // alone to the void so it never trims adjacent flowers or jewellery.
     const tile=fabric(kind.slice(1))
     if(!mask){
       c.save();c.translate(x,y);c.rotate(rot);c.drawImage(tile,-r,-r,2*r,2*r);c.restore()
       continue
     }
     const size=Math.min(960,Math.ceil(2*r)+4)
     const t=scrap(size)
     const u=Math.max(0,Math.floor(x-r)-1),v=Math.max(0,Math.floor(y-r)-1)
     t.clearRect(0,0,size,size)
     t.save();t.translate(x-u,y-v);t.rotate(rot);t.drawImage(tile,-r,-r,2*r,2*r);t.restore()
     t.save();t.globalCompositeOperation='destination-in';t.drawImage(mask,-u,-v);t.restore()
     c.drawImage(t.canvas,0,0,size,size,u,v,size,size)
   }else{
     setChip(c,kind,x,y,r,rot,stamp)
   }
 }
}
function item(c,a){
 if(botanicalTile(a.kind)){
   pressOne(c,a.kind,a.x*1200,a.y*1200,a.size*600,a.angle*Math.PI/180,.5,pixelScale(c),a.under)
 }else setOrnament(c,a,stamp)
}
function light(c,p){
 if(!['rose','water'].includes(p.repair)||p.damage==='none')return
 const sign=p.damage.startsWith('l')?-1:1
 const upper=p.damage.length===2&&p.damage.endsWith('t')
 let seed=52
 const rand=()=>{seed=(seed*48271)%2147483647;return seed/2147483647}
 const colors=p.repair==='rose'?['#ed4219','#f58b0b','#ffda73','#336fe5']:['#46ccfa','#6e78cf','#f0fafa','#c9eaff']
 c.save();c.globalCompositeOperation='overlay'
 for(let k=0;k<40;k++){
   const x=600+sign*(220+rand()*250)*p.scale,y=565+(upper?-1:1)*(146+rand()*383)*p.scale
   c.save();c.translate(x,y);c.rotate(sign*(upper?-.94:.94));c.scale(2.2,.7)
   const r=17+rand()*37,g=c.createRadialGradient(0,0,0,0,0,r),col=colors[k%4]
   g.addColorStop(0,col+'c3');g.addColorStop(1,col+'00');c.fillStyle=g;c.fillRect(-r,-r,r*2,r*2);c.restore()
 }
 c.restore()
}

// Pigment mask, exported separately from the plate. The direction of the
// reflected lobe and the two structural colours change with viewing angle.
// Gemstone coordinates match the original 1200-unit card. The compact
// lighting data contains only cut geometry. No inscriptions or recipe text.
export function facetField(p){
 if(!hasGems(p))return []
 const list=[],side=955*p.scale,m=side/960,x0=600-side/2,y0=553-side/2
 const wing=insect(p)
 // Compute visibility once when a piece changes. The animation loop only
 // receives the exposed cuts. Transparent gaps between petals pass light.
 let cover,alpha,checks=0
 const mask=()=>{
  if(!cover){
   cover=surface(300).getContext('2d',{willReadFrequently:true})
   cover.scale(.25,.25)
  }
  alpha=null;checks=0
  return cover
 }
 const visible=g=>{
  if(cover){
   const blocked=(x,y)=>{
    if(x<0||x>=1200||y<0||y>=1200)return false
    const u=Math.floor(x/4),v=Math.floor(y/4)
    if(++checks===12)alpha=cover.getImageData(0,0,300,300).data
    return (alpha?alpha[4*(v*300+u)+3]:cover.getImageData(u,v,1,1).data[3])>=176
   }
   if(blocked(g.x,g.y))return
   if(g.r>13){
    const a=g.r*.62,b=(g.ry||g.r)*.62
    if(blocked(g.x-a,g.y)||blocked(g.x+a,g.y)||blocked(g.x,g.y-b)||blocked(g.x,g.y+b))return
   }
  }
  list.push(g)
 }
 const append=g=>visible({...g,x:x0+g.x*m,y:y0+g.y*m,r:g.r*m})
 const set=(kind,x,y,d,rotation,fire)=>{
  const cut=jewelCuts[kind]
  if(!cut)return
  const {rx,ry,dx=0,dy=0,shape,tone,dome}=cut
  const v=Math.sin(rotation),u=Math.cos(rotation)
  visible({x:x+d*(u*dx-v*dy),y:y+d*(v*dx+u*dy),r:rx*d,ry:ry*d,rotation:rotation+cut.rotation,shape,tone,fire,dome:!!dome})
 }
 // Trace the stack from the viewer towards the mounting paper.
 for(let i=p.items.length-1;i>=0;i--){
  const a=p.items[i]
  if(a.under)continue
  set(a.kind,a.x*1200,a.y*1200,a.size*1200,a.angle*Math.PI/180,(a.x+2*a.y)%1)
  if(i||p.repair==='manual'||settings.has(wing))item(mask(),a)
 }
 if(p.repair==='manual'){
  const base=p.patch.findIndex(([k])=>k.startsWith('@')||jewelCuts[k])
  for(let i=p.patch.length-1;base!==-1&&i>=base;i--){
   const row=p.patch[i],[k,x,y,r,a,variant=500]=row
   if(k.startsWith('@'))append(asGem(row))
   else{
    set(k,x0+x*m,y0+y*m,2*r*m,a*Math.PI/180,variant/999)
    if(i>base){
     const ctx=mask()
     ctx.save();ctx.translate(x0,y0);ctx.scale(m,m)
     drawParts(ctx,[row],handmade.get(wing))
     ctx.restore()
    }
   }
  }
 }else for(const gem of settings.get(wing)||[])append(gem)
 return list.reverse()
}
export function glints(cnv,p){
 const size=cnv.width,c=cnv.getContext('2d')
 c.clearRect(0,0,size,size)
 if(!hasGems(p))return
 const side=955*p.scale
 c.save();c.scale(size/1200,size/1200)
 c.beginPath();c.rect(107,107,986,978);c.clip()
 c.save();c.translate(600-side/2,553-side/2);c.scale(side/960,side/960)
 lightStones(c,settings.get(insect(p))||[])
 c.restore()
 c.globalCompositeOperation='destination-out'
 for(const a of p.items.filter(t=>!t.under))item(c,a)
 c.restore()
}
export function iridescence(cnv,p,second){
 const wing=insect(p)
 nacre(cnv,p,second,wing,item,inlays.get(wing))
}
export function previewLabel(c,p,dark){
 const mode=p.caption&&p.caption!=='auto'?p.caption:deep(selectFrame(p))?'script':'title'
 if(mode==='plain')return
 if(mode==='script')return imprint(c,dark,selectFrame(p)==='minuit')
 c.textAlign='center';c.textBaseline='middle'
 c.fillStyle=dark?'#f0e7d6':'#3f3831'
 const name=p.title.replace(/\s+/g,' ').trim()
 const s=speciesInfo[p.species]
 const text=name&&name!=='无题'?name:s[0]
 c.font='36px "Songti SC","STSong","Noto Serif CJK SC",serif'
 c.fillText(text,600,993,790)
 const sub=s[3]||'W i n g l e t t e r'
 c.fillStyle=dark?'#dfcfb5':'#6d6152'
 c.font='italic 22px Georgia,"Times New Roman",serif'
 c.fillText(sub,600,1037,530)
 const half=Math.min(268,c.measureText(sub).width*.5+26)
 c.lineWidth=1;c.strokeStyle=dark?'#ecdbbc94':'#75685499'
 for(const sign of [1,-1]){c.beginPath();c.moveTo(600+sign*half,1037);c.lineTo(600+sign*(half+57),1037);c.stroke()}
}
export function ground(c,p,frame){
 if(recess(c,frame,p.paper,plate))return
 c.drawImage(plate(p.paper),0,0)
 const wash=c.createLinearGradient(80,60,990,1200)
 wash.addColorStop(0,'#fff7df14');wash.addColorStop(.34,'#fffffb13')
 wash.addColorStop(.59,'#cdd9ee03');wash.addColorStop(1,'#20160c18')
 c.fillStyle=wash;c.fillRect(0,0,1200,1200)
}
// A static export flattens the same specimen onto its raised shadow.
// During inspection the carrier moves independently inside the case.
// Only a contiguous bottom layer can be lifted without changing the
// artist's z order. Moving a wire above a petal keeps it with that petal.
export function silverBase(p){
 if(p.repair!=='manual')return 0
 const split=p.patch.findIndex(([k])=>!k.startsWith('wire_'))
 return Math.max(0,split)
}
function drawStack(c,wing,rows,x,y,side){
 c.save();c.translate(x,y);c.scale(side/960,side/960)
 c.beginPath();c.rect(0,0,960,960);c.clip()
 drawParts(c,rows,handmade.get(wing))
 c.restore()
}
function clearLayer(layer){
 const c=layer.getContext('2d')
 c.clearRect(0,0,layer.width,layer.height)
 c.save();c.scale(layer.width/1200,layer.width/1200)
 return c
}
export function render(cnv,p,back=false,selected=-1,relief=null,petals=null){
 const c=cnv.getContext('2d'),m=cnv.width/1200
 c.clearRect(0,0,cnv.width,cnv.height)
 c.save();c.scale(m,m)
 const frameID=selectFrame(p),ornate=frameID.startsWith('salon')
 if(back){drawBack(c,p);c.restore();return}
 const rim=ornate?43:0
 c.save();c.beginPath();c.rect(rim,rim,1200-rim*2,1200-rim*2);c.clip()
 ground(c,p,frameID)
 const dark=['night','forest','garnet','slate'].includes(p.paper)
 const edge=opening(frameID)
 c.beginPath();c.rect(edge,edge,1200-2*edge,1200-2*edge);c.clip()
 p.items.forEach(e=>{if(e.under)item(c,e)})
 light(c,p)
 const wing=insect(p),side=955*p.scale,x=600-side/2,y=553-side/2
 // Re-press the transparent stack exactly once at print resolution.
 // Drawing on top of the low-resolution inlay would double the shadows
 // and close the spaces between the silver veins.
 const printStack=!relief&&handmade.has(wing)&&side*m>960
 laySpecimen(c,wing,x,y,side,dark,m,!!relief||printStack)
 let face=relief?clearLayer(relief):c
 const split=relief&&petals?silverBase(p):0
 if(petals){
   const width=split?Math.min(relief.width,1440):1
   if(petals.width!==width)petals.width=petals.height=width
 }
 if(split||printStack){
   face.drawImage(outline(p).base,x,y,side,side)
   if(split){
     drawStack(face,wing,p.patch.slice(0,split),x,y,side)
     face.restore()
     face=clearLayer(petals)
   }
   drawStack(face,wing,split?p.patch.slice(split):p.patch,x,y,side)
 }else if(relief)face.drawImage(wing,x,y,side,side)
 else if((settings.has(wing)||herbaria.has(wing))&&side*m>960){
   c.save();c.translate(x,y);c.scale(side/960,side/960)
   if(herbaria.has(wing))pressed(c,herbaria.get(wing))
   else jeweller(c,settings.get(wing))
   c.restore()
 }
 p.items.forEach(e=>{if(!e.under)item(face,e)})
 previewLabel(c,p,dark)
 const a=p.items[selected]
 if(a){const size=a.size*1200;face.save();face.translate(a.x*1200,a.y*1200);face.rotate(a.angle*Math.PI/180)
 face.lineWidth=3;face.strokeStyle=dark?'#e2d3b8':'#384755';face.setLineDash([11,12]);face.strokeRect(-size/2,-size/2,size,size);face.restore()}
 if(relief)face.restore()
 c.restore();mount(c,frameID)
 if(!relief)quietReflection(c,frameID)
 c.restore()
}
const smallSheets=new Map()
// Release large backing stores before the next scene starts allocating.
// The shared atlas and solitaire masters stay available without a new preload.
// A borrowed repair guide may still own its mask, so only drop our reference.
export function releaseArtwork({keepSheets=false}={}){
 if(!keepSheets){
   sheetEpoch++
   sheetCache.clear()
 }
 smallSheets.clear()
 releaseFrames()
 lastGuide=null
 pressOne=plantPress(surface,stamp)
 const shrink=canvas=>{if(canvas)canvas.width=canvas.height=1}
 for(const wing of store.values()){
   shrink(inlays.get(wing))
   shrink(handmade.get(wing))
   shrink(wing)
 }
 store.clear()
 for(const pool of [pads,drawn,fabrics,scraps]){
   for(const entry of pool.values())shrink(entry.canvas||entry)
   pool.clear()
 }
}
const chipIndex=new Map()
for(const g of ['m_','wing','sticker']){
 const ks=Object.keys(index).filter(k=>!botanicalTile(k)&&!(index[k][2]===1&&!/^macro/.test(index[k][0]))).filter(k=>k.startsWith('m_')?g==='m_':species[k]?g==='wing':g==='sticker')
 ks.forEach((k,i)=>chipIndex.set(k,[g,i,Math.ceil(Math.sqrt(ks.length))]))
}
export async function thumbnail(canvas,group,key){
 const c=canvas.getContext('2d'),w=canvas.width,epoch=sheetEpoch
 c.clearRect(0,0,w,w)
 if(!atlas.size){await preload();if(epoch!==sheetEpoch)return}
 if(group==='sticker'||group==='wing'){
  if(materialKey(key)||!chipIndex.has(key))await fillSheet(key)
  if(epoch!==sheetEpoch)return
  if(!materialKey(key)&&chipIndex.has(key)){
   const [g,i,n]=chipIndex.get(key)
   if(!smallSheets.has(g)){
    const image=await read('small-'+g)
    if(epoch!==sheetEpoch)return
    smallSheets.set(g,image)
   }
   const im=smallSheets.get(g)
   c.drawImage(im,i%n*144,Math.floor(i/n)*144,144,144,0,0,w,w);return
  }
  c.imageSmoothingQuality='high';stamp(c,key,1,1,w-2,w-2,true)
 }else if(group==='material'&&isBotanical(key)){
  await Promise.all(plantSources(key).map(fillSheet))
  if(epoch!==sheetEpoch)return
  gardenSample(c,key,w)
 }else if(group==='material'&&key==='pave')pavéSample(c,w)
 else if(group==='material'&&key!=='none'){
  c.save();c.scale(w/512,w/512);material(c,key,0,0,512,512);c.restore()
 }else if(group==='frame'){
  const id=key==='auto'?'noir':key
  await loadFrame(id,read)
  if(epoch!==sheetEpoch)return
  c.save();c.scale(w/1200,w/1200)
  c.fillStyle='#eae4d9';c.fillRect(56,56,1088,1088)
  if(!recess(c,id,id==='noir'||id==='minuit'?'night':'chalk',plate))mount(c,id);c.restore()
 }
}
