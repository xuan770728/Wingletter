// All distances here are in the same 960-unit plane as the repair mask.
// The pins are registered on the thoraces, not the centres of the crops.
const span=960,pad=110,extent=span+2*pad
const anchors={
 raven:[482,367],morpho:[482,464],monarch:[478,458],kite:[480,417],
 emerald:[481,373],apollo:[484,408],tiger:[488,368],peacock:[482,381],lilac:[475,390],
 m_blush:[479,401],m_azure:[480,478],m_frost:[480,469],m_mint:[479,215],
 m_0_0:[477,467],m_1_0:[479,358],m_2_0:[477,335],
 m_3_0:[505,454],m_3_1:[485,342],m_3_2:[489,395],m_3_3:[478,309],
 m_4_0:[490,465],m_4_1:[468,458],m_4_2:[491,468],m_4_3:[474,447],
 m_5_0:[487,409],m_5_1:[466,415],m_5_2:[487,352],m_5_3:[474,417],
 m_6_0:[491,456],m_6_1:[481,454],m_6_2:[480,377],m_6_3:[480,429],
 m_7_0:[544,471],m_7_1:[535,462],m_7_2:[501,402],m_7_3:[487,396],
 m_8_0:[513,410],m_8_1:[487,381],m_8_2:[514,388],m_8_3:[480,391],
 m_9_0:[484,409],m_9_1:[472,416],m_9_2:[483,405],m_9_3:[479,390],
 m_10_0:[480,420],m_10_1:[475,430],m_10_2:[475,419],m_10_3:[475,413]
}
const pins=new WeakMap(),shadows=new WeakMap()

// Distance from wing joint to head, clearance around the head, then two
// widths and the length of the taper towards the abdomen. All widths are
// half-widths relative to the thoracic axis, including the mounted legs.
const cuts={
 m_blush:[83,29,41,44,155],m_azure:[68,26,43,17,107],
 m_frost:[75,27,34,17,101],m_mint:[66,30,49,1,200],
 m_3_0:[82,35,36,27,112],m_7_0:[84,35,9,47,228],
 m_7_1:[104,26,44,19,124],m_7_2:[131,31,40,19,133],
 m_8_0:[83,34,39,24,112],m_8_2:[96,34,39,20,107]
}
export function traceBody(c,key,left,root,waist,full,top,antenna){
 const shape=cuts[key]
 if(!shape){
   if(full||top){c.lineTo(antenna,0);c.lineTo(root,waist-82)}
   else c.lineTo(root,span)
   return
 }
 const [rise,collar,flank,tail,length]=shape
 const axis=left?span-anchors[key][0]:anchors[key][0]
 if(full||top){
   c.lineTo(antenna,0)
   c.lineTo(axis+collar,waist-rise)
   c.quadraticCurveTo(axis+(key==='m_mint'?44:collar-4),waist-43,root,waist)
 }
 if(!full&&top)return
 // Trace exactly the same edge in reverse for a lower-wing-only cut.
 const tip=axis+tail,bottom=waist+length
 if(full){
   c.bezierCurveTo(axis+flank,waist+40,tip,bottom-60,tip,bottom)
   c.lineTo(tip,span)
 }else{
   c.lineTo(tip,span);c.lineTo(tip,bottom)
   c.bezierCurveTo(tip,bottom-60,axis+flank,waist+40,root,waist)
 }
}

// In four pairs the forewing extends across a sheet seam. Pick up the
// entire tip on intact specimens; retain the existing registration of
// old repairs, whose hand-placed coordinates are in the original crop.
const endOfWing={m_3_0:978,m_7_0:1096,m_8_0:994,m_8_2:974}
const stray={m_3_1:22,m_7_1:138,m_8_1:34,m_8_3:14}
// A left or lower-right repair leaves the right forewing exposed. Fit
// the overhanging apex back inside the field without moving the root
// or the opposite wing. Fade the correction to zero above the repair.
function restoreTip(c,key,sheet,width){
 const [knee,end]={m_3_0:[203,475],m_7_0:[327,508],m_8_0:[229,430],m_8_2:[129,396]}[key]
 const start=anchors[key][0]+55
 const scale=sheet.width/(2*span),sy=key==='m_8_2'?sheet.height/2:0
 c.save()
 c.clearRect(start,0,span-start,end)
 c.drawImage(sheet,start*scale,sy,(width-start)*scale,knee*scale,start,0,span-start,knee)
 c.imageSmoothingQuality='low'
 for(let row=knee;row<end;row++){
   const fade=(end-row)/(end-knee)
   const w=span-start+(width-span)*fade
   c.drawImage(sheet,start*scale,sy+row*scale,w*scale,scale,start,row,span-start,1)
 }
 c.restore()
}
let previous
export function chitin(c,p,sheet){
 const key=p.species
 const width=sheet&&endOfWing[key]
 const crop=!width?0:p.damage==='none'?1:p.damage?.[0]==='l'||p.damage==='rb'?2:0
 if(previous?.key===key&&previous.crop===crop&&previous.sheet===sheet){
   c.putImageData(previous.image,0,0)
   pins.set(c.canvas,previous.x)
   return
 }
 let [x,y]=anchors[key]||[480,393]
 if(crop===1){
   const scale=span/width,top=(span-span*scale)/2
   c.clearRect(0,0,span,span)
   c.drawImage(sheet,0,key==='m_8_2'?sheet.height/2:0,width*sheet.width/(2*span),sheet.height/2,
               0,top,span,span*scale)
   x=x*scale;y=top+y*scale
 }
 if(crop===2)restoreTip(c,key,sheet,width)
 if(stray[key])c.clearRect(0,0,stray[key],span)
 const image=c.getImageData?.(0,0,span,span)
 if(!image?.data)return
 lightScales(image.data,x,y,key)
 pinhead(image.data,x,y)
 c.putImageData(image,0,0)
 pins.set(c.canvas,x)
 // Keep only one uncut image. Dragging a size slider or moving the
 // tweezers can change the repair many times on the same butterfly.
 previous={key,crop,sheet,image,x}
}

