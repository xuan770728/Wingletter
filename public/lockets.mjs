// The pendants share a single bounded projection plane. Depth is resolved
// per hinge, brass collar and lens, never by a page-sized CSS filter.
import {fitRing,clamp} from './orbit.mjs'
import {glassSkin} from './lunarglass.mjs'
const rad=Math.PI/180
export function panelSize(w,h,dpr=1){
 const width=Math.max(1,w),height=Math.max(1,h)
 const density=Math.min(Math.max(1,dpr),2,Math.sqrt(1600000/(width*height)),2560/Math.max(width,height))
 return [Math.max(1,Math.floor(width*density)),Math.max(1,Math.floor(height*density))]
}
export function jointPose({x,y,pitch,yaw,diameter:d,twist=0}){
 const a=twist*rad,p=pitch*rad,yw=yaw*rad
 const ca=Math.cos(a),sa=Math.sin(a),cp=Math.cos(p),sp=Math.sin(p)
 const hinge=(delta=0)=>{
  const cy=Math.cos(yw+delta*rad),sy=Math.sin(yw+delta*rad)
  return [d*(ca*cy-sa*sp*sy),d*(sa*cy+ca*sp*sy),-d*sa*cp,d*ca*cp]
 }
 const matrix=hinge(),sx=d*(ca*Math.sin(yw)+sa*sp*Math.cos(yw)),sy=d*(sa*Math.sin(yw)-ca*sp*Math.cos(yw))
 return {matrix,hinge,sx,sy,hookX:x-matrix[2]*.608+sx*.016+d*.013,hookY:y-matrix[3]*.608+sy*.016}
}
function circle(c,x,y,r){
 c.beginPath();c.arc(x,y,r,0,2*Math.PI)
}
function chain(c,x,y,d){
 if(y<=0)return
 const w=clamp(d*.005,.8,2.5)
 c.fillStyle='#2a1c10b0';c.fillRect(x-w,0,w*2,y)
 c.fillStyle='#a38051';c.fillRect(x-w*.55,0,w,y)
 c.strokeStyle='#f1d091';c.lineWidth=w*.62
 c.setLineDash([w*1.8,w*2.3]);c.beginPath();c.moveTo(x-w*.27,y);c.lineTo(x-w*.27,0);c.stroke()
 c.setLineDash([])
 for(const [dist,r] of [[.024,1.7],[.155,1]]){
  const yy=y-d*dist,rr=w*r
  if(yy<0)continue
  circle(c,x,yy,rr);c.fillStyle='#402811';c.fill()
  circle(c,x-.16*rr,yy-.13*rr,.77*rr);c.fillStyle='#b2824c';c.fill()
  circle(c,x-.32*rr,yy-.38*rr,.35*rr);c.fillStyle='#ffecc7';c.fill()
 }
}
function face(c,pose,z,m=pose.matrix){
 c.save()
 c.transform(...m,pose.sx*z,pose.sy*z)
}
function wings(c,pose,pic,size){
 const w=pic.naturalWidth||pic.width,h=pic.naturalHeight||pic.height
 // Matching centre columns prevent a bright hairline on the thorax at 1x.
 for(const side of [-1,1]){
  face(c,pose,-.004,pose.hinge(side<0?9:-11))
  const bleed=1.25/w
  c.drawImage(pic,side===1?w/2-1.25:0,0,w/2+1.25,h,
    side===1?-bleed*size:-size*.5,-size*.5,(.5+bleed)*size,size)
  c.restore()
 }
}
// Run only once per new print. A shared 112px probe supplies the bounds
// and a tiny alpha shadow. A full-resolution blur pass is never needed.
export function measurePrint(q,im){
 if(!q)return .45
 q.clearRect(0,0,112,112);q.drawImage(im,0,0,112,112)
 return fitRing(q.getImageData(0,0,112,112).data,112)
}
export function drawLocket(c,anchor,node,rim,glass){
 const {x,y,diameter:d,opacity,yaw,pitch}=anchor
 const pose=jointPose(anchor)
 c.save()
 c.globalAlpha=opacity
 chain(c,pose.hookX,pose.hookY,d)
 c.translate(x,y)
 face(c,pose,-.034)
 const shade=c.createRadialGradient(-.06,-.11,.05,0,0,.506)
 shade.addColorStop(0,'#bde0f124');shade.addColorStop(.71,'#7a9fb31c')
 shade.addColorStop(.88,'#21324257');shade.addColorStop(1,'#020610c2')
 circle(c,0,0,.49);c.fillStyle=shade;c.fill()
 c.lineWidth=.026;c.strokeStyle='#503d2c';c.stroke()
 c.lineWidth=.004;c.strokeStyle='#dbc396';c.stroke()
 c.restore()
 if(node.pic){
  const size=node.fit*1.70
  if(node.shadow){
   face(c,pose,-.03)
   c.globalAlpha=opacity*.52
   c.drawImage(node.shadow,-size*.5+.017,-size*.5+.039,size,size)
   c.restore()
  }
  wings(c,pose,node.pic,size)
 }
 face(c,pose,.03)
 circle(c,0,0,.468)
 c.clip()
 const slide=-yaw*.00145,rise=pitch*.00125
 if(glass)c.drawImage(glass,-.47+slide,-.47+rise,.94,.94)
 const sheen=c.createLinearGradient(-.32+slide*2,-.28,.32+slide*2,.28+rise)
 sheen.addColorStop(0,'#edf4fe13');sheen.addColorStop(.27,'#ffffff00')
 sheen.addColorStop(.78,'#ffffff00');sheen.addColorStop(1,'#c3e6ff0e')
 c.fillStyle=sheen;c.fillRect(-.5,-.5,1,1)
 c.restore()
 face(c,pose,.016)
 if(rim)c.drawImage(rim,-.682,-.668,1.39,1.39)
 else{
  circle(c,0,0,.486);c.strokeStyle='#a27b45';c.lineWidth=.022;c.stroke()
  c.strokeStyle='#e7d5a6';c.lineWidth=.004;c.stroke()
 }
 c.restore()
 c.restore()
}
const tiny=n=>{const c=document.createElement('canvas');c.width=c.height=n;return c}
export function projectLockets(canvas,invalidate){
 let alive=true,w=0,h=0,ctx=canvas.getContext('2d'),rim=null,glass=null
 const probe=tiny(112),q=probe.getContext('2d',{willReadFrequently:true})
 const metal=new Image()
 metal.onload=()=>{if(alive){rim=metal;invalidate()}}
 metal.src='/art/pendant.webp'
 const start=requestAnimationFrame(()=>{
  if(!alive||!ctx)return
  try{glass=glassSkin(384);invalidate()}catch{} // reflection is optional
 })
 const restored=()=>{if(alive)invalidate()}
 canvas.addEventListener('contextrestored',restored)
 return {
  resize(width,height){
   w=width;h=height
   const [a,b]=panelSize(w,h,window.devicePixelRatio)
   if(canvas.width!==a)canvas.width=a
   if(canvas.height!==b)canvas.height=b
   ctx=canvas.getContext('2d')
  },
  mount(node,pic){
   node.fit=measurePrint(q,pic)
   if(!q)return
   const mask=node.shadow||tiny(48),k=mask.getContext('2d')
   if(!k)return
   node.shadow=mask
   k.clearRect(0,0,48,48)
   k.globalCompositeOperation='source-over';k.globalAlpha=.15
   for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)k.drawImage(probe,i,j,48,48)
   k.globalAlpha=1;k.globalCompositeOperation='source-in'
   k.fillStyle='#060b16';k.fillRect(0,0,48,48)
  },
  paint(planes){
   if(!alive||!ctx||!w||!h||ctx.isContextLost?.())return false
   ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0)
   ctx.clearRect(0,0,w,h)
   ctx.imageSmoothingQuality='high'
   for(const a of planes.sort((a,b)=>a.depth-b.depth))drawLocket(ctx,a,a.node,rim,glass)
   return true
  },
  destroy(){
   alive=false;cancelAnimationFrame(start);metal.onload=null
   canvas.removeEventListener('contextrestored',restored)
   for(const c of [canvas,probe,glass])if(c)c.width=c.height=1
   ctx=glass=rim=null
  }
 }
}
