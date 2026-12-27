import {test} from 'node:test'
import assert from 'node:assert/strict'
import {runInNewContext} from 'node:vm'
import {readFileSync} from 'node:fs'
import {facetLamp} from '../public/facets.mjs'
import {brilliantCut,drawBrilliant,drawJewel,hasBrilliants,setBrilliants} from '../public/brilliant.mjs'
import {singleStone} from '../public/pave.mjs'

// Keep the default test command independent of any optional canvas engine.
class Board{
  constructor(width=900,height=width){
    this.width=width;this.height=height
    this.calls=[]
    const put=(key,...args)=>this.calls.push([key,...args])
    const methods=['save','restore','clearRect','beginPath','rect','clip','moveTo',
      'lineTo','closePath','fillRect','translate','rotate']
    const ctx={canvas:this,
      ...Object.fromEntries(methods.map(k=>[k,(...args)=>put(k,...args)])),
      fill:()=>put('fill',ctx.fillStyle),
      createRadialGradient:()=>({addColorStop(){}}),
      drawImage:(tile,...args)=>{this.tile=tile;put('blit',tile.width,...args)},
      createImageData:(w,h)=>({data:new Uint8ClampedArray(4*w*h)}),
      getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(4*w*h).fill(158)}),
      putImageData:image=>{this.data=image.data}
    }
    this.ctx=ctx
  }
  getContext(){return this.ctx}
}

test('the transparent master registers four different cuts, preserves metal and supplies small mips',t=>{
  const bytes=readFileSync(new URL('../public/art/sets/solitaires.webp',import.meta.url))
  assert.equal(bytes.toString('ascii',8,16),'WEBPVP8X')
  assert.ok(bytes[20]&16)
  const image={width:bytes.readUIntLE(24,3)+1,height:bytes.readUIntLE(27,3)+1}
  setBrilliants({width:1254,height:10})
  assert.equal(hasBrilliants(),false)
  setBrilliants(image)
  t.after(()=>setBrilliants())
  assert.ok(hasBrilliants())
  const board=new Board(),origins=new Set()
  for(let i=0;i<4;i++){
    const fire=.24+i*.01
    assert.equal(brilliantCut(fire),i)
    drawBrilliant(board.ctx,300,270,120,.14,'tide',.5,1,fire)
    const {width:n,data,calls}=board.tile
    const [,w,x,y,a,b]=calls[0]
    assert.equal(w,image.width)
    assert.ok(n>200&&x>=0&&y>=0&&x+a<=w&&y+b<=image.height)
    origins.add(x+','+y)
    const center=4*(n*(n/2)+n/2),metal=4*(n*13+n/2)
    assert.ok(data[center+2]-data[center]>59,'pavilion must pick up the sapphire blue')
    assert.ok(Math.abs(data[metal+2]-data[metal])<40,'top claw stays platinum')
    assert.equal(data[center+3],158,'source alpha is preserved')
  }
  assert.equal(origins.size,4)
  const g={x:300,y:240,r:5,rotation:0,variation:.3,fire:.25,tone:'ice'}
  singleStone(board.ctx,g,1)
  const tile=board.tile
  assert.ok(tile.width<=18)
  const shadow=()=>board.calls.filter(([op])=>op==='blit').at(-2)
  const seat=shadow()
  assert.equal(seat[0],'blit')
  assert.ok(seat[1]<=48,'tiny setting should use a small shadow mip')
  singleStone(board.ctx,{...g,rotation:.92},1)
  assert.equal(board.tile,tile)
  assert.deepEqual(shadow(),seat,'changing the angle does not rotate the cast shadow')
})

