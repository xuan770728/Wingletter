import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {hang,lens,curate,capacity} from '../public/exhibition.mjs'
import {examples} from '../public/letters.mjs'
const samples=examples.map(piece=>({piece,source:'sample'}))
// Project all eight glass corners, including the extra width introduced by yaw.
function footprint(p,c,w,h,focus=false){
 const rot=(x,y,a)=>[x*Math.cos(a)-y*Math.sin(a),y*Math.cos(a)+x*Math.sin(a)]
 let l=Infinity,r=-Infinity,t=Infinity,b=-Infinity
 for(const u of [-.5,.5])for(const v of [-.5,.5])for(const j of [-.348,.348]){
  let [x,z]=rot(u*p.size,j*p.size,-p.angle*Math.PI/180)
  x+=p.x-w/2+c.x
  let y=p.y-h/2+c.y+v*p.size
  z+=focus?0:p.z
  ;[x,z]=rot(x,z,-c.ry*Math.PI/180)
  ;[y,z]=rot(y,z,c.rx*Math.PI/180)
  const m=c.distance/(c.distance/c.k-z)
  assert.ok(m>0)
  l=Math.min(l,w/2+x*m);r=Math.max(r,w/2+x*m)
  t=Math.min(t,h/2+y*m);b=Math.max(b,h/2+y*m)
 }
 return {l,r,t,b}
}
const screens=[[320,480],[393,649],[420,710],[768,840],[1024,800],[1270,847],[1363,716],[1400,516],[700,191],[855,245]]
test('each column shares a single post, with space between adjacent cases',()=>{
 for(const [w,h] of screens)for(let n=1;n<=capacity;n++){
   const slots=hang(n,w,h)
   assert.equal(slots.length,n)
   slots.forEach(({x,y,size:s,col,z},i)=>{
    const rails=slots.filter(q=>q.col===col&&q.rail)
    assert.equal(rails.length,1)
    assert.equal(rails[0].x,x)
    assert.equal(rails[0].z,z)
    for(const q of slots.slice(i+1)){
     assert.ok(Math.abs(q.x-x)>=1.22*s||Math.abs(q.y-y)>s)
    }
   })
 }
})
test('the gallery camera frames the complete case at rest and when approached',()=>{
 for(const [w,h] of screens)for(let n=1;n<=capacity;n++){
  const start=lens(null,w,h)
  assert.equal(start.k,1)
  for(const p of hang(n,w,h)){
   const zoom=lens(p,w,h)
   assert.ok(zoom.k>1)
   for(const c of [start,zoom]){
    const q=footprint(p,c,w,h,c===zoom)
    assert.ok(q.l>=0&&q.r<=w&&q.t>=0&&q.b<=h,JSON.stringify({w,h,n,p,q,zoom:c===zoom}))
   }
   assert.notEqual(lens(p,w,h,0,.7).rx,zoom.rx)
   assert.notEqual(lens(p,w,h,.5,0).ry,zoom.ry)
  }
 }
})
test('public submissions lead the room and are not duplicated as collection examples',()=>{
 const one={...samples[0],source:'gallery',author:'visitor',showBack:false}
 const works=curate([one],samples,'all')
 assert.equal(works[0],one)
 assert.equal(works.length,capacity)
 assert.ok(works.slice(1).every(e=>e.source==='sample'&&e!==samples[0]))
 assert.equal(curate([],samples,'all').length,examples.length)
 assert.deepEqual(curate([],samples,'own'),[])
 assert.deepEqual(curate([one],samples,'own'),[one])
 const full=Array.from({length:capacity*4},(_,id)=>({...one,id}))
 assert.deepEqual(curate(full,samples,'all'),full)
})
test('each permanent exhibit has its own small wall print',()=>{
 for(let i=0;i<examples.length;i++){
  const b=readFileSync(new URL('../public/art/hang/'+i+'.webp',import.meta.url))
  assert.equal(b.toString('ascii',8,12),'WEBP')
  assert.ok(b.length>4096&&b.length<130000)
 }
})

