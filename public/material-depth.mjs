// Interior dimensions are normalized to a tile centred on the pivot.
// A stone's outline is local to its own horizontal and vertical radii.
// The gallery, drag preview, bench and unlit export share these cuts.
import {drawJewel,hasBrilliants,settingShadow} from './brilliant.mjs'

const tiles = new Map()
function tray(sheet,keys) {
  keys.split(' ').forEach((key,i)=>tiles.set('o_'+key,[sheet,i]))
}
tray('cabinet','ruby sapphire emerald opal spinel trillion ice peridot moonstone garnet ring halo locket brooch chain ear')
tray('petiole','poppy pansy sunflower cherry lily thistle lotus mallow edelweiss cosmos ginkgo maple eucalyptus oak holly olive')
tray('geology','amethyst quartz fluorite malachite agate tourmaline pyrite celestite obsidian amber rivet filigree cross wing pine clover')
export const materialKey = kind=>tiles.get(kind)

const cut=(tone,rx,ry,shape,dx=0,dy=0)=>({tone,rx,ry,rotation:0,dx,dy,shape})
const mirrored=points=>[...points,...points.slice(1,-1).reverse().map(([x,y])=>[-x,y])]
export const jewelCuts = Object.freeze({
  pearl:{...cut("ice",.388,.388),dome:true},
  o_opal:{...cut("blush",.314,.42),dome:true},
  o_moonstone:{...cut("ice",.409,.42),dome:true},
  o_brooch:{...cut("ice",.073,.073,undefined,.006,.049),dome:true},
  o_chain:{...cut("jade",.066,.094,undefined,.003,.15),dome:true},
  o_cross:cut("ruby",.078,.086,undefined,-.005,-.018),
  diamond:cut('ice',.42,.42),
  o_ruby:cut('ruby',.421,.395,mirrored([[0,-.77],[.23,-.96],[.45,-1],[.73,-.92],[.93,-.68],[1,-.4],[.96,-.16],[.82,.14],[.5,.52],[0,1]])),
  o_sapphire:cut('tide',.298,.42,mirrored([[0,-1],[.44,-.6],[.77,-.19],[.96,.19],[1,.4],[.92,.68],[.68,.89],[.37,.98],[0,1]])),
  o_emerald:cut('jade',.338,.421,[[-.68,-1],[.68,-1],[1,-.76],[1,.76],[.68,1],[-.68,1],[-1,.76],[-1,-.76]]),
  o_spinel:cut('blush',.373,.421,mirrored([[0,-1],[.37,-.51],[1,-.49],[.71,0],[1,.49],[.37,.51],[0,1]])),
  o_trillion:cut('honey',.42,.358,mirrored([[0,-1],[.49,-.21],[.77,.39],[1,.94],[.52,.98],[0,1]])),
  o_ice:cut('ice',.218,.419,mirrored([[0,-1],[.53,-.67],[.85,-.39],[1,0],[.85,.39],[.53,.67],[0,1]])),
  o_peridot:cut('jade',.421,.408,mirrored([[0,-1],[.47,-.95],[.76,-.87],[.91,-.69],[.98,-.34],[1,0],[.98,.34],[.91,.69],[.76,.87],[.47,.95],[0,1]])),
  o_garnet:cut('ruby',.42,.42),
  o_ring:cut('tide',.148,.145,undefined,0,-.01),
  o_ear:cut('ruby',.038,.047,undefined,0,-.098)
})

// Return false for classic illustrations to preserve their existing renderer.
export function materialStamp(c,key,x,y,w,h,sheets) {
  if (key==='diamond') {
    if(hasBrilliants()){
      drawJewel(c,x+w*.5,y+h*.5,w*.42)
      return true
    }
    mount??=platinum()
    c.drawImage(mount[0],x,y,w,h)
    drawJewel(c,x+w*.5,y+h*.5,w*.42,0,'ice',.42)
    c.drawImage(mount[1],x,y,w,h)
    return true
  }
  if (key==='pearl') {
    pearl(c,x+w*.5,y+h*.5,w*.388)
    return true
  }
  const entry=materialKey(key)
  if (!entry) return false
  const [name,i]=entry
  const sheet=sheets?.get(name)
  if(!sheet)return false
  const step=sheet.width/4
  c.drawImage(sheet,i%4*step,Math.floor(i/4)*step,step,step,x,y,w,h)
  return true
}

function context(side,read=false) {
  const el=typeof document==='undefined'?new OffscreenCanvas(side,side):document.createElement('canvas')
  el.width=el.height=side
  return el.getContext('2d',{willReadFrequently:read})
}