test('moving returns follow the measured culet of each round cut at both zoom levels',()=>{
  const centers=[[-2,-3,176],[0,3,178],[0,8,179],[0,9,180]]
  for(const size of [900,1440])for(const fire of [.4,.41,.42,.43]){
    const board=new Board(size),scale=size/1200,r=81*scale
    const relight=facetLamp(board,[{x:600,y:600,r:81,fire,tone:'ice'}])
    const [u,v,unit]=centers[brilliantCut(fire)]
    const tx=Math.round(.31*400)/400,ty=-Math.round(.29*400)/400
    relight(.31,.29)
    const x=size/2+r*(u/unit+.086*tx),y=size/2+r*(v/unit+.086*ty)
    assert.ok(board.calls.some(([op,a,b])=>op==='moveTo'&&Math.hypot(a-x,b-y)<.001))
  }
})

test('macro cut contains spectral fire, dark internal returns and a transparent perimeter',()=>{
  const board=new Board()
  drawJewel(board.ctx,220,180,125,.26,'ice',.46,1)
  const {data,width}=board.tile
  assert.ok(width>=192)
  let white=0,shade=0,warm=0,cool=0
  for(let y=0;y<width;y++)for(let x=0;x<width;x++){
    const k=(y*width+x)*4,d=Math.hypot(x+.5-width/2,y+.5-width/2)*2/width
    if(d>1)assert.equal(data[k+3],0)
    if(d>.9)continue
    if(data[k]>231&&data[k+2]>231)white++
    if(data[k]<89&&data[k+2]<107)shade++
    if(data[k]-data[k+2]>21)warm++
    if(data[k+2]-data[k]>28)cool++
  }
  for(const quantity of [white,shade,warm,cool])assert.ok(quantity>250,String(quantity))
})

test('a stringified portable light has the same response as the live turntable',()=>{
  const cuts=[
    {x:330,y:530,r:44,tone:'ice',variation:.25,rotation:1.19,fire:.77},
    {x:690,y:430,r:72,ry:102,rotation:.2,shape:[[-.52,-1],[.52,-1],[1,-.67],[1,.67],[.52,1],[-.52,1],[-1,.67],[-1,-.67]],tone:'jade'},
    {x:806,y:729,r:89,dome:true}
  ]
  const live=new Board(),gift=new Board()
  const update=facetLamp(live,cuts)
  const offline=runInNewContext('('+facetLamp.toString()+')')(gift,cuts)
  let previous
  for(const [x,y] of [[0,0],[.33,0],[0,.33],[.33,-.56],[-.33,-.56],[0,0]]){
    update(x,y);offline(x,y)
    assert.deepEqual(live.calls,gift.calls)
    if(x||y){
      assert.ok(live.calls.some(([cmd])=>cmd==='fill'))
      assert.ok(live.calls.some(([cmd])=>cmd==='blit'))
      assert.notDeepEqual(live.calls,previous)
    }else assert.deepEqual(live.calls.map(([cmd])=>cmd),['clearRect'])
    previous=live.calls.slice()
    live.calls.length=gift.calls.length=0
    update(x,y);offline(x,y)
    assert.equal(live.calls.length+gift.calls.length,0)
  }
})

test('dense stacks limit path length and restrict updates to their visible area',()=>{
  const board=new Board()
  const stones=Array.from({length:2600},(_,i)=>({
    x:220+i%100*3,y:240+Math.floor(i/100)*3,r:38,rotation:i*.162,fire:i%17/17
  }))
  const shine=facetLamp(board,stones)
  shine(-.24,.28)
  const [clear,x0,y0,w,h]=board.calls[0]
  assert.equal(clear,'clearRect')
  assert.ok(x0>=79&&y0>=79&&w<300&&h<190)
  let triangles=0,total=0
  for(const [cmd,x,y] of board.calls){
    if(cmd==='fill'){assert.ok(triangles<=32);triangles=0}
    if(cmd==='moveTo'||cmd==='lineTo'){
      assert.ok(Number.isFinite(x+y))
      assert.ok(x>=x0&&x<=x0+w&&y>=y0&&y<=y0+h)
      if(cmd==='moveTo'){triangles++;total++}
    }
  }
  assert.ok(total>100&&total<5300)
})
