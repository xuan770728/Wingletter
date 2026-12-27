import {test} from 'node:test'
import assert from 'node:assert/strict'
import {bindPatchGestures} from '../public/patch-gesture.mjs'

function fixture(capture = true) {
  const view = new EventTarget(), canvas = new EventTarget()
  const captured = new Set(), log = []
  let measured=0
  canvas.ownerDocument = {defaultView:view}
  canvas.width = canvas.height = 2400
  canvas.getBoundingClientRect = () => {measured++;return {left:27,top:85,width:400,height:400}}
  canvas.setPointerCapture = id => {
    if (!capture) throw new Error('pointer capture unavailable')
    captured.add(id)
  }
  canvas.releasePointerCapture = id => captured.delete(id)
  const cleanup = bindPatchGestures(canvas, Object.fromEntries(
    ['start','move','finish','zoom'].map(name=>[name,(...args)=>log.push([name,...args])])
  ))
  function send(type, id, x, y, extra = {}, target = canvas) {
    const event = Object.assign(new Event(type,{cancelable:true}), {
      pointerId:id, button:0, isPrimary:id===1, pointerType:'touch',
      clientX:x+27, clientY:y+85, ...extra,
    })
    target.dispatchEvent(event)
    return event
  }
  return {send,view,log,captured,cleanup,measurements:()=>measured}
}

test('single pointer places and drags in CSS pixels, including final coalesced motion',()=>{
  const {send,log,captured}=fixture()
  send('pointerdown',1,30,20,{button:2})
  send('pointerdown',1,40,70)
  assert.ok(captured.has(1))
  send('pointermove',2,80,80)
  send('pointermove',1,90,83)
  send('pointerup',1,92,85)
  send('lostpointercapture',1)
  assert.deepEqual(log,[['start',40,70],['move',90,83],['move',92,85],['finish',false]])
})

test('pinching cancels placement once, then sends incremental scale and centroid pairs',()=>{
  const {send,log,captured}=fixture()
  send('pointerdown',1,40,100)
  send('pointerdown',2,140,100)
  assert.deepEqual([...captured],[1,2])
  send('pointermove',2,240,100)
  send('pointermove',1,90,100)
  send('pointermove',2,90,250)
  assert.deepEqual(log,[
    ['start',40,100],['finish',true],
    ['zoom',2,90,100,140,100],
    ['zoom',.75,140,100,165,100],
    ['zoom',1,165,100,90,175],
  ])
  send('pointerup',2,90,250)
  send('pointermove',1,125,80)
  send('pointerdown',3,110,300)
  send('pointermove',3,200,330)
  send('pointerup',1,125,80)
  send('pointerup',3,200,330)
  assert.equal(log.length,5)
  send('pointerdown',4,20,30)
  send('pointerup',4,20,30)
  assert.deepEqual(log.slice(5),[['start',20,30],['finish',false]])
})

test('cancel, capture loss, blur and repeated disposal never commit an aborted gesture',()=>{
  const {send,log,view,captured,cleanup}=fixture()
  send('pointerdown',1,40,30)
  send('pointercancel',1)
  send('lostpointercapture',1)
  send('pointerdown',1,40,30)
  send('lostpointercapture',1)
  send('pointerup',1,0,0)
  send('pointerdown',1,40,30)
  view.dispatchEvent(new Event('blur'))
  send('pointerup',1,0,0)
  send('pointerdown',1,40,30)
  cleanup()
  cleanup()
  send('pointerdown',1,40,30)
  assert.equal(captured.size,0)
  assert.deepEqual(log,Array.from({length:4},()=>[['start',40,30],['finish',true]]).flat())
})

test('coincident fingers and a third contact do not introduce invalid zoom or stray placement',()=>{
  const {send,log,view}=fixture()
  send('pointerdown',1,10,20)
  send('pointerdown',2,10,20)
  send('pointermove',2,15,20)
  assert.ok(Number.isFinite(log[2][1]) && log[2][1]>0)
  send('pointerdown',3,100,100)
  send('pointermove',1,40,50)
  send('pointercancel',1)
  send('pointermove',2,45,50)
  view.dispatchEvent(new Event('blur'))
  assert.equal(log.length,3)
})

test('wheel is cursor-centered, normalized and non-passive; cleanup restores default',()=>{
  const {send,log,cleanup}=fixture()
  const wheel=(deltaY,deltaMode=0)=>send('wheel',0,123,231,{deltaY,deltaMode})
  assert.ok(wheel(-16).defaultPrevented)
  assert.ok(wheel(1,1).defaultPrevented)
  assert.ok(wheel(1,2).defaultPrevented)
  assert.ok(log[0][1]>1 && log[2][1]<log[1][1] && log[1][1]<1)
  assert.ok(Math.abs(log[0][1]*log[1][1]-1)<1e-8)
  for (const [name,,...coordinates] of log) {
    assert.equal(name,'zoom')
    assert.deepEqual(coordinates,[123,231,123,231])
  }
  cleanup()
  assert.equal(wheel(-100).defaultPrevented,false)
})

test('failure to capture still tracks a drag ending outside the canvas',()=>{
  const {send,log,view}=fixture(false)
  send('pointerdown',1,40,20)
  send('pointermove',1,-15,100,{},view)
  send('pointerup',1,-15,100,{},view)
  assert.deepEqual(log,[['start',40,20],['move',-15,100],['finish',false]])
})

test('a long drag reads layout once unless the viewport moves',()=>{
  const {send,view,measurements}=fixture()
  send('pointerdown',1,0,0)
  for(let i=1;i<240;i++)send('pointermove',1,i,i)
  assert.equal(measurements(),1)
  view.dispatchEvent(new Event('resize'))
  send('pointermove',1,240,240)
  send('pointerup',1,241,241)
  assert.equal(measurements(),2)
  send('pointerdown',2,30,20)
  assert.equal(measurements(),3)
})
