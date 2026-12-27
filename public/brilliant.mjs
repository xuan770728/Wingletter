// The table and 32 crown / 24 pavilion faces form a convex solid. Follow
// light backwards from the camera through the crown, including total
// internal reflection. A clear stone has no painted-on star or white fill.
const colors = {
  ice:   [.94,.985,1.045], blush:[1.06,.695,.625], tide:[.23,.55,1.05],
  dusk:  [.13,.15,.19], jade:[.07,.73,.52], violet:[.59,.36,.92],
  honey: [1.08,.82,.29], amber:[1.12,.46,.04], ruby:[1.05,.18,.235]
}
const cuts=new Map(), atlas=new Map()
const limit=t=>Math.max(0,Math.min(1,t))
const tau=2*Math.PI
function surface(c,n){
  if(typeof document!=='undefined'&&document.createElement){
    const tile=document.createElement('canvas')
    tile.width=tile.height=n
    return tile
  }
  if(typeof OffscreenCanvas!=='undefined')return new OffscreenCanvas(n,n)
  return new c.canvas.constructor(n,n)
}

const planes=[[0,0,1,.308]]
function facet(a,slope,edge){
  const t=slope*Math.PI/180,k=Math.abs(Math.sin(t))
  planes.push([Math.cos(a)*k,Math.sin(a)*k,Math.sign(slope)*Math.cos(t),edge*k])
}
for(const top of [true,false]){
  for(let i=0;i<8;i++){
    const a=i*tau/8
    facet(a,top?35:-40.8,1)
    if(top)facet(a+tau/16,21.5,1.299)
    for(const j of [-1,1])facet(a+j*tau/32,top?40.7:-42.1,.981)
  }
}

// Refractive index is wavelength dependent. The three spectral bands
// exit at slightly different angles and sometimes through different faces.
function path(x,y,z,n,ior,out,k){
  const a=n[2]/ior-Math.sqrt(1-(1-n[2]*n[2])/(ior*ior))
  let dx=a*n[0],dy=a*n[1],dz=a*n[2]-1/ior,length=0
  for(let bounce=0;bounce<9;bounce++){
    let hit,time=Infinity,cosine
    for(let i=0;i<planes.length;i++){
      const p=planes[i],d=p[0]*dx+p[1]*dy+p[2]*dz
      if(d<=0)continue
      const t=(p[3]-p[0]*x-p[1]*y-p[2]*z)/d
      if(t<time){hit=p;time=t;cosine=d}
    }
    if(!hit)return
    length+=time
    x+=dx*time;y+=dy*time;z+=dz*time
    const q=1-ior*ior*(1-cosine*cosine)
    if(q>0){
      const f=Math.sqrt(q)-ior*cosine
      out[k]=dx*ior+hit[0]*f
      out[k+1]=dy*ior+hit[1]*f
      out[k+2]=dz*ior+hit[2]*f
      out[k+3]=length
      return
    }
    dx-=2*cosine*hit[0];dy-=2*cosine*hit[1];dz-=2*cosine*hit[2]
  }
}

// Trace one octant once per cut resolution and reuse the mirrored ray
// paths for all orientations and mineral colours. Only radiance changes.
function geometry(size){
  const half=size/2,out=new Float32Array(half*half*15)
  for(let i=0;i<half;i++)for(let j=0;j<=i;j++){
    const k=(i*half+j)*15,x=(i+.5)/(half*.971),y=(j+.5)/(half*.971)
    if(x*x+y*y>1)continue
    let z=Infinity,n=planes[0]
    for(let m=0;m<33;m++){
      const p=planes[m],h=(p[3]-p[0]*x-p[1]*y)/p[2]
      if(h<z){z=h;n=p}
    }
    path(x,y,z,n,2.407,out,k)
    path(x,y,z,n,2.418,out,k+4)
    path(x,y,z,n,2.445,out,k+8)
    out[k+12]=2*n[0]*n[2]
    out[k+13]=2*n[1]*n[2]
    out[k+14]=2*n[2]*n[2]-1
  }
  return out
}