const sat=v=>Math.max(0,Math.min(1,v))
// Roll toward the toe and shoulder of the response instead of clipping
// detail on saturated blue morphos or the chalk-white scales of a pierid.
function expose(v,gain,shine){
 const change=v*(gain-1)+shine
 if(change>0)return v+(255-v)*change/(255-v+change)
 if(change<0)return v+v*change/(v-change)
 return v
}

function lightScales(data,cx,cy,key){
 // Derive the relief from the actual scales and veins in the image. Do
 // not sharpen against transparency (antennae and fringes in particular).
 const value=new Uint8Array(span*span)
 for(let i=0,j=0;i<data.length;i+=4,j++)value[j]=(data[i]+data[i+1]*2+data[i+2])>>2
 let seed=0x163a0c81
 for(let y=1;y<span-1;y++){
   const v=(y-cy-23)/span
   const fall=1-.72*v*v
   const fold=sat(16*v+.25)
   for(let x=1,j=y*span+x;x<span-1;x++,j++){
     const i=j<<2
     if(data[i+3]<150)continue
     const u=(x-cx)/span,radial=Math.abs(u)
     const leading=radial-.27+.23*v+.20*v*v+.055*fold
     const ridge=(leading+(u<0?.032:-.039))*7.2
     const incidence=fall/(1+ridge*ridge)
     const body=sat(1-radial*28)
     const shadow=1/(1+u*u*530)
     const slope=(u+.012)*95
     const coat=.10*body/(1+slope*slope)
     // A broad window above left catches the crests. The right wing
     // faces slightly away. Pin and wing roots shade one another.
     const gain=.923-.063*u-.073*v+incidence*(u<0?.168:.094)-.15*shadow+.25*body+coat
     const L=value[j]
     let raised=0
     if(data[i-1]>175&&data[i+7]>175&&data[i-4*span+3]>175&&data[i+4*span+3]>175){
       const local=4*L-value[j-1]-value[j+1]-value[j-span]-value[j+span]
       raised=Math.min(19,Math.max(-14,.066*local))
     }
     seed=(Math.imul(1664525,seed)+1013904223)>>>0
     const tooth=seed/4294967296-.5
     const grain=tooth*(.8+incidence*(3+Math.max(0,raised)*.9))
     const shine=grain+raised+.044*incidence*sat((L-33)*.02)*(225-L)
     // Ice-blue diffraction at normal incidence. Preserve the dark
     // venation, brown border, antennae and body. The moving nacre pass
     // still supplies the oblique, violet reflection.
     if(key==='m_frost'&&L>126){
       const dx=(Math.abs(x-cx)-244)/175
       const dy=(Math.abs(y-cy)-110)/104
       const blue=sat((L-126)/58)*sat((Math.abs(x-cx)-42)/68)*
         (.085+.915/(1+(dx*dx+dy*dy)**1.65))*(1+.36*tooth)
       data[i]-=33*blue
       data[i+1]+=4*blue
       data[i+2]+=31*blue
     }
     data[i]=expose(data[i],gain,shine)
     data[i+1]=expose(data[i+1],gain,shine)
     data[i+2]=expose(data[i+2],gain,shine*1.03)
   }
 }
}

