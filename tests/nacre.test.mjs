import {test} from 'node:test'
import assert from 'node:assert/strict'
import {nacre} from '../public/nacre.mjs'

// A tiny canvas substitute keeps pixel and occlusion tests runnable
// in the zero-dependency distribution, even without the CLI renderer.
function bake(species,{single=false,ink=[132,193,227],inlay,items=[]}={}){
 const calls=[]
 const tile=()=>{
   const c={
     width:120,getContext:()=>c,
     clearRect(){},save(){},restore(){},scale(){},
     drawImage(pic,...box){
       calls.push([pic,c.globalCompositeOperation||'source-over',...box])
       if(c.globalCompositeOperation==='destination-out')c.excluded=pic.exclude
     },
     getImageData(x,y,w,h){
       calls.push(['read',x,y,w,h])
       const px=c.createImageData(w,h)
       for(let i=0;i<px.data.length;i+=4){
         const col=i/4%w
         px.data.set([...ink,col===c.excluded?0:255],i)
       }
       return px
     },
     createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4),w}),
     putImageData(px,x,y){c.px=px;c.origin=[x,y]},
     probe(x,y=40){const i=(c.px.w*y+x)*4;return [...c.px.data.slice(i,i+4)]}
   }
   return c
 }
 const west=tile(),east=single?null:tile()
 nacre(west,{species,scale:1,items},east,'wing',(c,item)=>c.drawImage(item),inlay)
 return {west,east,calls}
}

test('each specimen catches the opposite light at each viewing angle, with a single read of the wing region',()=>{
 const inks=new Set()
 for(const species of ['m_blush','m_azure','m_frost','m_mint']){
   const {west,east,calls}=bake(species)
   assert.equal(calls.filter(a=>a[0]==='read').length,1)
   assert.deepEqual(west.origin,east.origin)
   assert.ok(west.px.w<west.width)
   assert.equal(west.probe(48)[3],0)
   assert.equal(east.probe(48)[3],0)
   assert.ok(west.probe(23)[3]>east.probe(23)[3]*3)
   assert.ok(east.probe(72)[3]>west.probe(72)[3]*3)
   inks.add(west.probe(23).slice(0,3).join(','))
 }
 assert.equal(inks.size,4)
})

test('inlays and front ornaments mask structural colour without lighting dark veins or covering the reverse',()=>{
 const inlay={exclude:21},front={exclude:23},behind={under:true}
 const m=bake('m_azure',{inlay})
 assert.equal(m.west.probe(21)[3],0)
 assert.equal(m.east.probe(21)[3],0)
 assert.deepEqual(m.calls[1].slice(2),m.calls[0].slice(2))
 const f=bake('m_blush',{items:[front,behind]})
 assert.equal(f.west.probe(23)[3],0)
 assert.ok(f.west.probe(22)[3]>0)
 assert.ok(!f.calls.some(a=>a[0]===behind))
 assert.equal(bake('m_frost',{ink:[30,20,15]}).west.probe(22)[3],0)
 assert.equal(bake('m_azure',{ink:[89,55,26]}).west.probe(22)[3],0)
})

test('offline aperture keeps both directional colours, and legacy pigments remain reproducible',()=>{
 const {west}=bake('m_blush',{single:true})
 assert.ok(west.probe(23)[3]>40&&west.probe(72)[3]>40)
 assert.notDeepEqual(west.probe(23).slice(0,3),west.probe(72).slice(0,3))
 const legacy=bake('m_1_0')
 assert.deepEqual(legacy.west.px.data,bake('m_1_0').west.px.data)
 assert.ok(legacy.west.probe(23)[3]>bake('monarch').west.probe(23)[3])
})