// A dark camera opening, two long windows, a warm ceiling reflector and
// a narrow rim source. Continuous borders retain gradation within a facet.
function light(g,k,xx,xy,yx,yy,x,y){
  const d=g[k+3]
  if(!d)return .002
  const u=g[k]*xx+g[k+1]*xy+x,v=g[k]*yx+g[k+1]*yy+y
  const a=Math.abs(u+.27*v),b=Math.abs(v-.2*u)
  if(g[k+2]<-.05)return .004+.025*limit(1.5-a-b)
  const lens=limit((u*u+v*v-.014)*90)
  const key=limit((.24-Math.abs(u+.32*v+.48))*19)*limit((.89-Math.abs(v))*11)
  const rim=limit((.091-Math.abs(.89*u-.41*v-.295))*35)
  const ceiling=limit((.22-Math.abs(v+.2*u+.72))*10)
  const returnStrip=limit((.065-Math.abs(u*.22+v+.108))*22)*limit((.72-Math.abs(u))*8)
  const mullion=1-.87*limit((.037-Math.abs(v-.22*u+.38))*45)
  const reflection=limit((.31-Math.abs(v-.38*u-.34))*9)*limit((u+.16)*6)
  const strip=limit(1-Math.abs(a-.87)*28)
  const room=.002+.065*limit(1.44-b-.92*a)
  return .0015+lens*(room+key*1.96*mullion+rim*1.74+ceiling*.47+reflection*.71*mullion+strip*.95+returnStrip*1.28)*limit(1.26-.135*d)
}
function film(value){
  return 288*Math.sqrt(Math.max(0,value)/(.69+value))
}
// The larger cuts also show pale secondary reflections. Light entering
// the table can split again at an internal facet and reappear in an
// adjacent facet. Sample the same cut at a shallower, displaced angle.
function polish(data,n,a,b){
  const reflected=data.slice(),h=n/2
  let state=84167
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const x=(i+.5-h)/h,y=(j+.5-h)/h,r=Math.hypot(x,y)
    if(r>1)continue
    const k=(j*n+i)*4
    state=(Math.imul(state,1664525)+1013904223)>>>0
    const grain=(state/4294967296-.5)
    const u=x*a-y*b,v=x*b+y*a
    const theta=Math.atan2(y,x)
    const edge=limit((r-.72)*4.3)
    const drift=.024+.018*edge+.009*grain
    const dx=.085*Math.sin(13*theta+3.2*r),dy=.071*Math.cos(8*theta-7*r)
    const delta=drift*Math.sin(23*theta+8*r)
    const ix=Math.floor(h*(1+x*.8-y*.32+dx+delta))
    const iy=Math.floor(h*(1+y*.8+x*.32+dy-delta))
    const ref=((iy*n+ix)*4)
    const direct=limit(1.0-Math.abs(.43*u+v+.18)*1.9)
    const pane=limit(1.0-Math.abs(u-.12*v+.59)*4.6)
    const ice=limit(1.08+r*.15-v*.59)
    const highlight=limit(1.5-Math.abs(u-.27*v-.87)*51)
    const glow=direct*.086+pane*.079+highlight*.65
    const texture=grain*(8+16*edge)
    const mix=.16+.19*edge+.14*limit((r-.85)*7)
    const girdle=limit((r-.964)*90)
    const caustic=(.5+.5*Math.sin(38*theta+134*r+7*dx))**2
    for(let channel=0;channel<3;channel++){
      const base=data[k+channel]
      const secondary=reflected[ref+channel]||115
      const q=base+(secondary-base)*mix
      const luster=(q+glow*(255-q))*(1+ice*(channel-1)*.061)
      const band=93+caustic*104+secondary*.31+11*(channel-1)
      data[k+channel]=luster+(band-luster)*girdle+texture
    }
  }
}
function stone(c,tone,variant,size){
  if(!cuts.has(size))cuts.set(size,geometry(size))
  const g=cuts.get(size),half=size/2
  const tile=surface(c,size),ctx=tile.getContext('2d')
  const image=ctx.createImageData(size,size),pixels=image.data
  const [red,green,blue]=colors[tone]
  const phase=variant*2.39996+.17,a=Math.cos(phase),b=Math.sin(phase)
  const exposure=.135+.19*variant
  const driftX=.085*Math.cos(variant*2.7),driftY=.078*Math.sin(variant*1.52)
  for(let i=0;i<size;i++)for(let j=0;j<size;j++){
    const x=(j+.5-half)/half,y=(i+.5-half)/half,r2=x*x+y*y
    if(r2>1)continue
    const r=Math.sqrt(r2),o=4*(i*size+j)
    pixels[o+3]=Math.min(255,(1-r)*half*305)
    if(r>.971){
      // A thin, interrupted fillet over the dark undercut of the seat.
      const stripe=Math.sin(5*Math.atan2(y,x)+phase+74*r)
      const metal=16+(212+22*stripe)*limit(1.34-Math.abs(r-.981)*104)*(.52+.48*stripe)
      pixels[o]=metal;pixels[o+1]=metal*.977;pixels[o+2]=metal*.952
      continue
    }
    const ax=Math.abs(j+.5-half)-.5,ay=Math.abs(i+.5-half)-.5,flip=ax<ay
    const k=(Math.max(ax,ay)*half+Math.min(ax,ay))*15
    const sx=x<0?-1:1,sy=y<0?-1:1
    const xx=flip?-sy*b:sx*a,xy=flip?sx*a:-sy*b
    const yx=flip?sy*a:sx*b,yy=flip?sx*b:sy*a
    const u=x*a-y*b,v=x*b+y*a
    const dx=.146*u+driftX,dy=.146*v+driftY
    const lr=light(g,k,xx,xy,yx,yy,dx,dy)
    const lg=light(g,k+4,xx,xy,yx,yy,dx,dy)
    const lb=light(g,k+8,xx,xy,yx,yy,dx,dy)
    const diffuse=lr*.23+lg*.49+lb*.28
    const sc=exposure*(1-.27*v-.12*u)*(.84+.19*limit((r-.48)*6))
    const m=g[k+12]*xx+g[k+13]*xy+dx,n=g[k+12]*yx+g[k+13]*yy+dy
    const box=limit(1.65-Math.abs(m+.24*n+.7)*12)*limit((.64-Math.abs(n))*18)
    const stripe=limit(1.7-Math.abs(n-.36*m+.34)*21)
    const window=limit((.3-Math.abs(n-.22*m+.18))*5)*limit((.24-m)*9)
    const coat=(.0009+.003*limit(1-v)+.73*box+1.39*stripe+.039*window)*(tone==='dusk'?.55:1)
    const saturation=tone==='ice' ? .76 : .29
    const neutral=diffuse*(1-saturation)
    const tint=sc*(1-.42*limit((r-.9)*13))
    pixels[o]=film(coat+red*red*tint*(neutral+saturation*lr))
    pixels[o+1]=film(coat+green*green*tint*(neutral+saturation*lg))
    pixels[o+2]=film(coat*1.01+blue*blue*tint*(neutral+saturation*lb))
  }
  if(size>=192&&tone==='ice')polish(pixels,size,a,b)
  ctx.putImageData(image,0,0)
  return [tile]
}
function sprite(c,x,y,r,rotation,tone,variation,scale,large){
  if(!(r>0))return
  if(!Object.hasOwn(colors,tone))tone='ice'
  if(scale===undefined){
    const m=c.getTransform()
    scale=Math.hypot(m.a,m.b)
  }
  const diameter=2*r*scale,variant=Math.min(7,Math.max(0,(variation*8)|0))
  const size=large&&diameter>172?384:large||diameter>84?192:96
  const id=tone+':'+variant+':'+size
  if(!atlas.has(id)){
    if(atlas.size>=90)atlas.delete(atlas.keys().next().value)
    atlas.set(id,stone(c,tone,variant,size))
  }
  const levels=atlas.get(id)
  let tile=levels[0]
  for(let i=1;tile.width>12&&diameter<tile.width*.61;i++){
    if(!levels[i]){
      const n=tile.width/2
      levels[i]=surface(c,n)
      levels[i].getContext('2d').drawImage(tile,0,0,n,n)
    }
    tile=levels[i]
  }
  c.save();c.translate(x,y);c.rotate(rotation);c.drawImage(tile,-r,-r,2*r,2*r);c.restore()
}