function pinhead(d,cx,cy){
 // A blackened steel entomology pin, with reflected paper at the lower
 // rim and a tiny rectangular softbox in its convex cap. Compositing
 // inside the original coverage keeps the repair guide pixel-identical.
 for(let y=Math.floor(cy)-10;y<=cy+21;y++){
   for(let x=Math.floor(cx)-10;x<=cx+15;x++){
     const i=(y*span+x)*4
     if(d[i+3]<220)continue
     const a=x-cx+.5,b=y-cy+.5
     const shade=1-.54*sat(1.5-Math.hypot((a-4)/7,(b-9)/9))
     const t=Math.hypot(a,b)
     const cap=sat(6.1-t)
     const spec=sat(1.3-Math.max(Math.abs(a+2+b*.22)/2.2,Math.abs(b+2.45)/1.17))
     const edge=sat((t-3.6)*.57)*(.3+.7*sat((b-a+1)*.2))
     const ref=22+edge*124+199*spec+40*sat((-b-a)*.18)+33*sat(.36-b*.24)
     for(let k=0;k<3;k++)d[i+k]=d[i+k]*shade*(1-cap)+cap*ref*(1+k*.022)
   }
 }
}

function tile(n=extent/2){
 const el=typeof document==='undefined'?new OffscreenCanvas(n,n):document.createElement('canvas')
 el.width=el.height=n
 return el.getContext('2d')
}

// The pin holds the body close to its backing. Both wings arch upwards
// and the farther tips cast longer and softer shadows. Each strip shares
// both projected endpoints with its neighbours. Only the shadow shears.
function project(wing){
 const mask=tile(),out=tile(),source=tile(480)
 source.drawImage(wing,0,0,480,480)
 const cx=pins.get(wing)??480
 const profile=[[0,71],[116,57],[249,40],[356,22],[410,14],[454,10],
                [506,10],[570,16],[700,38],[832,61],[960,81]]
 mask.save()
 mask.scale(.5,.5)
 mask.translate(pad,pad)
 const base=x=>x<480?x*cx/480:cx+(x-480)*(span-cx)/480
 for(let i=1;i<profile.length;i++){
   const x0=base(profile[i-1][0]),x1=base(profile[i][0])
   const h0=profile[i-1][1],h1=profile[i][1],slope=(h1-h0)/(x1-x0)
   mask.save()
   mask.translate(x0+h0*.49,h0)
   mask.transform(1+slope*.49,slope,0,1,0,0)
   mask.drawImage(source.canvas,x0/2,0,(x1-x0)/2,span/2,0,0,x1-x0,span)
   mask.restore()
 }
 mask.restore()
 const n=out.canvas.width
 mask.globalCompositeOperation='source-in'
 mask.fillStyle='#000'
 mask.fillRect(0,0,n,n)
 // Progressive bilinear reductions respect the actual lace, leaf and
 // stone silhouettes. Feather the levels across the span as distance
 // from the paper increases. This also works without Canvas filters.
 const mip=[mask]
 for(const size of [256,128,64,32,16]){
   const layer=tile(size)
   layer.drawImage(mip.at(-1).canvas,0,0,size,size)
   mip.push(layer)
 }
 function feather(level,opacity,dx,dy,stops){
   const layer=mip[level],m=layer.canvas.width
   const grade=layer.createLinearGradient(0,0,m,0)
   for(const [x,k] of stops){
     const pos=(pad+base(x))/extent
     grade.addColorStop(pos,'rgba(0,0,0,'+k+')')
   }
   layer.globalCompositeOperation='destination-in'
   layer.fillStyle=grade
   layer.fillRect(0,0,m,m)
   out.globalAlpha=opacity
   out.drawImage(layer.canvas,dx,dy,n,n)
 }
 // Ambient occlusion is broad, close to the object and shallow. The
 // directional penumbra is sharp only under the roots and antennae.
 out.globalAlpha=.20
 out.drawImage(mip[5].canvas,-9,-19,n,n)
 feather(4,.52,0,0,[[0,1],[145,.86],[330,.18],[416,0],[554,0],[703,.49],[827,.94],[960,1]])
 feather(3,.65,0,0,[[0,.22],[168,.72],[315,1],[432,.32],[480,.12],[531,.32],[660,1],[798,.69],[960,.14]])
 feather(2,.68,0,0,[[0,0],[183,.08],[297,.28],[429,1],[531,1],[665,.28],[777,.05],[960,0]])
 feather(1,.60,-2,-4,[[295,0],[422,.60],[480,1],[538,.60],[665,0]])
 return out.canvas
}

export function laySpecimen(c,wing,x,y,side,dark,ratio,shadowsOnly=false){
 let shadow=shadows.get(wing)
 if(!shadow){
   shadow=project(wing)
   shadows.set(wing,shadow)
 }
 const s=side/span
 c.save()
 c.globalAlpha=dark ? .96 : .47
 c.drawImage(shadow,x-pad*s,y-pad*s,extent*s,extent*s)
 c.restore()
 if(!shadowsOnly)c.drawImage(wing,x,y,side,side)
}
