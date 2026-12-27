// Camera units are CSS pixels. Every cube has an independent yaw, six
// surfaces, a raised central pin, and separate planes for the two wing halves.
export const capacity=24
const bound=(x,a,b)=>Math.min(b,Math.max(a,x))
const deg=x=>x*Math.PI/180
const px=x=>x.toFixed(3)+'px'
const yaw=[-24,18,-9,26,6,-18,10,-27,21,-13,4,27,-16,5,21,-11,-20,27,-6,15,-26,14,-12,25]
export function hang(n,w,h){
 if(!n||w<=0||h<=0)return []
 // Consider each possible grid and prefer complete, evenly spaced columns.
 let cols=1,best=0
 for(let c=1;c<=n;c++){
  const rows=Math.ceil(n/c)
  const pitch=Math.min(w/c,h/rows)
  const merit=pitch*(.8+.2*n/(c*rows))*(n%c===0?1.06:1)
  if(merit>best){cols=c;best=merit}
 }
 const rows=Math.ceil(n/cols),maxSide=Math.min(w*.48,h*.46)
 const side=Math.min(maxSide,w/cols*.646,h/rows*.619)
 const dx=Math.min(w/cols*.977,side*1.98),dy=Math.min(h/rows*.927,side*1.89)
 const slots=[]
 for(let col=0;col<cols;col++){
  const count=Math.floor(n/cols)+(col<n%cols?1:0)
  const rail=Math.sin(col*1.67+.21),z=side*(rail*.135-.065)
  const x=w/2+(col-(cols-1)*.5)*dx
  const lift=(count>1?Math.sin(col*2.48-.6)*side*.103:0)
  for(let row=0;row<count;row++){
   const y=h*.492+(row-(count-1)/2)*dy+lift
   const angle=yaw[(row*cols+col+5)%yaw.length]
   slots.push({x,y,z,size:side,angle,col,row,rail:row===0})
  }
 }
 return slots.sort((a,b)=>Math.hypot(a.x-w/2,a.y-h*.48)-Math.hypot(b.x-w/2,b.y-h*.48))
}
export function lens(slot,w,h,moveX=0,moveY=0){
 const distance=Math.max(w*.91,h*1.05)
 const k=slot?bound(Math.min(w*.514,h*.51)/slot.size,1.34,4.5):1
 const x=slot?w/2-slot.x:0,y=slot?h/2-slot.y:0
 const lift=slot?-slot.z:0
 const rx=(slot?-4:-1.3)-moveY*(slot?26:8)
 const ry=(slot?-slot.angle*.68:1.5)+moveX*(slot?34:9)
 const panX=moveX*w*(slot?.12/k:.054),panY=moveY*h*(slot?.10/k:.038)
 const focus=distance*(1-1/k)
 return {k,distance,x,y,rx,ry,transform:'translate3d('+px(panX)+','+px(panY)+','+px(focus)+') rotateX('+rx+'deg) rotateY('+ry+'deg) translate3d('+px(x)+','+px(y)+','+px(lift)+')'}
}
export const boxContents='<span class="panel-back"></span><canvas class="pin-shadow" aria-hidden="true"></canvas>'+
 '<span class="peg"></span><canvas class="spec-l" aria-hidden="true"></canvas><canvas class="spec-r" aria-hidden="true"></canvas>'+
 '<span class="edge-n"></span><span class="edge-s"></span><span class="edge-w"></span><span class="edge-e"></span>'+
 '<span class="lucite"></span><span class="socket high"></span><span class="socket low"></span>'