// Four different table returns in six-claw platinum. Offsets are measured
// from the centre of each *stone*, not from the bounding box of the claws.
// The radius in every recipe and in facetLamp is still the gem's girdle.
const portraits=[[323,290,246],[934,290,248],[320,934,250],[939,936,251]]
// Use the last two saved digits, cycling rather than grouping the cuts
// so the brightest reflections can appear on any of the four stones.
export const brilliantCut=fire=>fire===undefined?3:Math.round(limit(fire)*100)%4
let findings
const collection=new Map(),masters=new Map()
let pixelsInUse=0
export function setBrilliants(image){
  if(image===findings)return
  findings=image?.width===1254&&image.height===1254?image:undefined
  collection.clear()
  masters.clear()
  pixelsInUse=0
}
export const hasBrilliants=()=>!!findings

// Native and mobile canvas backends can sample just one bilinear tap for
// a drastic reduction. Narrow the footprint in steps below 144 px to
// integrate the fine internal returns before adjusting the exposure.
function master(c,source,n){
  const key=source+':'+n
  if(masters.has(key))return masters.get(key)
  const tile=surface(c,n),ctx=tile.getContext('2d',{willReadFrequently:true})
  if(n<144)ctx.drawImage(master(c,source,n*2),0,0,n,n)
  else{
    const [cx,cy]=portraits[source]
    ctx.imageSmoothingQuality='high'
    ctx.drawImage(findings,cx-288,cy-288,576,576,0,0,n,n)
  }
  masters.set(key,tile)
  return tile
}

