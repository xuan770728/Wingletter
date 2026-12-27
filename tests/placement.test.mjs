import assert from 'node:assert/strict'
import {test} from 'node:test'
import {setAmount,hit,checked} from '../public/placement.mjs'
import {PATCH_LIMIT} from '../public/patch.mjs'

const leaf='p_foliage_5',flower='p_florets_4'
const brush=[flower,600,420,18.5,37.2,500]
const points=Array.from({length:128},(_,i)=>(180+Math.floor(i/8)*28)*960+560+i%8*36)
const flowers=rows=>rows.filter(t=>t[0]===flower)
const other=rows=>rows.filter(t=>t[0]!==flower)
function sample(){
 const rows=[]
 for(let i=0;i<20;i++){
   rows.push([leaf,548+i%4*46,180+Math.floor(i/4)*45,12+i/2,65-i*6,i*37])
   if(i%4===2)rows.push([flower,747.5,185+i*11,13+i/2,-i,710+i])
 }
 return checked(rows)
}
function change(rows,count,reflow=false){
 let state=1787
 return setAmount(rows,brush,count,points,reflow,()=>((state=state*48271%2147483647)/2147483647))
}

test('increasing five blossoms to eight preserves all twenty leaves and original stacking order',()=>{
 const rows=sample()
 const next=change(rows,8)
 assert.deepEqual(rows,sample())
 assert.equal(next.length,28)
 assert.equal(flowers(next).length,8)
 assert.deepEqual(next.slice(0,25),rows)
 assert.deepEqual(other(next),other(rows))
 for(const [id,x,y,r,angle] of next.slice(25)){
   assert.equal(id,flower)
   assert.ok(points.includes(y*960+x))
   assert.deepEqual([r,angle],brush.slice(3,5))
 }
 assert.deepEqual(checked(next),next)
})
test('reducing, reflowing and removing one flower variety leaves every other material in order',()=>{
 const rows=sample()
 rows.splice(11,0,['p_florets_5',581.6,192,23.5,8,655],['@ruby',740,410,10,21,228],['~paper',592,430,38,-57,900])
 const eight=change(rows,8)
 const fewer=change(eight,3)
 assert.deepEqual(flowers(fewer),flowers(rows).slice(0,3))
 const reset=change(fewer,3,true)
 assert.equal(flowers(reset).length,3)
 assert.notDeepEqual(flowers(reset),flowers(fewer))
 for(const row of flowers(reset))assert.ok(points.includes(row[2]*960+row[1]))
 for(const result of [eight,fewer,reset])assert.deepEqual(other(result),other(rows))
 assert.deepEqual(change(reset,0),other(rows))
})
test('invalid counts and missing anchors fail without changing the source patch',()=>{
 const rows=sample()
 for(const amount of [-1,2.5,NaN,Infinity,undefined,null,'8',PATCH_LIMIT-20+1]){
   assert.throws(()=>change(rows,amount),/整数/)
   assert.deepEqual(rows,sample())
 }
 assert.throws(()=>setAmount(rows,brush,6,[]),/缺口/)
 assert.throws(()=>setAmount(rows,['@ice',0,0,640,0],20,points),/面积/)
 assert.deepEqual(rows,sample())
})
test('hit testing selects among leaves, flowers, gems and swatches and respects overlay order',()=>{
 const stack=checked([[leaf,500,500,40,0],[flower,613,500,34,0],['@ice',713,500,4,0],['~lace',817,500,17,0]])
 assert.deepEqual(stack.map(row=>row[5]),[500,500,500,500])
 for(const [i,row] of stack.entries())assert.equal(hit(stack,row[1],row[2],12),i)
 assert.equal(hit(stack,721,500,12),2)
 assert.equal(hit(stack,300,300,12),-1)
 const overlap=checked([...stack,['@jade',500,500,8,0]])
 assert.equal(hit(overlap,500,500,12),4)
 assert.equal(hit(overlap,530,500,12),0)
})
