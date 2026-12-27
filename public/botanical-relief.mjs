// Both the loose ornaments and the little inlaid petals use this light.
// The cutout faces remain opaque. Contact, projected shade and the light
// across the front are kept separate so turning a leaf doesn't turn the sun.
import {feather,materialKey} from './material-depth.mjs'

export const botanicalTile=key=>key.startsWith('p_fleures_')||key.startsWith('p_florets_')||
 key.startsWith('p_foliage_')||materialKey(key)?.[0]==='petiole'

// Mean height above the mount, in thousandths of the diameter. Roses
// and thistles keep more of their bowl shape than pear blossoms.
const relief={
 florets:[48,36,72,59,32,77,76,31,43,28,43,56,31,64,48,60],
 petiole:[57,39,60,31,65,81,67,55,49,39,25,31,48,50,62,53]
}
function height(key){
 if(key.startsWith('p_fleures_'))return key.endsWith('_7')?.035:.057
 if(key.startsWith('p_foliage_'))return .038
 const old=materialKey(key)
 const units=old?relief.petiole[old[1]]:relief.florets[Number(key.slice(10))-1]
 return (units||43)*.001
}

export function plantPress(surface,stamp){
 const stock=new Map()
 const margin=1.25
 function shadow(source,leaf,res,blur,raised,tilt){
   const out=surface(res),ctx=out.getContext('2d',{willReadFrequently:true})
   const side=res/margin,pad=(res-side)/2
   ctx.drawImage(source,pad,pad,side,side)
   // Stems and flower centres touch the paper. The curled ends of the
   // petals and the upper part of the blade stand further off the ground.
   const mask=leaf?ctx.createLinearGradient(0,pad+side,0,pad):
     ctx.createRadialGradient(res/2,res/2,0,res/2,res/2,side/2)
   mask.addColorStop(0,raised?'#0002':'#000f')
   mask.addColorStop(.68,raised?'#000b':'#000c')
   mask.addColorStop(1,raised?'#000f':'#0006')
   ctx.globalCompositeOperation='source-in'
   ctx.fillStyle=mask;ctx.fillRect(0,0,res,res)
   // A tipped flower rests on one rim. Alternate lifted and attached
   // lobes, so each perimeter casts a varying shadow instead of a halo.
   const dx=.5*side*Math.cos(tilt),dy=.5*side*Math.sin(tilt)
   const fold=ctx.createLinearGradient(res/2-dx,res/2-dy,res/2+dx,res/2+dy)
   fold.addColorStop(0,raised?'#000f':'#000a')
   fold.addColorStop(.38,raised?'#0009':'#000f')
   fold.addColorStop(.62,raised?'#000e':'#0009')
   fold.addColorStop(1,raised?'#0004':'#000f')
   ctx.globalCompositeOperation='destination-in'
   ctx.fillStyle=fold;ctx.fillRect(0,0,res,res)
   feather(ctx,blur)
   return out
 }
 function prepare(key){
   if(stock.has(key))return stock.get(key)
   const leaf=key.startsWith('p_foliage_')||materialKey(key)?.[1]>=10
   const art=surface(192),ctx=art.getContext('2d')
   ctx.imageSmoothingQuality='high'
   stamp(ctx,key,0,0,192)
   const tilt=leaf?.09:(materialKey(key)?.[1]??Number(key.slice(10)))*2.4
   const data={leaf,art,lift:height(key),mips:new Map(),
     contact:shadow(art,leaf,112,1,false,tilt),
     cast:shadow(art,leaf,96,2,true,tilt),
     haze:shadow(art,leaf,64,3,true,tilt)}
   stock.set(key,data)
   return data
 }

 // Keep the colour images separate from the wash of light. Recolouring
 // a full-size image for each variation allocates dozens of large canvases
 // on a densely planted wing. A small alpha mask suffices for a soft lamp.
 const washes=new Map()
 function wash(key,plant,light,dx,dy){
   const angle=Math.round(Math.atan2(dy,dx)*8)
   const band=Math.round(4*light)
   const id=key+'/'+band+'/'+angle
   if(washes.has(id))return washes.get(id)
   const n=72,out=surface(n),ctx=out.getContext('2d')
   const x=.46*Math.cos(angle/8),y=.46*Math.sin(angle/8)
   const shade=ctx.createLinearGradient(n*(.5-x),n*(.5-y),n*(.5+x),n*(.5+y))
   // A thin, warm rim and a cooler, shaded fold. A low leaf in the
   // arrangement sees less light, rather than becoming more transparent.
   const offset=(band-2)*.068-(key.startsWith('p_fleures_')?.083:0)
   function point(at,power){
     const v=power+offset
     const color=v>0?'255,238,207':'21,12,16'
     shade.addColorStop(at,'rgba('+color+','+Math.abs(v)+')')
   }
   point(0,.105);point(.46,0);point(.6,-.012);point(1,key.startsWith('p_fleures_')?-.33:plant.leaf?-.26:-.22)
   ctx.drawImage(plant.art,0,0,n,n)
   ctx.globalCompositeOperation='source-in'
   ctx.fillStyle=shade;ctx.fillRect(0,0,n,n)
   if(washes.size>=224)washes.delete(washes.keys().next().value)
   washes.set(id,out)
   return out
 }

 // The smallest pieces only need three exposures. Downsample in stages
 // so the very fine stamens, thistle spines and serrations stay visible.
 function floret(plant,n,light){
   const band=Math.round(light*2),id=n*3+band
   if(!plant.mips.has(id)){
     const out=surface(n),ctx=out.getContext('2d')
     const src=n===96?plant.art:floret(plant,n*2,light)
     ctx.drawImage(src,0,0,n,n)
     if(n===96&&band!==1){
       ctx.globalCompositeOperation='source-atop'
       ctx.fillStyle=band?'#ffe4ba1b':'#160e1828'
       ctx.fillRect(0,0,n,n)
     }
     plant.mips.set(id,out)
   }
   return plant.mips.get(id)
 }

 return function pressOne(c,key,x,y,r,rotation,light=.5,scale=1,under=false){
   const plant=prepare(key),size=r*2
   // A little foreshortening and a different curl per mounted piece.
   // The seed is retained in the recipe when an arrangement is ungrouped.
   const w=size*(1+(light-.5)*(plant.leaf?.16:.1)),h=size
   const co=Math.cos(rotation),si=Math.sin(rotation)
   const dx=.46*co+si,dy=co-.46*si
   const alpha=c.globalAlpha
   c.save();c.translate(x,y);c.rotate(rotation)
   if(c.globalCompositeOperation!=='destination-out'){
     const a=w*margin,b=h*margin
     const lift=size*plant.lift*(.71+.58*light)*(under?.72:1)
     c.globalAlpha=alpha*.25
     c.drawImage(plant.haze,dx*lift*1.26-a/2,dy*lift*1.26-b/2,a,b)
     c.globalAlpha=alpha*.45
     c.drawImage(plant.cast,dx*lift-a/2,dy*lift-b/2,a,b)
     c.globalAlpha=alpha*.72
     c.drawImage(plant.contact,dx*lift*.29-a/2,dy*lift*.29-b/2,a,b)
     c.globalAlpha=alpha
   }
   const px=size*scale
   if(px<=86){
     c.drawImage(floret(plant,px<20?24:px<40?48:96,light),-w/2,-h/2,w,h)
   }else{
     if(px<=174)c.drawImage(plant.art,-w/2,-h/2,w,h)
     else stamp(c,key,-w/2,-h/2,w,h)
     if(c.globalCompositeOperation!=='destination-out'){
       c.drawImage(wash(key,plant,light,dx,dy),-w/2,-h/2,w,h)
     }
   }
   c.restore()
 }
}