// Take the colour of the environment into the pavilion, keeping the six
// platinum tips, surface reflections and prismatic fringes almost neutral.
// Re-grade each mip from the same master: a 7 px stone should still have
// clear dark and light facets instead of averaging to a uniform grey disc.
function develop(c,source,tone,stop,n){
  const tile=surface(c,n)
  const ctx=tile.getContext('2d',{willReadFrequently:true})
  ctx.imageSmoothingQuality='high'
  const [cx,cy,r]=portraits[source]
  if(n<144)ctx.drawImage(master(c,source,n),0,0)
  else ctx.drawImage(findings,cx-288,cy-288,576,576,0,0,n,n)
  const data=ctx.getImageData(0,0,n,n),p=data.data
  const [R,G,B]=colors[tone]
  const platinum=tone==='ice',gold=['blush','amber','ruby','honey'].includes(tone)
  const contrast=n<24?1.96:n<48?1.54:n<96?1.3:1.18
  const exposure=[.49,.72,.96,1.17,1.44][stop]
  const norm=576/(r*n)
  for(let y=0,k=0;y<n;y++)for(let x=0;x<n;x++,k+=4){
    if(!p[k+3])continue
    const u=(x+.5-.5*n)*norm,v=(y+.5-.5*n)*norm
    const d=u*u+v*v
    const a=Math.abs(u),b=Math.abs(v)
    const hook=Math.min(u*u+(b-1)**2,(a-.866)**2+(b-.5)**2)
    const metal=Math.max(limit((.029-hook)*104),limit((d-.95)*15))
    const l=(p[k]*.269+p[k+1]*.545+p[k+2]*.186)/255
    const shoulder=limit((l-.84)*6.7)
    const key=1+(.15-.07*source)*u-.18*v-.14*d
    const light=exposure*key
    // Preserve the tips of specular peaks even on the poorly lit side.
    const value=Math.max(.021,(.613+(l-.613)*contrast)*light)
    const flare=shoulder*shoulder
    const scale=255*(value+Math.max(0,1-value)*flare*.84)
    const reflection=platinum?.88:1-.94*flare
    const tint=reflection*(1-metal)
    const chroma=platinum?1.37:.77
    const rim=metal*(gold?.86:.28)
    p[k]=scale*(1+tint*(R-1)+.072*rim)+chroma*(p[k]-255*l)
    p[k+1]=scale*(1+tint*(G-1)-.108*rim)+chroma*(p[k+1]-255*l)
    p[k+2]=scale*(1+tint*(B-1)-.364*rim)+chroma*(p[k+2]-255*l)
  }
  ctx.putImageData(data,0,0)
  return tile
}

