import assert from 'node:assert/strict'
import test from 'node:test'
import {deskPreview} from '../public/desk-preview.mjs'
import {normalize} from '../public/model.mjs'
import {initAtlas} from '../public/paint.mjs'

test('moving stickers above or below the wing and scaling it only transform previously drawn layers',t=>{
 const original=globalThis.document
 t.after(()=>{if(!original)delete globalThis.document;else globalThis.document=original})
 let draws=0
 function createElement(){
   const el={
     style:{},children:[],append(...nodes){this.children.push(...nodes)},
     remove(){this.detached=true},
   }
   const gradient=()=>({addColorStop(){}})
   const context=new Proxy({
     canvas:el,measureText:()=>({width:100}),createImageData:()=>({data:new Uint8ClampedArray(1200*1200*4)}),
     createLinearGradient:gradient,createRadialGradient:gradient,
     drawImage(image){draws++;(el.images??=[]).push(image)}
   },{get(obj,key){return obj[key]??(()=>{})}})
   el.getContext=()=>context
   return el
 }
 globalThis.document={createElement}
 initAtlas({width:2880},{width:1920})
 const piece=normalize({species:'raven',frame:'smoke',items:[{kind:'fern',under:true},{kind:'pearl'}]})
 for(const index of [0,1,-1]){
   let stack
   const source={style:{},after(el){stack=el}}
   const live=deskPreview(piece,index)
   live.draw(source)
   const initial=draws
   const [below,clip,above]=stack.children
   const actor=clip.children[0]
   const wing=node=>node.images?.some(canvas=>canvas.width===960)
   assert.equal(source.style.visibility,'hidden')
   assert.equal(!!wing(below),index===1)
   assert.equal(!!wing(above),index===0)
   assert.equal(!!wing(actor),index===-1)
   const pose=actor.style.transform
   for(let n=1;n<=120;n++){
     if(index<0)piece.scale=.7+n/400
     else Object.assign(piece.items[index],{angle:n,size:n/400,x:.1+n/200})
     live.draw(source)
   }
   assert.equal(draws,initial)
   assert.notEqual(actor.style.transform,pose)
   live.dispose()
   assert.equal(source.style.visibility,'')
   assert.equal(stack.detached,true)
   assert.equal(actor.width,1)
 }
})
