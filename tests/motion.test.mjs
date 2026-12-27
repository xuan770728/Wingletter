import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {existsSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {bindMotion} from '../public/motion.mjs'
const {giftPage} = await import(existsSync(new URL('../gift.mjs', import.meta.url)) ? '../gift.mjs' : '../opensource/gift.mjs')

// Run the same standalone handler the recipient gets, with a controllable clock.
function rig(quiet = false, callbacks = {}) {
  const frames = new Map(), faces = [], paints = [], tilts = [], ready = [], blur = new Set()
  let reads = 0, next = 0, time = 0
  const env = {
    performance:{now:()=>time},
    matchMedia:()=>({matches:quiet}),
    requestAnimationFrame(fn) {frames.set(++next,fn);return next},
    cancelAnimationFrame(id) {frames.delete(id)},
    window:{addEventListener:(_,f)=>blur.add(f), removeEventListener:(_,f)=>blur.delete(f)},
  }
  const box = {
    isConnected:true, classList:{add(){},remove(){},toggle(){}},
    style:{setProperty(k,v){this[k]=v}}, setAttribute(k,v){this[k]=v},
    setPointerCapture(){},
    getBoundingClientRect(){reads++;return {left:0,top:0,width:400,height:400}},
  }
  const api = runInNewContext('('+bindMotion.toString()+')', env)(box,{
    face:b=>faces.push(b),paint:(t,p)=>{paints.push(t);tilts.push(p)},ready:()=>ready.push(1),...callbacks,
  })
  function tick(delta = 500) {
    time += delta
    for(const [id,fn] of [...frames]) {frames.delete(id);fn(time)}
  }
  function send(type,x,t,y=50,id=1) {
    time=t
    box['onpointer'+type]({type:'pointer'+type,pointerId:id,button:0,isPrimary:true,
      timeStamp:t,clientX:x,clientY:y,pointerType:'touch'})
  }
  return {box,api,send,tick,faces,ready,paints,tilts,env,blur,frames,reads:()=>reads}
}

test('tap and small jitter do nothing while a diagonal drag holds both axes',()=>{
  const {send,faces,paints,tilts,ready,tick,reads}=rig()
  send('down',50,0)
  assert.equal(ready.length,1)
  send('move',51,3)
  send('up',52,6)
  tick()
  assert.deepEqual(paints,[0])
  send('down',50,600)
  send('move',110,650,230)
  send('up',110,655,240)
  tick()
  assert.equal(reads(),2)
  assert.deepEqual(faces,[])
  assert.deepEqual(paints,[0,60/256])
  assert.deepEqual(tilts,[0,-190/400*132])
})

test('one layout read per drag, one paint per frame and no early editor panel switch',()=>{
  const {send,faces,paints,tick,reads,api}=rig()
  send('down',50,0)
  for(let i=1;i<=18;i++)send('move',50+i*10,i*5)
  assert.equal(paints.length,1)
  tick(5)
  assert.equal(paints.length,2)
  assert.equal(paints.at(-1),180/256)
  send('up',230,100)
  assert.equal(reads(),1)
  assert.deepEqual(faces,[])
  tick()
  assert.deepEqual(faces,[true])
  assert.equal(api.isBack(),true)
  api.reset()
  tick()
  assert.equal(api.isBack(),false)
  assert.deepEqual(faces,[true,false])
})

test('a short flick works in either direction, but pausing, cancelling or reversing removes momentum',()=>{
  for (const sign of [-1,1]) for (const kind of ['flick','pause','reverse','cancel','blur']) {
    const {send,faces,tick,blur}=rig()
    send('down',200,0)
    send('move',200+sign*(kind==='reverse'?165:80),50)
    tick(5)
    if(kind==='reverse')send('move',200+sign*95,75)
    if(kind==='blur')for(const fn of blur)fn({type:'blur'})
    else send(kind==='cancel'?'cancel':'up',200+sign*(kind==='reverse'?95:80),kind==='pause'?400:80)
    tick()
    assert.equal(blur.size,0)
    assert.deepEqual(faces,kind==='flick'?[true]:[],kind)
  }
})

test('catching an animation and dragging back continues from the displayed angle',()=>{
  const {send,faces,tick,paints}=rig()
  send('down',50,0)
  send('up',230,130)
  tick(35)
  const caught=paints.at(-1)
  assert.ok(caught>.6 && caught<1)
  send('down',320,170)
  send('move',260,195)
  tick(10)
  assert.ok(Math.abs(paints.at(-1) - (caught - 60/256))<.00001)
  send('up',130,240)
  tick()
  assert.deepEqual(faces,[])
  assert.equal(Math.abs(paints.at(-1)),0)
})

test('reduced motion snaps at release and preserves keyboard navigation',()=>{
  const {box,frames,send,faces}=rig(true)
  send('down',300,0)
  send('up',100,200)
  box.onkeydown({key:'ArrowRight',preventDefault(){}})
  assert.deepEqual(faces,[true,false])
  assert.equal(frames.size,0)
})

test('offline keepsake contains the shared handler, both overlays and matching CSP',async()=>{
  const bytes=Buffer.from('fixture')
  const page=await giftPage(bytes,bytes,bytes,bytes)
  const source=page.match(/<script>([\s\S]*)<\/script>/)[1]
  assert.ok(page.includes('sha256-'+createHash('sha256').update(source).digest('base64')))
  assert.match(page, /<img id="glints"/)
  assert.match(page, /<img id="rainbow"/)
  const {box,env,send,tick}=rig()
  const els={stage:box}
  env.document={getElementById(id){return els[id]??={...box, style:{...box.style}}}}
  runInNewContext(source,env)
  send('down',100,0)
  send('move',130,15)
  tick(5)
  assert.ok(els.glints.style.opacity>0)
  assert.ok(parseFloat(els.glints.style['--spark'])>50)
  send('up',280,120)
  tick()
  assert.equal(box['aria-valuetext'],'背面信笺')
})

test('a drag beyond the hard stop reverses on its very next pixel in either direction',()=>{
  for (const dir of [-1,1]) {
    const {send,tick,paints}=rig()
    send('down',200,0)
    send('move',200+dir*340,100)
    tick(8)
    assert.equal(paints.at(-1),dir)
    send('move',200+dir*339,120)
    tick(8)
    assert.equal(paints.at(-1),dir*(1-1/256))
    send('cancel',200,150)
    tick()
    assert.equal(paints.at(-1),0)
  }
})

test('release avoids a duplicate draw and settles monotonically even on irregular frames',()=>{
  const {send,tick,paints,faces}=rig()
  send('down',0,0)
  send('move',154,82)
  tick(10)
  const before=paints.length
  send('up',154,103)
  assert.equal(paints.length,before)
  for(const t of [4,4,8,8,17,33,16,45,28,20,60,70,150])tick(t)
  assert.ok(paints.every((v,i)=>i===0||(v>=paints[i-1]&&v<=1)))
  assert.equal(paints.at(-1),1)
  assert.deepEqual(faces,[true])
})

test('high-rate hover is coalesced into one frame and takes the most recent position',()=>{
  const {box,tick,frames,paints,reads}=rig()
  for(let x=0;x<=300;x++)box.onpointermove({pointerType:'mouse',offsetX:x,offsetY:200,buttons:0})
  assert.equal(reads(),1)
  assert.equal(frames.size,1)
  tick(8)
  assert.deepEqual(paints,[0,.09*.25])
  box.onpointerleave()
  tick()
  assert.equal(paints.at(-1),0)
})

test('a failed pointer capture cannot leave the next drag locked',()=>{
  const {box,send,tick,faces,blur}=rig()
  box.setPointerCapture=()=>{throw Error('capture unavailable')}
  send('down',25,0)
  for(const handler of [...blur].slice(0,1)){
    handler({type:'pointermove',pointerId:1,clientX:210,clientY:50,timeStamp:40})
    handler({type:'pointerup',pointerId:1,clientX:210,clientY:50,timeStamp:60})
  }
  assert.equal(blur.size,0)
  tick()
  send('down',25,600)
  send('up',210,670)
  tick()
  assert.deepEqual(faces,[true,false])
})

test('the movable aperture keeps the gems registered to the static frame and respects reduced motion',async()=>{
  const {bindTurntable}=await import('../public/turntable.mjs')
  const layers={}
  const doc={createElement(){return {ownerDocument:doc,style:{},setAttribute(){},append(){}}}}
  for(const name of ['.object','.rotor','.face','.back','.prism','.violet','.glint','.glints']){
    layers[name]={...doc.createElement(),querySelector:key=>layers[key],append(node){if(node.className)layers[node.className]=node},classList:{add(){}}}
  }
  const {paint}=runInNewContext('('+bindTurntable.toString()+')',{bindMotion:(_,opts)=>opts})(layers['.object'],{})
  paint(.08,1,false)
  const aperture=layers['wl-aperture'].style
  const shift=el=>Number(el.transform.match(/translateX\((.*)%\)/)[1])
  assert.equal(shift(aperture),-shift(layers['.glints'].style))
  assert.ok(aperture.opacity>0)
  assert.deepEqual(layers['.object'].style,{})
  paint(.08,1,true)
  assert.equal(aperture.opacity,0)
  assert.equal(layers['.violet'].style.opacity,layers['.prism'].style.opacity)
})

test('all four diagonal directions latch without snapping, on touch, pen and mouse',()=>{
  for(const dx of [-56,56])for(const dy of [-47,47])for(const pointerType of ['touch','pen','mouse']){
    const {box,api,tick,frames,paints,tilts,reads}=rig()
    const ev=(type,x,y,t)=>box['onpointer'+type]({pointerType,type:'pointer'+type,button:0,pointerId:1,
       clientX:200+x,clientY:200+y,isPrimary:true,timeStamp:t})
    ev('down',0,0,0)
    for(let n=1;n<=8;n++)ev('move',dx*n/8,dy*n/8,n*40)
    tick(320)
    ev('up',dx,dy,330)
    box.onpointerleave()
    box.onpointermove({pointerType:'mouse',buttons:0,offsetX:40,offsetY:40})
    tick()
    assert.equal(paints.length,2)
    assert.equal(paints.at(-1),dx/256)
    assert.equal(tilts.at(-1),-dy/400*132)
    assert.equal(frames.size,0)
    assert.equal(reads(),1)
    api.straighten()
    tick()
    assert.equal(paints.at(-1),0)
    assert.equal(tilts.at(-1),0)
  }
})

test('a slow vertical drag inspects the artwork, reverses immediately at limits and holds on either face',()=>{
  for(const sign of [-1,1])for(const back of [false,true]){
    const {box,api,send,tick,frames,paints,tilts,faces}=rig()
    if(back){box.onkeydown({key:'ArrowRight',preventDefault(){}});tick()}
    send('down',160,600,200)
    send('move',160,1200,200-sign*260)
    tick(8)
    assert.equal(tilts.at(-1),sign*65)
    send('move',160,1230,200-sign*259)
    tick(8)
    assert.ok(Math.abs(tilts.at(-1)-sign*(65-132/400))<1e-6)
    send('up',160,1260,200-sign*259)
    assert.equal(frames.size,0)
    const held=tilts.at(-1)
    send('down',100,1400,180)
    send('move',140,1520,180+sign*75)
    tick(8)
    assert.ok(Math.abs(tilts.at(-1))<Math.abs(held))
    send('cancel',150,1600)
    tick()
    assert.equal(tilts.at(-1),held)
    assert.equal(paints.at(-1),Number(back))
    assert.deepEqual(faces,back?[true]:[])
    api.straighten()
    tick()
    assert.equal(tilts.at(-1),0)
    assert.equal(api.isBack(),back)
  }
})

test('a committed vertical flick crosses the narrow edge smoothly, revealing the upright opposite face',()=>{
  for (const sign of [-1,1]) {
    const {paints,tilts,send,tick,api,faces}=rig()
    send('down',170,0,200)
    send('move',172,55,200-sign*172)
    tick(4)
    send('up',172,65,200-sign*172)
    assert.deepEqual(faces,[])
    for(let i=0;i<75;i++)tick(6)
    assert.deepEqual(faces,[true])
    assert.equal(api.isBack(),true)
    assert.equal(Math.abs(paints.at(-1)),1)
    assert.equal(tilts.at(-1),0)
    // Plot the viewed normal through the edge. Although pitch and yaw use a
    // different representation on the reverse, the panel must not jump.
    const normals=paints.map((yaw,i)=>{
      const x=yaw*Math.PI,y=tilts[i]*Math.PI/180
      return [Math.sin(x),-Math.sin(y)*Math.cos(x),Math.cos(y)*Math.cos(x)]
    })
    for(let i=2;i<normals.length;i++){
      const distance=Math.hypot(...normals[i].map((v,j)=>v-normals[i-1][j]))
      assert.ok(distance<.14,'continuous normal through the edge')
    }
    send('down',160,600,200)
    send('up',160,674,200+sign*177)
    tick()
    assert.deepEqual(faces,[true,false])
    assert.equal(api.isBack(),false)
    assert.equal(tilts.at(-1),0)
  }
})

test('short, held, reversed or off-axis vertical gestures do not launch a vertical turn',()=>{
  for(const kind of ['short','held','reversed','diagonal']){
    const {send,tick,faces}=rig()
    send('down',100,0,30)
    const y=kind==='short'?140:205,x=kind==='diagonal'?205:100
    send('move',x,52,y)
    send('up',x,kind==='held'?320:65,kind==='reversed'?185:y)
    tick()
    assert.deepEqual(faces,[],kind)
  }
})

test('Home squares up the current side, vertical arrows tilt, and Escape rolls back a partial drag',()=>{
  for(const quiet of [false,true]){
    const {box,api,send,tick,paints,tilts,faces}=rig(quiet)
    const key=key=>{box.onkeydown({key,preventDefault(){}});tick()}
    key('ArrowRight')
    key('ArrowUp')
    key('ArrowUp')
    key('ArrowDown')
    assert.equal(tilts.at(-1),12)
    send('down',150,2200)
    send('move',220,2290,112)
    tick(10)
    key('Escape')
    assert.equal(tilts.at(-1),12)
    assert.equal(paints.at(-1),1)
    key('Home')
    assert.equal(tilts.at(-1),0)
    assert.equal(paints.at(-1),1)
    assert.equal(api.isBack(),true)
    api.reset()
    tick()
    assert.deepEqual(faces,[true,false])
  }
})

test('picking and moving a sticker inverts both axes of an inspected plate',()=>{
  let hit,delta,cancelled
  const item={}
  const {box,send,tick,paints,tilts}=rig(false,{
    grab:(x,y)=>{hit=[x,y];return tilts.at(-1)?item:null},
    move:(target,x,y)=>{assert.equal(target,item);delta=[x,y]},
    release:cancel=>{cancelled=cancel},
  })
  send('down',120,0,200)
  send('up',184,500,100)
  tick()
  const a=paints.at(-1)*Math.PI,b=tilts.at(-1)*Math.PI/180
  function screen(u,v){
    return [200+400*(u-.5)*Math.cos(a),200+400*((v-.5)*Math.cos(b)+(u-.5)*Math.sin(b)*Math.sin(a))]
  }
  const [x,y]=screen(.67,.28),[xx,yy]=screen(.72,.52)
  send('down',x,1200,y)
  send('move',xx,1240,yy)
  box.onlostpointercapture({pointerId:1,type:'lostpointercapture'})
  assert.ok(Math.hypot(hit[0]-.67,hit[1]-.28)<1e-6)
  assert.ok(Math.hypot(delta[0]-.05,delta[1]-.24)<1e-6)
  assert.ok(cancelled)
  assert.equal(tilts.at(-1),33)
})

test('a raised sticker stays under the finger with perspective and frame thickness',()=>{
  let hit,change
  const {box,env,send,tick,paints,tilts}=rig(false,{
    grab:(x,y,sx,sy)=>{hit=[x-sx,y-sy];return tilts.at(-1)?{}:null},
    move:(item,x,y)=>{change=[x,y]}, release(){},
  })
  box.parentElement={}
  box.classList.contains=name=>name==='arranging'
  const distance=1900,depth=13,edge={}
  box.querySelector=()=>edge
  env.getComputedStyle=target=>target===edge?{width:depth*2+'px'}:{perspective:distance+'px'}
  send('down',120,0,200)
  send('up',184,500,100)
  tick()
  const yaw=paints.at(-1)*Math.PI,pitch=tilts.at(-1)*Math.PI/180
  const a=Math.sin(yaw),b=Math.cos(yaw),u=Math.sin(pitch),v=Math.cos(pitch)
  function pixel(x,y){
    const px=(x-.5+.021*a*v)*400,py=(y-.5-.021*u)*400
    const rx=b*px+a*depth,rz=-a*px+b*depth
    const scale=distance/(distance-u*py-v*rz)
    return [200+rx*scale,200+(v*py-u*rz)*scale]
  }
  const [x,y]=pixel(.6,.31),[xx,yy]=pixel(.46,.54)
  send('down',x,1200,y)
  send('move',xx,1240,yy)
  send('up',xx,1280,yy)
  assert.ok(Math.hypot(hit[0]-.6,hit[1]-.31)<1e-6)
  assert.ok(Math.hypot(change[0]+.14,change[1]-.23)<1e-6)
})

test('sticker clicks stay put and coalesced release movement is consumed once',()=>{
  const moves=[]
  const {send}=rig(false,{
    grab:()=>({}),move:(_,x,y)=>moves.push([x,y]),release(){},
  })
  send('down',100,0,200)
  send('up',100,10,200)
  assert.deepEqual(moves,[])
  send('down',100,300,200)
  send('up',150,330,100)
  assert.deepEqual(moves,[[.125,-.25]])
})

test('the flip button requests a prepared back and returns to the front with or without animation',()=>{
 for(const quiet of [false,true]){
  const {api,tick,ready,faces,paints,frames}=rig(quiet)
  api.flip();tick()
  assert.equal(api.isBack(),true)
  assert.equal(paints.at(-1),1)
  api.flip();tick()
  assert.equal(api.isBack(),false)
  assert.deepEqual(faces,[true,false])
  assert.equal(paints.at(-1),0)
  assert.equal(frames.size,0)
  assert.equal(ready.length,2)
 }
})
