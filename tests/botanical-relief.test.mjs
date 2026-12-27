import test from 'node:test'
import assert from 'node:assert/strict'
import {plantPress,botanicalTile} from '../public/botanical-relief.mjs'

// Collect projected centres in paper coordinates. No native canvas package
// is needed to exercise the transforms, exposure or resolution choices.
function studio(){
 let angle=0
 const calls=[]
 const gradient=()=>({addColorStop(){}})
 const surface=width=>({
   width,
   getContext(){return {
     canvas:this,createLinearGradient:gradient,createRadialGradient:gradient,
     drawImage(){},fillRect(){}
   }}
 })
 const paper={
   globalAlpha:.7,save(){},restore(){},translate(){},rotate(a){angle=a},
   drawImage(image,x,y,w,h){
     const u=x+w/2,v=y+h/2,co=Math.cos(angle),si=Math.sin(angle)
     calls.push({image,x:u*co-v*si,y:u*si+v*co,alpha:this.globalAlpha})
   }
 }
 const press=plantPress(surface,(ctx,key,x,y,w,h=w)=>ctx.drawImage(key,x,y,w,h))
 return (key,turn=0,light=.5,scale=1,erase=false,under=false)=>{
   calls.length=0
   paper.globalCompositeOperation=erase?'destination-out':'source-over'
   press(paper,key,0,0,30,turn,light,scale,under)
   return calls.slice()
 }
}

test('the fixed lamp follows the paper through full turns of individual flowers and leaves',()=>{
 const draw=studio()
 for(const key of ['p_florets_6','p_foliage_9','o_lotus','o_olive']){
   assert.ok(botanicalTile(key))
   const base=draw(key)
   for(const turn of [-Math.PI,-.428,Math.PI/2,2*Math.PI]){
     const calls=draw(key,turn)
     for(let i=0;i<3;i++){
       assert.ok(calls[i].x>0&&calls[i].y>0)
       assert.ok(Math.abs(calls[i].x-base[i].x)<1e-9)
       assert.ok(Math.abs(calls[i].y-base[i].y)<1e-9)
     }
     assert.equal(calls[3].alpha,.7)
   }
 }
 assert.equal(botanicalTile('o_ruby'),false)
 assert.equal(botanicalTile('p_wood_1'),false)
})

test('full petals stand higher than thin ones and the same seed repeats its material',()=>{
 const draw=studio()
 const rose='p_florets_6'
 assert.ok(draw(rose)[1].y>draw('p_florets_2')[1].y)
 assert.ok(draw(rose)[1].y>draw(rose,0,.5,1,false,true)[1].y)
 const low=draw(rose,0,0)
 const high=draw(rose,0,1)
 assert.ok(low[1].y<high[1].y)
 assert.notEqual(low[3].image,high[3].image)
 assert.equal(low[3].alpha,high[3].alpha)
 assert.deepEqual(low,draw(rose,0,0))
})

test('zoom switches to the original plate and removing a silhouette never erases its shade',()=>{
 const draw=studio(),key='p_foliage_1'
 for(const zoom of [.25,.5,1,2,4]){
   const mask=draw(key,0,.5,zoom,true)
   assert.equal(mask.length,1)
   assert.equal(mask[0].image,draw(key,0,.5,zoom)[3].image)
 }
 assert.equal(draw(key,0,.5,4,true)[0].image,key)
})
