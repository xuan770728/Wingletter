import assert from 'node:assert/strict'
import {test} from 'node:test'
import {checkPatch,PATCH_LIMIT,fromPlants,fromGems,asGem} from '../public/patch.mjs'
import {stickers,materials} from '../public/model.mjs'
import {arrangePlants} from '../public/botany.mjs'
import {setStones} from '../public/pave.mjs'

const check=raw=>checkPatch(raw,stickers,materials)
const piece=(r=10)=>['fern',45,114,r,-11]
const reject=raw=>assert.throws(()=>check(raw),/[\u4e00-\u9fff]/)
const copies=(n,r)=>Array.from({length:n},()=>piece(r))
const tones=['ice','tide','blush','dusk','jade','violet','honey','amber','ruby']

test('manual patch uses the entire sticker drawer, cut gems and only the nine legacy swatches',()=>{
 const ids=[...Object.keys(stickers),...tones.map(t=>'@'+t),
   ...'rose leaf crystal paper sky gold wood lace water'.split(' ').map(s=>'~'+s)]
 const rows=ids.map(id=>[id,0,960,2,-360])
 assert.deepEqual(check(rows),rows.map(row=>[...row,500]))
 for(const id of ['constructor','toString','__proto__','@ruby ','@','@echo','~pave','~flowers','~none','~garden','~unknown','~~rose',null,{},['fern'],45]){
   reject([[id,0,0,2,0]])
 }
 assert.throws(()=>checkPatch([piece()],Object.create({fern:1}),materials))
 assert.throws(()=>checkPatch([['~wood',0,0,2,0]],stickers,{}))
})
test('patch normalization is independent, precise to tenths and stable after export',()=>{
 const rows=[['@jade',153.54,110.368,34.97,-27.63,0],['~sky',960,0,640,360,999],piece()]
 const result=check(rows)
 assert.deepEqual(result,[['@jade',153.5,110.4,35,-27.6,0],['~sky',960,0,640,360,999],[...piece(),500]])
 assert.deepEqual(check(JSON.parse(JSON.stringify(result))),result)
 result[0][0]='fern'
 assert.equal(rows[0][0],'@jade')
 assert.equal(rows[2].length,5)
 assert.deepEqual(check([]),[])
})
test('invalid tuple shapes, out-of-range values and non-finite input are rejected before rounding',()=>{
 for(const raw of [null,undefined,{},'',[{}],[[]],[piece().slice(0,4)],[[...piece(),2,3]],Array(1),[Array(5)],
                    [Object.assign(piece(),{note:'private'})],Object.assign([piece()],{extra:1})])reject(raw)
 for(const [i,invalid] of [[1,[-.001,960.001]],[2,[-1,961]],[3,[1.99,640.001]],[4,[-360.01,360.001]],[5,[-1,.001,1000]]]){
   for(const v of [...invalid,undefined,null,'5',false,Infinity,-Infinity,NaN]){
     const row=[...piece(),500]
     row[i]=v
     reject([row])
   }
 }
})
test('piece count, large elements and sum of squared radii have independent inclusive limits',()=>{
 assert.equal(PATCH_LIMIT,2600)
 assert.equal(check(copies(PATCH_LIMIT,2)).length,PATCH_LIMIT)
 reject(copies(PATCH_LIMIT+1,2))
 assert.equal(check([...copies(100,141),piece(140)]).length,101)
 reject(copies(101,140.1))
 const exact=[...copies(17,640),piece(180),piece(60),piece(20),piece(20)]
 assert.equal(check(exact).length,21)
 reject([...exact,piece(2)])
 reject([...exact.slice(0,-1),piece(20.01)])
})
test('plant conversion preserves stacking order, the full sheet, and light',()=>{
 const plants=[{kind:'leaf',x:74.51,y:552.04,r:17.61,rotation:Math.PI/2,tile:15,light:1},
               {kind:'flower',x:99,y:215,r:25,rotation:Math.PI*2.5,tile:0,light:0}]
 const rows=fromPlants(plants)
 assert.deepEqual(rows,[['p_foliage_16',74.5,552,17.6,90,999],['p_florets_1',99,215,25,90,0]])
 assert.deepEqual(check(rows),rows)
})
test('compact gem lighting and glints round-trip all 1000 values',()=>{
 const rows=Array.from({length:1000},(_,i)=>['@'+tones[i%tones.length],0,960,10,-90,i])
 assert.deepEqual(asGem(rows[732]),{x:0,y:960,r:10,rotation:-Math.PI/2,variation:.7,fire:.32,tone:tones[732%tones.length]})
 assert.deepEqual(fromGems(check(rows).map(asGem)),rows)
 assert.equal(fromGems([{...asGem(rows[0]),variation:.999,fire:.999}])[0][5],999)
})
test('an automatically repaired wing can be opened directly as a manual patch',()=>{
 const mask={width:960,height:960,data:new Uint8ClampedArray(960*960*4)}
 for(let y=200;y<680;y++)for(let x=510;x<826;x++)mask.data[(y*960+x)*4+3]=255
 for(const repair of ['flowers','leaves','garden','pave']){
   const recipe={repair,damage:'right'}
   const rows=repair==='pave'?fromGems(setStones(mask,recipe)):fromPlants(arrangePlants(mask,recipe))
   assert.ok(rows.length>16)
   assert.deepEqual(check(rows),rows)
 }
})
