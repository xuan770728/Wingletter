import assert from 'node:assert/strict'
import {test} from 'node:test'
import {existsSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {bindMotion} from '../public/motion.mjs'
import {bindTurntable} from '../public/turntable.mjs'
const {giftPage}=await import(existsSync(new URL('../gift.mjs',import.meta.url))?'../gift.mjs':'../opensource/gift.mjs')

const image=Buffer.from('image fixture')
function live(){
  const entries={}
  const doc={createElement:()=>({
    ownerDocument:doc,children:[],style:{},classList:{add(){}},setAttribute(){},
    querySelector:key=>entries[key],
    append(...children){
      this.children.push(...children)
      for(const child of children)if(child.className)entries[child.className]=child
    },
  })}
  for(const key of ['.object','.rotor','.face','.back','.glint','.float-window','.relief','.prism','.violet','.glints']){
    entries[key]=doc.createElement()
  }
  const {paint}=runInNewContext('('+bindTurntable.toString()+')',{bindMotion:(_,cb)=>cb})(entries['.object'],{})
  return {paint,entries}
}
test('a floating specimen, its scales and its stones move together behind the stationary glass aperture',()=>{
  const {paint,entries}=live()
  const group=entries['wl-carrier']
  assert.deepEqual(group.children.map(n=>Object.keys(entries).find(k=>entries[k]===n)),['.relief','.prism','.violet','wl-aperture'])
  assert.equal(entries['wl-aperture'].children[0],entries['.glints'])
  const panes=entries['wl-reflection'].style
  paint(0,0,false)
  assert.ok(panes.opacity>0 && panes.opacity<.4)
  assert.equal(group.style.transform,'translate3d(0%,0%,0)')
  paint(0,22,false)
  assert.match(group.style.transform,/^translate3d\(0%,-/)
  assert.match(panes.transform,/^translate3d\(0%,[1-9]/)
  assert.ok(entries['wl-aperture'].style.opacity>0)
  const [west,east,north,south]=entries['wl-recess'].children
  assert.notEqual(north.style.transform,'scaleY(0)')
  assert.equal(south.style.transform,'scaleY(0)')
  paint(-.16,-43,false)
  assert.match(group.style.transform,/^translate3d\(-/)
  assert.match(panes.transform,/^translate3d\([1-9]/)
  assert.notEqual(west.style.transform,'scaleX(0)')
  assert.equal(east.style.transform,'scaleX(0)')
  assert.equal(north.style.transform,'scaleY(0)')
  assert.notEqual(south.style.transform,'scaleY(0)')
  paint(.11,57,true)
  assert.match(entries['.rotor'].style.transform,/rotateX\(57deg\)/)
  assert.equal(entries['wl-aperture'].style.opacity,0)
  assert.equal(panes.transform,'translate3d(0%,0%,0)')
})
test('offline glass and specimen agree with the studio through a diagonal arc, and return to level',async()=>{
  const page=await giftPage(image,image,image,image,'noir',image)
  assert.match(page,/id="stage" class="wl-turn" data-frame="noir"/)
  assert.match(page,/id="relief" src="data:image\/webp;base64,/)
  const source=page.match(/<script>([\s\S]*)<\/script>/)[1]
  const byId={}
  const document={getElementById:id=>byId[id]??={
    style:{setProperty(k,v){this[k]=v}},classList:{toggle(){}},setAttribute(){},
  }}
  let offline,straight=false
  const bind=(_,cb)=>{offline=cb.paint;return {straighten:()=>{straight=true}}}
  runInNewContext(source.replace(bindMotion.toString(),'bind'),{document,bind})
  const {paint,entries}=live()
  for(const [t,p] of [[0,0],[.12,-45],[.39,60],[0,90],[1,-90],[1,0],[-.08,24],[0,0]]){
    paint(t,p,false);offline(t,p,false)
    assert.equal(byId.carrier.style.transform,entries['wl-carrier'].style.transform)
    assert.equal(byId.glass.style.transform,entries['wl-reflection'].style.transform)
    assert.equal(byId.glass.style.opacity,entries['wl-reflection'].style.opacity)
    const walls=entries['wl-recess'].children
    for(const [i,key] of ['west','east','north','south'].entries()){
      assert.equal(byId[key].style.transform,walls[i].style.transform)
      assert.doesNotMatch(walls[i].style.transform,/NaN|Infinity/)
    }
  }
  byId.straighten.onclick()
  assert.equal(straight,true)
})
test('a flat legacy gift still works and its frame field cannot inject text into the offline page',async()=>{
  const page=await giftPage(image,image,null,null,'noir"><script>bad()</script>')
  assert.match(page,/data-frame="legacy"/)
  assert.doesNotMatch(page,/bad\(\)|id="relief"/)
})

test('portable gem illumination runs offline with only its own CSP-authorized script',async()=>{
 const {createHash}=await import('node:crypto')
 const gems=[{x:500.2,y:620.55,r:70,tone:'ice',fire:.45353},{x:700,y:330,r:11,dome:true}]
 const page=await giftPage(image,image,image,null,'noir',image,gems)
 const scripts=[...page.matchAll(/<script>([\s\S]*?)<\/script>/g)]
 assert.equal(scripts.length,1)
 const js=scripts[0][1]
 assert.ok(page.includes("script-src 'sha256-"+createHash('sha256').update(js).digest('base64')+"'"))
 assert.match(page,/id="facetLight"/)
 assert.match(js,/"fire":0.4535/)
 assert.doesNotMatch(js,/signature|note":|fetch\(|XMLHttpRequest|\bimport\(/)
 assert.doesNotThrow(()=>new Function(js))
})
