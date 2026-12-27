import assert from 'node:assert/strict'
import {test} from 'node:test'
import {arrangePlants} from '../public/botany.mjs'
import {normalize} from '../public/model.mjs'
import {normalize as validate} from '../core/model.mjs'
import {wingKey} from '../public/paint.mjs'

const raw={species:'m_1_0',damage:'right',repair:'garden'}
const defaults={botanyStyle:'full',botanySize:'medium',botanyPalette:'spring',botanySeed:0}
const materials={flowers:['flower'],leaves:['leaf'],garden:['flower','leaf']}
const palettes=['spring','moon','iris','amber','velvet','echo']

// Two asymmetric lobes, a hole and an abrupt colour transition. Invisible
// pixels include RGB data to catch placement based on colour alone.
function mask(damage='right'){
 const width=960,height=960,data=new Uint8ClampedArray(width*height*4)
 const left=damage.startsWith('l')
 for(let y=125;y<820;y++)for(let x=506;x<915;x++){
   const upper=damage!=='lb'&&damage!=='rb'&&((x-680)/220)**2+((y-308)/172)**2<1
   const lower=damage!=='lt'&&damage!=='rt'&&((x-626)/174)**2+((y-583)/213)**2<1
   const inside=(upper||lower)&&(x-709)**2+(y-306)**2>51**2
   const i=4*(width*y+(left?width-1-x:x))
   data[i]=y<430?240:23
   data[i+1]=y<430?112:103
   data[i+2]=y<430?26:210
   data[i+3]=inside?255:0
 }
 return {width,height,data}
}

test('flower heads, leaves and mixed arrangements respect the chosen wing and internal gaps',()=>{
 for(const damage of ['left','right','lt','rb','lb','rt']){
   const area=mask(damage)
   for(const [repair,kinds] of Object.entries(materials)){
     const plants=arrangePlants(area,normalize({...raw,damage,repair}))
     assert.deepEqual([...new Set(plants.map(p=>p.kind))].sort(),kinds,damage+' '+repair)
     for(const {tile,x,y,r,rotation} of plants){
       assert.ok(Number.isInteger(tile)&&tile>=0&&tile<16)
       assert.ok([x,y,r,rotation].every(Number.isFinite)&&r>0)
       // Stems and petals may overlap, but their anchors belong on the wing.
       assert.equal(area.data[4*(Math.round(y)*area.width+Math.round(x))+3],255,
         damage+' '+repair+' anchor at '+x+', '+y)
     }
   }
 }
})

test('a recipe recreates the same positions, and changing colours alone does not move the plants',()=>{
 const area=mask()
 const make=opts=>arrangePlants(area,normalize({...raw,botanySeed:302,...opts}))
 const layout=plants=>plants.map(({x,y,r,kind,rotation})=>[x,y,r,kind,rotation])
 const base=make()
 assert.deepEqual(make(),base)
 assert.notDeepEqual(layout(make({botanySeed:303})),layout(base))
 const colours=new Set()
 for(const botanyPalette of palettes){
   const plants=make({botanyPalette})
   assert.deepEqual(layout(plants),layout(base),botanyPalette)
   colours.add(plants.map(p=>p.tile).join(','))
 }
 assert.ok(colours.size>1)
 const open=make({botanyStyle:'veins'})
 assert.ok(open.length>0&&open.length<base.length)
 assert.ok(make({botanySize:'fine'}).length>make({botanySize:'bold'}).length)
 const blank={...area,data:new Uint8ClampedArray(area.data.length)}
 assert.deepEqual(arrangePlants(blank,normalize(raw)),[])
})

test('the editor and gallery retain botanical settings independently of the decoration budget',()=>{
 const items=Array.from({length:16},()=>({kind:'fern'}))
 for(const repair of Object.keys(materials)){
   const base=normalize({...raw,repair,items})
   for(const [field,value] of Object.entries(defaults))assert.equal(base[field],value)
   assert.equal(base.items.length,16)
   assert.deepEqual(validate(base),base)
   for(const botanyPalette of palettes){
     const setting={botanyStyle:'veins',botanySize:'fine',botanyPalette,botanySeed:999999}
     const piece=normalize({...base,...setting})
     assert.deepEqual(piece,{...base,...setting})
     assert.deepEqual(validate(JSON.parse(JSON.stringify(piece))),piece)
   }
 }
 for(const update of [{botanyStyle:'bad'},{botanySize:7},{botanyPalette:'constructor'},
                      {botanySeed:-1},{botanySeed:1000000},{botanySeed:'42'}]){
   for(const parse of [normalize,validate])assert.throws(()=>parse({...raw,...update}))
 }
})

test('botanical settings invalidate the wing cache and stay out of legacy leaf or diamond recipes',()=>{
 const base=normalize(raw)
 for(const option of [{repair:'leaves'},{repair:'flowers'},{botanyStyle:'veins'},
                      {botanySize:'bold'},{botanyPalette:'iris'},{botanySeed:42}]){
   assert.notEqual(wingKey(base),wingKey(normalize({...base,...option})))
 }
 for(const repair of ['leaf','pave','none']){
   const p=normalize({...base,repair})
   assert.equal(p.repair,repair)
   for(const field of Object.keys(defaults))assert.ok(!Object.hasOwn(p,field))
 }
 const intact=normalize({...base,damage:'none'})
 assert.equal(intact.repair,'none')
 for(const field of Object.keys(defaults))assert.ok(!Object.hasOwn(intact,field))
})
