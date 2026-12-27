// A continuous path through the hanging collection. The golden pendants are
// positioned at screen-space anchors, then back-projected into the room.
// Distance, lens depth and the hanging chain all use the same camera.
export const clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
export const wrap=(n,len)=>((n%len)+len)%len
export function offset(i,pos,count){
 return wrap(i-pos+count/2,count)-count/2
}
// A rectangular mounting proof must clear the inside lip of a round lens.
// Use the tips of this specimen, not its transparent bounding square.
export function fitRing(rgba,n){
 let corner=0
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  if(rgba[(y*n+x)*4+3]<38)continue
  const dx=x+.5-n/2,dy=y+.5-n/2
  corner=Math.max(corner,dx*dx+dy*dy)
 }
 return Math.min(.5,.252*n/(Math.sqrt(corner)+1))
}
const mix=(a,b,q)=>a+(b-a)*q
const portrait=[
 [0,.427,1,0],
 [.384,.315,.39,23],
 [.358,.579,.464,27],
 [.228,.188,.19,38],
 [.241,.675,.195,18],
 [.564,.424,.424,-30],
 [.78,.341,.188,38]
]
const wide=[
 [0,.437,1,0],
 [.237,.348,.492,24],
 [.308,.646,.397,22],
 [.342,.204,.248,32],
 [.436,.476,.605,28],
 [.493,.776,.235,-25],
 [.69,.306,.233,38]
]
export function composeRoom(w,h){
 const blend=clamp((w/h-.64)/.8,0,1)
 const diameter=Math.min(.532*w,h*.424)
 const points=portrait.map((r,i)=>r.map((v,j)=>mix(v,wide[i][j],blend)))
 const distance=Math.max(w*.94,h*1.2)
 return {w,h,diameter,distance,blend,points}
}
export function position(room,u,zoom,lean=0,lift=0){
 const {w,h,diameter:d,distance:f,blend,points}=room
 const a=Math.min(5.999,Math.abs(u)),sign=u<0?-1:1
 const slot=Math.floor(a),k=a-slot
 const t=k*(.52+.48*k*(3-2*k))
 const [sx,sy,s,angle]=points[slot].map((c,j)=>mix(c,points[slot+1][j],t))
 const center=clamp(1-a,0,1),hero=center*center
 const height=sy+Math.sin(u*2.25)*.044
 const pulse=.5+.5*Math.cos(Math.PI*center)
 const edge=Math.min(1,Math.max(0,5.5-a))
 const depth=clamp(s*.85+hero*.15,0,1)
 const push=1+zoom*.43
 const x=w*.5+sign*sx*w*push+lean*w*.063*(.44+depth)
 const y=h*(.433+(height-.433)*push)+lift*h*(.08+depth*.057)
 const z=f*(1-1/((.51+.49*depth)*push))
 const scale=(f-z)/f
 const diameter=d*s*(1+Math.sin(u*1.82)*.047)+hero*zoom*(Math.min(.805*w,h*.488)-d)
 const yaw=-angle*sign+Math.sin(u*3.3)*6+lean*(14+zoom*21)
 const pitch=-3+lift*(16+zoom*10)+Math.sin(u*1.52)*5
 const opacity=edge*(1-pulse*(.09+zoom*.71))
 return {x,y,z,diameter,yaw,pitch,opacity,depth,scale,blend}
}
export function visibleIndices(position,n){
 if(!n)return []
 const nearest=Math.round(position),count=Math.min(n,11)
 const result=[]
 const add=i=>{if(result.length<count){const index=wrap(nearest+i,n);result.push({index,u:offset(index,position,n)})}}
 add(0)
 for(let i=1;i<=5&&result.length<count;i++){add(-i);add(i)}
 return result
}
export function release(position,speed,settled){
 let goal=Math.round(position+clamp(speed*155,-2.1,2.1))
 if(goal===settled&&Math.abs(position-settled)>.25)goal+=Math.sign(position-settled)
 return goal
}
