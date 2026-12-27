import {speciesInfo} from './model.mjs'

// Each lobe is a screen-blended contribution, not a tint applied to the
// whole butterfly. The two halves of a spread specimen tilt in opposition.
const rose=[255,163,113, 211,106,244, .89]
const azure=[16,234,233, 117,73,255, .88]
const pearl=[70,201,250, 223,144,253, .77]
const mint=[126,255,155, 64,211,255, .72]
const cool=[55,233,219, 98,122,255, .70]
const green=[155,252,96, 42,197,251, .68]
const violet=[107,132,246, 230,100,199, .62]
const silk=[188,193,205, 225,171,121, .32]
const amber=[242,174,99, 219,131,97, .26]
const profiles={m_blush:rose,m_azure:azure,m_frost:pearl,m_mint:mint}
const clamp=n=>Math.max(0,Math.min(1,n))

// Compute once when the arrangement changes. Tilting a finished piece
// requires only the opacity of these two small, aligned textures.
export function nacre(cnv,p,second,wing,item,inlay){
 const size=cnv.width,c=cnv.getContext('2d',{willReadFrequently:true})
 const alt=second?.getContext('2d')
 c.clearRect(0,0,size,size)
 alt?.clearRect(0,0,size,size)
 const ratio=size/1200,span=955*p.scale,half=span*.5
 const x=600-half,y=553-half
 c.save()
 c.scale(ratio,ratio)
 c.drawImage(wing,x,y,span,span)
 c.globalCompositeOperation='destination-out'
 // Use the actual coverage of every inlay, including a gem overlapping
 // the intact wing. Gem fire uses the separate glints layer.
 if(inlay)c.drawImage(inlay,x,y,span,span)
 for(const a of p.items)if(!a.under)item(c,a)
 c.restore()

 const x0=Math.max(0,Math.floor(x*ratio)), x1=Math.min(size,Math.ceil((x+span)*ratio))
 const y0=Math.max(0,Math.floor(y*ratio)), y1=Math.min(size,Math.ceil((y+span)*ratio))
 const width=x1-x0,height=y1-y0
 const data=c.getImageData(x0,y0,width,height),left=data.data
 const other=alt?.createImageData(width,height),right=other?.data
 const profile=profiles[p.species]
 const iridescent=/闪蝶|蓝|紫|绿|虹彩|金属|珍珠|青|珠光/.test(speciesInfo[p.species]?.join(' ')||'')
 const unit=1/(half*ratio)
 let i=0,seed=0x81ad73ef
 for(let row=0;row<height;row++){
   const v=(row+y0+.5-553*ratio)*unit
   // The ridges of the hindwings fall back towards the body. The
   // forewings turn outwards towards their tips. Blend at the fold.
   const fold=clamp((v+.06)*6)
   const ridge=.50-.21*v-.15*v*v-.10*fold
   const lift=1-.50*(v+.17)*(v+.17)
   for(let col=0;col<width;col++,i+=4){
     const alpha=left[i+3]
     if(!alpha)continue
     const u=(col+x0+.5-size*.5)*unit,radial=Math.abs(u)
     const r=left[i],g=left[i+1],b=left[i+2],hi=Math.max(r,g,b)
     // Preserve near-black borders, veins, pin, thorax and antennae.
     if(radial<.043||hi<43||(profile===azure&&b<r)){left[i+3]=0;continue}
     const pigment=profile||(!iridescent?amber:
       b-r>24&&b>=g?cool:g-r>17&&g>b?green:b-g>22?violet:hi-Math.min(r,g,b)<29?silk:amber)
     const value=clamp((hi-42)/171)
     const coverage=clamp((radial-.043)*14)
     // Read only neighbours still ahead of the scan. Retain native
     // scale contrast instead of replacing it with a smooth gradient.
     const ahead=col+1<width?i+4:i,below=row+1<height?i+width*4:i
     const local=(left[ahead]+left[ahead+1]+left[ahead+2]+left[below]+left[below+1]+left[below+2])*.5
     const texture=.61+.39*clamp(.63+(r+g+b-local)/100)
     seed=(Math.imul(1664525,seed)+1013904223)>>>0
     const grain=.75+seed*(.50/4294967296)
     const power=alpha*coverage*value*texture*grain*pigment[6]
     // Independent lobes account for different local incidence angles,
     // including a weaker return from the opposite wing. The offline
     // single-mask gift moves its own aperture across the two wings.
     const west=(radial-ridge-.065*v)*3.15,east=(radial-ridge+.09*v-.045)*3.35
     const a=.13+.87*lift/(1+west*west)
     const z=.13+.87*lift/(1+east*east)
     const near=u<0
     const j=(right||near) ? 0 : 3
     left[i]=pigment[j];left[i+1]=pigment[j+1];left[i+2]=pigment[j+2]
     left[i+3]=power*(near ? a : right ? .19*z : z)
     if(right){
       right[i]=pigment[3];right[i+1]=pigment[4];right[i+2]=pigment[5]
       right[i+3]=power*(near ? .17*a : z)
     }
   }
 }
 c.putImageData(data,x0,y0)
 if(alt)alt.putImageData(other,x0,y0)
}