export function mountPrint(box,image,limit=image.width){
 const edge=Math.min(limit,image.width)
 for(const [i,k] of ['.spec-l','.spec-r','.pin-shadow'].entries()){
  const cnv=box.querySelector(k)
  if(i===2){
   cnv.width=cnv.height=125
   const c=cnv.getContext('2d')
   c.drawImage(image,0,0,125,125)
   c.globalCompositeOperation='source-in'
   c.fillStyle='#2a1c13';c.fillRect(0,0,125,125)
  }else{
   const split=Math.floor(edge*.5),src=Math.floor(image.width*.5)
   cnv.width=i?edge-split:split;cnv.height=edge
   cnv.getContext('2d').drawImage(image,i?src:0,0,i?image.width-src:src,image.height,0,0,cnv.width,edge)
  }
 }
 box.classList.add('hung')
}
export function installation(room,stage,wall){
 const rig=stage.querySelector('.rig')
 let w=0,h=0,slots=[],index=-1,dx=0,dy=0,pointer=null,frame=0,suppress=0
 const apply=()=>{
  const view=lens(slots[index],w,h,dx,dy)
  stage.style.transform=view.transform
 }
 const layout=positions=>{
  w=room.clientWidth;h=room.clientHeight;slots=positions
  const distance=lens(null,w,h).distance
  room.style.perspective=px(distance)
  const s=slots[0]?.size||w*.16
  stage.style.setProperty('--side',px(s))
  // The back wall and its shadows are behind the rods, not attached to them.
  rig.replaceChildren()
  for(let i=0;i<slots.length;++i){
   const {x,y,z,angle,rail}=slots[i],b=wall.children[i]
   Object.assign(b.style,{left:px(x-s/2),top:px(y-s/2),
    transform:'translateZ('+px(z)+') rotateY('+angle+'deg)'})
   b.style.setProperty('--glaze',(.065+.06*Math.abs(Math.sin(deg(angle)))).toFixed(3))
   b.style.setProperty('--gleam',angle>0?'117deg':'67deg')
   if(rail){
    // Two narrow half-posts meet the case at a machined socket.
    const rod=document.createElement('div')
    rod.className='rod'
    rod.style.left=px(x)
    rod.style.transform='translateZ('+px(z)+')'
    // Only the open gaps need real metal. Keep the case itself transparent.
    const stack=slots.filter(p=>p.col===slots[i].col).sort((a,b)=>a.y-b.y)
    let top=-h*.55
    for(const next of [...stack.map(p=>p.y-s*.504),Math.max(h*.962,stack.at(-1).y+s*.6)]){
     const segment=document.createElement('i')
     segment.style.top=px(top);segment.style.height=px(next-top)
     if(next>top)rod.append(segment);top=next+s*1.008
    }
    const shaft=document.createElement('div')
    shaft.className='rod-shade';shaft.style.left=px(x+s*.29)
    rig.append(shaft,rod)
   }
   const shadow=document.createElement('div')
   shadow.className='cube-shade'
   Object.assign(shadow.style,{left:px(x-s*.29),top:px(y-s*.08),transform:'translateZ('+px(-s*.99)+') skewX(11deg) scaleX('+(1+Math.abs(Math.sin(deg(angle)))*.32)+')'})
   rig.append(shadow)
  }
  apply()
 }
 const aim=i=>{
  index=i;dx=dy=0
  stage.classList.remove('panning')
  apply()
 }
 const move=e=>{
  if(!pointer||pointer.id!==e.pointerId)return
  const x=e.clientX-pointer.x,y=e.clientY-pointer.y
  if(!pointer.moved&&Math.hypot(x,y)<6)return
  if(!pointer.moved){
   pointer.moved=true
   stage.classList.add('panning')
   try{room.setPointerCapture(e.pointerId)}catch{}
  }
  dx=bound(pointer.dx+x/(w*.39),-1,1)
  dy=bound(pointer.dy+y/(h*.39),-1,1)
  if(!frame)frame=requestAnimationFrame(()=>{frame=0;apply()})
 }
 const end=e=>{
  if(!pointer||pointer.id!==e.pointerId)return
  if(pointer.moved){
   suppress=performance.now()+450
   stage.classList.remove('panning')
   if(frame){cancelAnimationFrame(frame);frame=0}
   apply()
  }
  pointer=null
 }
 const down=e=>{
  if(pointer||e.button!==0||e.isPrimary===false||e.target.closest('.wall-notice'))return
  suppress=0;pointer={id:e.pointerId,x:e.clientX,y:e.clientY,dx,dy,moved:false}
 }
 const block=e=>{
  if(e.detail&&performance.now()<suppress){e.preventDefault();e.stopPropagation()}
 }
 const clickArrow=dir=>{
  if(index>=0)return
  stage.classList.remove('panning')
  dx=dir===Math.sign(dx)&&Math.abs(dx)>.75?0:dir*.96;dy=0
  apply()
 }
 room.addEventListener('pointerdown',down)
 room.addEventListener('click',block,true)
 window.addEventListener('pointermove',move)
 window.addEventListener('pointerup',end)
 window.addEventListener('pointercancel',end)
 return {layout,aim,clickArrow,destroy(){
  cancelAnimationFrame(frame)
  room.removeEventListener('pointerdown',down)
  room.removeEventListener('click',block,true)
  window.removeEventListener('pointermove',move)
  window.removeEventListener('pointerup',end)
  window.removeEventListener('pointercancel',end)
 }}
}