// A paler polished edge catches the upper light, while the gallery below the
// stone reflects the warm wall. Six claws lap over the crown, each with its
// own lens-shaped contact patch. Prepare both depth planes only once.
let mount
function platinum() {
  const n=448
  const low=context(n),high=context(n)
  const base=low.createImageData(n,n),tips=high.createImageData(n,n)
  const sat=x=>Math.max(0,Math.min(1,x))
  const polish=(buf,k,nx,ny,nz,alpha,scale=1)=>{
    const x=nx*nz*2,y=ny*nz*2,z=nz*nz*2-1
    const stripe=Math.max(0,1-Math.abs(x-.25*y+.51)*6)
    const line=Math.max(0,1-Math.abs(y+.25*x+.53)*8.2)
    const window=sat((.31-Math.abs(x+.27*y+.31))*10)*sat((.86-Math.abs(y))*17)
    const horizon=sat(Math.abs(y+.04*x-.13)*5.9)
    const edge=sat((.068-Math.abs(z+.34))*23)
    const bounce=sat(.91*y-.06*x+.4)
    const intensity=scale*(33+13*z+89*bounce+72*horizon+123*window+142*line+142*stripe+140*edge)
    buf[k]=intensity*(1+.097*bounce)
    buf[k+1]=intensity*.986
    buf[k+2]=intensity*(1.045-.23*bounce)
    buf[k+3]=255*sat(alpha)
  }
  for(let j=0,o=0;j<n;j++)for(let i=0;i<n;i++,o+=4) {
    const x=(i+.5)/n-.5,y=(j+.5)/n-.5,r=Math.hypot(x,y)
    if(r<.333||r>.481)continue
    const a=Math.atan2(y,x)
    // Interrupted lower rim behind the polished bezel.
    if(r<=.448){
      const nx=x/r,ny=y/r
      const u=(r-.426)/.022,v=Math.sqrt(Math.max(0,1-u*u))
      const shade=.51+.44*sat((.447-r)*173)-.30*sat((.42-r)*96)
      polish(base.data,o,nx*u,ny*u,v,(.448-r)*n,shade)
    }
    const t=Math.PI/3
    const phi=Math.round((a-.15)/t)*t+.15,co=Math.cos(phi),si=Math.sin(phi)
    const u0=(x*co+y*si-.405)/.061,v0=(y*co-x*si)/.034
    const p=u0*.86-.14,b=v0*.75-.21
    const shadow=sat((1.2-p*p-b*b)*2.4)
    if(shadow)tips.data[o+3]=188*shadow
    const q=u0*u0+v0*v0
    if(q>=1)continue
    const nx=.62*u0,ny=v0,nz=Math.sqrt(1-q)
    const len=Math.hypot(nx,ny,nz)
    polish(tips.data,o,(nx*co-ny*si)/len,(ny*co+nx*si)/len,nz/len,(1-q)*8,
      .39+.61*sat((1-q)*5))
  }
  low.putImageData(base,0,0);high.putImageData(tips,0,0)
  return [low.canvas,high.canvas]
}

let bead
function nacreBead() {
  // A soft reflected room, a warmer bounce from the mount and a small
  // rectangular catchlight are sampled on the sphere, in normal space.
  // The gentle pink/green fringe follows the angle of the shell.
  const n=320,ctx=context(n),pic=ctx.createImageData(n,n),dst=pic.data
  const sat=x=>Math.min(1,Math.max(0,x))
  let seed=13
  for(let row=0,o=0;row<n;row++)for(let col=0;col<n;col++,o+=4){
    const u=(col+.5)*2/n-1,v=(row+.5)*2/n-1
    const d=1-u*u-v*v
    if(d<0)continue
    const z=Math.sqrt(d),rx=2*z*u,ry=2*z*v
    const wave=Math.sin(v*19+u*3)*Math.sin(u*11+v*6)
    const sky=sat(.62-.57*v-.24*u+.16*z)
    const sheen=.55*sat((.35-ry-.23*rx)*1.2)+.2*sat(.3-rx)
    const floor=sat((.35-z)*3)
    const secondary=40*Math.exp(-14*((rx-.73)**2+(ry+.11)**2))*z
    const a=rx+.56+.2*(ry+.61),b=ry+.61-.2*(rx+.56)
    const wash=42*Math.exp(-6*(a*a+1.6*b*b))*z
    const softbox=103*sat(1.4-((a/.19)**4+(b/.095)**4)*.8)*z
    const edge=52*Math.exp(-70*(z-.13)**2)
    const orient=4.4*Math.sin(10*z+3*u+2*v+wave*.27)
    seed=(1664525*seed+1013904223)>>>0
    const grain=4*(seed/4294967296-.5)+wave*1.3
    const base=110+74*sky+44*sheen+12*z+secondary+wash+softbox+edge+grain
    dst[o]=base+10+8*floor+orient
    dst[o+1]=base+1-orient*.32
    dst[o+2]=base+2-9*floor+orient*.9-11*sky+secondary*.31
    dst[o+3]=255*sat(d*n*.27)
  }
  ctx.putImageData(pic,0,0)
  return ctx.canvas
}
function pearl(c,x,y,r) {
  bead??=nacreBead()
  c.drawImage(bead,x-r,y-r,2*r,2*r)
}