function jewel(c,x,y,r,rotation,tone,variation,scale,fire){
  if(!(r>0))return
  if(!Object.hasOwn(colors,tone))tone='ice'
  if(scale===undefined){
    const matrix=c.getTransform()
    scale=Math.hypot(matrix.a,matrix.b)
  }
  const source=brilliantCut(fire)
  // Broken bands of window light across the convex arrangement. Only
  // recipe values determine the stop, independent of DPI or zoom level.
  const band=Math.sin(.019*x+.012*y-.7)*.64+Math.sin(.008*x-.014*y)*.36
  const stop=fire===undefined?2:Math.round(limit(.08+.91*variation+.25*band)*4)
  const radius=r*288/portraits[source][2]
  const diameter=radius*2*scale
  let n=576
  // Leave room for the resampling done by the final arbitrary rotation.
  while(n>9&&diameter<n*(n<=144?.46:.605))n/=2
  const id=[source,tone,stop,n].join(':')
  let tile=collection.get(id)
  if(tile)collection.delete(id)
  else {
    // Upper bound both backing surfaces and the number of tiny canvases.
    while(collection.size>=148||pixelsInUse+n*n>4200000){
      const key=collection.keys().next().value
      pixelsInUse-=collection.get(key).width**2
      collection.delete(key)
    }
    tile=develop(c,source,tone,stop,n)
    pixelsInUse+=n*n
  }
  collection.set(id,tile)
  c.save();c.translate(x,y);c.rotate(rotation)
  c.drawImage(tile,-radius,-radius,radius*2,radius*2)
  c.restore()
}
export function drawBrilliant(c,x,y,r,rotation=0,tone='ice',variation=.5,scale,fire=.5){
  if(findings)jewel(c,x,y,r,rotation,tone,variation,scale,fire)
  else sprite(c,x,y,r,rotation,tone,variation,scale,false)
}
export function drawJewel(c,x,y,r,rotation=0,tone='ice',variation=.5,scale){
  if(findings)jewel(c,x,y,r,rotation,tone,variation,scale)
  else sprite(c,x,y,r,rotation,tone,variation,scale,true)
}

// The low edge of the basket, occlusion and light scattered through the
// pavilion stay in world space as the cut rotates. A single cached pass is
// shared by individual settings and the little seats in a pavé wing.
const shoes=new Map()
function shoe(c,tone){
  const gold=['honey','amber','blush','ruby'].includes(tone)
  const [R,G,B]=colors[tone]
  const n=192,tile=surface(c,n),ctx=tile.getContext('2d')
  const pic=ctx.createImageData(n,n),p=pic.data
  for(let j=0,k=0;j<n;j++)for(let i=0;i<n;i++,k+=4){
    const u=(i+.5)*3.6/n-1.8,v=(j+.5)*3.6/n-1.8
    const x=.894*u-.448*v,y=.448*u+.894*v
    const d=Math.sqrt(x*x+(y-.102)**2)
    const outer=Math.sqrt(x*x+(y-.287)**2)
    const base=limit((1.29-outer)*1.94)
    const close=limit((1.11-d)*9.8)
    const shade=.87*close+.54*base*(1-close)
    const arc=Math.atan2(y,x)
    const wire=limit((1.017-d)*61)*limit((d-.948)*44)
    const bounce=.4+.39*Math.sin(arc*17)+.19*Math.sin(arc*35-.55)+.12*Math.sin(arc*9)
    const glint=limit(1-34*Math.abs(d-.99))*limit(bounce)
    const plate=(24+51*bounce+173*glint)*wire
    // Light exits in two broken fans on the far side of the setting.
    const d2=(outer-.911+.052*Math.sin(arc*11.6))*8
    const hit=Math.exp(-d2*d2)*limit(y-.11)
    const ray=hit*(.11+.89*limit(Math.sin(16*arc+Math.sin(10*arc))+.28*Math.sin(63*arc)))
    const alpha=Math.min(1,shade+wire*(1-shade)+.26*ray)
    if(alpha<.005)continue
    const spill=ray*.32/alpha
    p[k]=14+plate*(gold?1.3:.97)+R*(195+36*Math.sin(31*arc))*spill
    p[k+1]=11+plate*.99+G*181*spill
    p[k+2]=13+plate*(gold?.55:1.07)+B*(174-39*Math.sin(31*arc))*spill
    p[k+3]=255*alpha
  }
  ctx.putImageData(pic,0,0)
  return tile
}
export function settingShadow(c,x,y,r,tone='ice',scale){
  if(scale===undefined){
    const m=c.getTransform()
    scale=Math.hypot(m.a,m.b)
  }
  if(!Object.hasOwn(colors,tone))tone='ice'
  if(!shoes.has(tone))shoes.set(tone,[shoe(c,tone)])
  const levels=shoes.get(tone)
  let tile=levels[0]
  for(let i=1;tile.width>12&&3.6*r*scale<tile.width*.62;i++){
    if(!levels[i]){
      const n=tile.width/2
      levels[i]=surface(c,n)
      levels[i].getContext('2d').drawImage(tile,0,0,n,n)
    }
    tile=levels[i]
  }
  c.drawImage(tile,x-1.8*r,y-1.8*r,3.6*r,3.6*r)
}
