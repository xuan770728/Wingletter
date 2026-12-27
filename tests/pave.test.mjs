import assert from 'node:assert/strict'
import {test} from 'node:test'
import {setStones} from '../public/pave.mjs'
import {jewelStudy} from '../public/letters.mjs'
import {normalize} from '../public/model.mjs'
import {normalize as validate} from '../core/model.mjs'
import {wingKey} from '../public/paint.mjs'
function mask(left=false){
 const width=960,height=960,data=new Uint8ClampedArray(width*height*4)
 for(let y=180;y<721;y++)for(let x=510;x<850;x++){
   if(Math.hypot((x-654)/193,(y-460)/270)>1||Math.hypot(x-699,y-470)<60)continue
   data.set(y<380?[205,91,45,255]:[21,191,214,255],4*(y*width+(left?width-1-x:x)))
 }
 return {width,height,data}
}
test('pavé respects a pierced, asymmetric mask on either side and keeps the cuts separate',()=>{
 for(const left of [true,false]){
  const area=mask(left)
  const stones=setStones(area,{...jewelStudy,damage:left?'left':'right'})
  assert.ok(stones.length>200)
  for(const [i,s] of stones.entries()){
    for(let j=0;j<i;j++){
      const t=stones[j]
      assert.ok(Math.hypot(s.x-t.x,s.y-t.y)>=s.r+t.r)
    }
    for(let k=0;k<36;k++){
      const x=Math.round(s.x+s.r*Math.cos(k*Math.PI/18)),y=Math.round(s.y+s.r*Math.sin(k*Math.PI/18))
      assert.equal(area.data[4*(960*y+x)+3],255)
    }
  }
 }
})
test('changing tone leaves every seat in place, and a seed and its original mask reproduce the setting',()=>{
 const area=mask(),make=opts=>setStones(area,{...jewelStudy,...opts})
 const base=make(),echo=make({paveTone:'echo'})
 const coords=a=>a.map(({x,y,r})=>[x,y,r])
 assert.deepEqual(coords(base),coords(echo))
 assert.deepEqual(base,make())
 assert.ok(new Set(echo.map(g=>g.tone)).size>=2)
 assert.notEqual(JSON.stringify(base),JSON.stringify(make({paveSeed:42})))
 assert.ok(make({paveSize:'fine'}).length>make({paveSize:'bold'}).length)
 const open=make({paveStyle:'veins'})
 assert.ok(open.length<base.length&&open.every(g=>g.kind!=='fill'))
})
test('pavé recipe is public-safe and compatible with 16 ornaments and older recipes',()=>{
 const raw={...jewelStudy,paveTone:'echo',items:Array(16).fill({kind:'diamond'})}
 assert.deepEqual(validate(raw),normalize(raw))
 for(const update of [{paveStyle:'arbitrary'},{paveSize:50},{paveTone:'toString'},{paveSeed:-2},{paveSeed:1e6}]){
  assert.throws(()=>validate({...raw,...update}))
 }
 for(const repair of ['none','paper']){
   const legacy=normalize({...raw,repair})
   assert.equal(legacy.repair,repair)
   assert.ok(!('paveSeed' in legacy))
 }
 for(const opt of [{paveSize:'fine'},{paveStyle:'veins'},{paveTone:'echo'},{paveSeed:2}])
  assert.notEqual(wingKey(jewelStudy),wingKey({...jewelStudy,...opt}))
})


test('legacy crystal repairs load shared settings and remain fully adjustable',()=>{
 const plate={v:1,species:'m_blush',repair:'crystal',damage:'right'}
 const legacy=normalize(plate)
 assert.deepEqual(validate(plate),legacy)
 assert.equal(legacy.paveSize,'medium')
 assert.equal(legacy.paveTone,'ice')
 const field=mask()
 const sample=patch=>setStones(field,normalize({...plate,...patch}))
 const small=sample({paveSize:'fine'}),large=sample({paveSize:'bold'})
 assert.ok(small.length>large.length)
 assert.ok(Math.max(...large.map(e=>e.r))>Math.max(...small.map(e=>e.r)))
 const plain=sample({}),tinted=sample({paveTone:'tide'})
 assert.deepEqual(plain.map(({x,y,r})=>[x,y,r]),tinted.map(({x,y,r})=>[x,y,r]))
 assert.ok(tinted.some(s=>s.kind==='center'&&s.tone==='tide'))
 assert.ok(plain.some(s=>s.kind==='center'&&s.r>45))
 assert.ok(sample({paveStyle:'veins'}).length<plain.length)
 assert.notDeepEqual(plain,sample({paveSeed:57}))
 for(const [i,g] of plain.entries()){
   for(const other of plain.slice(0,i))assert.ok(Math.hypot(g.x-other.x,g.y-other.y)>=g.r+other.r)
   for(let k=0;k<24;k++){
     const x=Math.round(g.x+g.r*Math.cos(k*Math.PI/12)),y=Math.round(g.y+g.r*Math.sin(k*Math.PI/12))
     assert.equal(field.data[4*(960*y+x)+3],255)
   }
 }
})

test('both automatic jewellery modes preserve every cut when passed to the manual editor',async()=>{
 const {fromGems,asGem}=await import('../public/patch.mjs')
 for(const repair of ['pave','crystal']){
   const p=normalize({...jewelStudy,repair,paveSize:'fine',paveTone:'echo'})
   const gems=setStones(mask(),p)
   const manual=normalize({...p,repair:'manual',patch:fromGems(gems)})
   assert.deepEqual(manual.patch.map(asGem),gems.map(({kind,...rest})=>rest))
 }
})