// Cache the actual alpha outline, not a disc or a bounding-box drop shadow.
// These three small mip levels represent occlusion under the piece, a cast
// shadow at its mounting height and a broader falloff from diffuse light.
// A separable blur in alpha space keeps small holes in links and the fine
// edge of an actual stem. A three-pass tent approximates a soft light source
// without CanvasFilter, which isn't available on some touch browsers.
export function feather(ctx,width) {
  const n=ctx.canvas.width
  if(typeof ctx.getImageData!=='function')return
  const data=ctx.getImageData(0,0,n,n)
  if(!data)return
  const src=data.data
  const a=new Float32Array(n*n),b=new Float32Array(n*n)
  for(let i=0;i<a.length;i++)a[i]=src[i*4+3]
  const norm=1/(2*width+1)
  for(let pass=0;pass<3;pass++){
    for(let y=0;y<n;y++){
      let sum=0
      for(let x=-width;x<n;x++){
        if(x+width<n)sum+=a[y*n+x+width]
        if(x>width)sum-=a[y*n+x-width-1]
        if(x>=0)b[y*n+x]=sum*norm
      }
    }
    for(let x=0;x<n;x++){
      let sum=0
      for(let y=-width;y<n;y++){
        if(y+width<n)sum+=b[(y+width)*n+x]
        if(y>width)sum-=b[(y-width-1)*n+x]
        if(y>=0)a[y*n+x]=sum*norm
      }
    }
  }
  for(let i=0,j=0;i<a.length;i++,j+=4){
    src[j]=17;src[j+1]=12;src[j+2]=10;src[j+3]=a[i]
  }
  ctx.putImageData(data,0,0)
}

const relief=new Map()
function contour(key,stamp) {
  if(relief.has(key))return relief.get(key)
  const close=context(144),mid=context(88,true),far=context(52,true)
  stamp(close,key,0,0,144)
  close.globalCompositeOperation='source-in'
  close.fillStyle='#130e0b';close.fillRect(0,0,144,144)
  mid.drawImage(close.canvas,0,0,88,88)
  far.drawImage(mid.canvas,0,0,52,52)
  feather(mid,1);feather(far,2)
  const result=[close.canvas,mid.canvas,far.canvas]
  if(relief.size>=48)relief.delete(relief.keys().next().value)
  relief.set(key,result)
  return result
}

function height(key) {
  if (key==='pearl')return .094
  if (Object.hasOwn(jewelCuts,key)||/^p_(relic|tide)_/.test(key))return .058
  if (/^(?:tape|letter|o_(?:post|letter|tag|map|memo|ticket))/.test(key))return .011
  const tray=materialKey(key)?.[0]
  if (tray==='geology'||tray==='cabinet')return .052
  return .031
}

function place(c,kind,x,y,size,radians,stamp,under=false) {
  const left=-size*.5
  c.save()
  c.translate(x,y)
  // The pearl is rotationally symmetric; turning the setting doesn't
  // swivel its reflected window. The gemstone layout remains rotatable.
  const rot=kind==='pearl'?0:radians
  const stud=kind==='diamond'&&hasBrilliants()
  if(stud&&c.globalCompositeOperation!=='destination-out')settingShadow(c,0,0,.42*size)
  c.rotate(rot)
  if(!stud&&c.globalCompositeOperation!=='destination-out'){
    const [core,soft,veil]=contour(kind,stamp)
    const alpha=c.globalAlpha
    const co=Math.cos(rot),si=Math.sin(rot)
    const dx=.46*co+si,dy=co-.46*si
    const lift=size*height(kind)*(under?.7:1)
    c.globalAlpha=alpha*.30
    c.drawImage(veil,left+.86*dx*lift,left+.86*dy*lift,size,size)
    c.globalAlpha=alpha*(kind==='pearl'?.32:.31)
    c.drawImage(soft,left+dx*lift,left+dy*lift,size,size)
    c.globalAlpha=alpha*.38
    c.drawImage(core,left+dx*lift*.27,left+dy*lift*.27,size,size)
    c.globalAlpha=alpha
  }
  stamp(c,kind,left,left,size)
  c.restore()
}

export function setOrnament(c,a,stamp) {
  place(c,a.kind,1200*a.x,1200*a.y,1200*a.size,a.angle*Math.PI/180,stamp,a.under)
}

export function setChip(c,kind,x,y,r,angle,stamp) {
  place(c,kind,x,y,2*r,angle,stamp)
}
