import {drawBrilliant,hasBrilliants,settingShadow,brilliantCut} from './brilliant.mjs'
import {fromGems,asGem,PATCH_LIMIT} from './patch.mjs'

// Use the alpha of the actual missing piece, in the same 960-unit space as
// the unbroken insect. No paths for a particular species are baked in.
function matchTone(data,i){
 const r=data[i],g=data[i+1],b=data[i+2],peak=Math.max(r,g,b)
 if(peak<58&&peak-Math.min(r,g,b)<25)return 'dusk'
 if(peak-Math.min(r,g,b)<peak*.23)return peak<132?'dusk':'ice'
 if(b===peak)return r>g*1.1?'violet':'tide'
 if(g===peak)return 'jade'
 if(g>r*.68&&b<r*.78)return 'honey'
 if(g>r*.31&&b<r*.38)return 'amber'
 return b>r*.42?'blush':'ruby'
}
export function setStones({data,width:w,height:h},piece,waist=430){
 const sign=piece.damage.startsWith('l')?-1:1
 const cluster=piece.repair==='crystal'
 const unit=(cluster?{fine:16,medium:25,bold:31}:{fine:10,medium:15,bold:21})[piece.paveSize]||(cluster?25:15)
 const lace=piece.paveStyle==='veins'
 const tone=piece.paveTone||'ice'
 let state=713026+(piece.paveSeed||0)
 const rand=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296)
 // Chamfer distance to transparent pixels. Inset every seat by its radius
 // so there are no sliced stones, including along the tips and scallops.
 let x0=w,x1=0,y0=h,y1=0
 const dist=new Uint16Array(w*h)
 for(let y=1;y<h-1;y++)for(let x=1,i=y*w+1;x<w-1;x++,i++){
   if(data[i*4+3]<119)continue
   dist[i]=Math.min(dist[i-1]+3,dist[i-w]+3,dist[i-w-1]+4,dist[i-w+1]+4)
   x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)
 }
 for(let y=y1;y>=y0;y--)for(let x=x1,i=y*w+x1;x>=x0;x--,i--){
   if(dist[i])dist[i]=Math.min(dist[i],dist[i+1]+3,dist[i+w]+3,dist[i+w-1]+4,dist[i+w+1]+4)
 }
 const gems=[],cell=cluster?150:56,cols=Math.ceil(w/cell)
 const cells=Array.from({length:cols*Math.ceil(h/cell)},()=>[])
 const space=(x,y,limit)=>{
   if(x<x0||x>x1||y<y0||y>y1)return 0
   let r=Math.min(dist[Math.round(y)*w+Math.round(x)]/Math.sqrt(10)-1.42,limit)
   if(r<2.2)return 0
   const a=Math.floor(x/cell),b=Math.floor(y/cell)
   for(let j=Math.max(0,b-1);j<=b+1;j++)for(let i=Math.max(0,a-1);i<=Math.min(cols-1,a+1);i++){
     const list=cells[j*cols+i]
     if(!list)continue
     for(const g of list){
       const u=x-g.x,v=y-g.y,q=u*u+v*v
       if(q<(r+g.r+.6)**2)r=Math.sqrt(q)-g.r-.6
       if(r<2.2)return 0
     }
   }
   return r
 }
 function seat(x,y,r,kind){
   const along=Math.hypot(x-w/2,y-waist)/460
   const rotation=rand()*Math.PI*2
   const accent=rand()
   const ice=tone==='ice'||(tone!=='dusk'&&kind==='rim')||
     (tone==='dusk'&&kind==='vein')||(kind==='fill'&&accent<.04+Math.max(0,along-.51)*.72)
   const v=.09+.89*rand()**.85
   const tint=tone==='echo'?matchTone(data,4*(Math.round(y)*w+Math.round(x))):ice?'ice':tone
   const variation=tone==='echo'&&tint==='dusk'?v*.55:v
   const g={x,y,r,kind,rotation,tone:tint,variation,fire:rand()}
   cells[Math.floor(y/cell)*cols+Math.floor(x/cell)].push(g)
   gems.push(g)
 }
 // The cluster begins with a graded group of centre stones, placed
 // only where there is room for both the stone and the edge of its seat.
 // The same outline may have a waist, piercings or separate islands.
 if(cluster){
   const width=x1-x0,height=y1-y0
   for(const tier of [62,49,39,32,26]){
     const size=tier*(unit/25)**.68
     const targetX=x0+width*(.45+.16*Math.cos(tier*.61))
     const targetY=y0+height*(.48+.33*Math.sin(tier*.41))
     let candidate=null,best=0
     for(let y=y0;y<=y1;y+=5)for(let x=x0;x<=x1;x+=5){
       const i=w*y+x
       if(dist[i]<size*2.1)continue
       const r=space(x,y,size)
       if(r<size*.69)continue
       const score=r/(1+Math.hypot(targetX-x,targetY-y)*.0017)
       if(score>best){best=score;candidate={x,y,r}}
     }
     if(candidate)seat(candidate.x,candidate.y,candidate.r,'center')
   }
 }
 // A continuous graduated border, including a second pass for fine points.
 const edge=unit*.54
 for(const radius of [edge,edge*.56,3]){
   for(let y=y0;y<=y1;y+=2)for(let x=x0,i=y*w+x0;x<=x1;x+=2,i+=2){
     if(dist[i]<radius*3||dist[i]>radius*3+8)continue
     const r=space(x,y,radius)
     if(r>=radius*.77)seat(x,y,r,'rim')
   }
 }
 // Rows of brilliants follow curved vanes. Grow the seats toward the widest
 // part of the wing, then taper to meet the border.
 const step=(lace?.277:.235)*(unit/15)**.48
 const anchor=w/2+sign*24,phase=rand()*.061
 for(let a=-1.29+phase;a<1.66;a+=step){
   for(let d=8;d<690;d+=2){
     const bend=a+.115*Math.sin(d/116)*Math.sin(a*3.5+.13)
     const x=anchor+sign*d*Math.cos(bend),y=waist+d*Math.sin(bend)
     const wanted=unit*(.48+.57*Math.sin(Math.min(Math.PI,d/145)))
     const r=space(x,y,wanted)
     if(r>Math.max(3.3,wanted*.8)){
       seat(x,y,r,'vein')
       d+=r*1.42
     }
   }
 }
 if(!lace){
   // Pack progressively smaller stones between rows. Bounded deterministic
   // passes let the same recipe be re-created in a gift, print or exhibition.
   for(const level of [1.18,.92,.7,.52,.38,.27,.2]){
     const R=unit*level
     if(R<2.85)break
     const dy=R*1.53
     for(let y=y0+rand()*dy;y<=y1;y+=dy){
       for(let x=x0+rand()*dy;x<=x1;x+=dy){
         let xx,yy,rr=0
         for(let t=0;t<4;t++){
           const u=x+(rand()-.5)*dy,v=y+(rand()-.5)*dy
           const r=space(u,v,R)
           if(r>rr){xx=u;yy=v;rr=r}
         }
         if(rr>=R*.78)seat(xx,yy,rr,'fill')
       }
     }
   }
 }
 // Start with the same tenths saved by the manual bench. Opening the
 // editor and committing unchanged preserves each facet phase and radius.
 return fromGems(gems.slice(0,PATCH_LIMIT)).map((a,i)=>({...asGem(a),kind:gems[i].kind}))
}

// Diffraction spreads out from a single hot return on the crown; do
// not draw opaque four-pointed stars over the cut.
function flare(c,g,amount){
 const r=g.r*amount
 const point=hasBrilliants()?[[.45,.26],[.22,.01],[-.35,-.18],[.35,-.68]][brilliantCut(g.fire)]:[-.26,-.29]
 const co=Math.cos(g.rotation),si=Math.sin(g.rotation)
 c.save()
 c.translate(g.x+g.r*(co*point[0]-si*point[1]),g.y+g.r*(si*point[0]+co*point[1]))
 c.rotate(g.rotation*.04-.23)
 const halo=c.createRadialGradient(0,0,0,0,0,r)
 halo.addColorStop(0,'#ffffffe3');halo.addColorStop(.105,'#fffef6ac')
 halo.addColorStop(.33,'#bcdcff2e');halo.addColorStop(1,'#a4cfff00')
 c.fillStyle=halo;c.fillRect(-r,-r,2*r,2*r)
 c.scale(1.21,.047);c.fillRect(-r,-r,2*r,2*r)
 c.restore()
}
// The occluded edge and the softer shadow sit underneath each seat.
// Keeping shadow, crystal and glint together preserves the stack order
// when an already formed wing is opened for manual rearrangement.
function seatShadow(c,{x,y,r}){
 c.beginPath()
 c.arc(x+r*.047,y+r*.173,r*1.059+.21,0,2*Math.PI)
 c.fillStyle='#160f1252';c.fill()
 c.beginPath()
 c.arc(x+r*.024,y+r*.097,r*1.03+.26,0,2*Math.PI)
 c.fillStyle='#100e1276';c.fill()
 c.beginPath()
 c.arc(x,y+r*.03,r+.23,0,2*Math.PI)
 c.fillStyle='#272221db';c.fill()
}
// A polished wire basket is visible immediately outside the girdle. The
// claws turn inward over the crown and cast a dark, slightly offset lip.
function basket(c,g){
 if(g.r<22||!c.createLinearGradient)return
 const gold=['honey','amber','blush','ruby'].includes(g.tone)
 const alloy=gold?['#462914','#d39757','#fff5ca','#705138','#f0c486']:
   ['#212027','#958a7a','#fff9e4','#615850','#ded7c5']
 const r=g.r
 c.save();c.translate(g.x,g.y)
 c.beginPath();c.arc(0,0,r,0,2*Math.PI)
 const ring=c.createLinearGradient(-r,-.4*r,r,.4*r)
 const ribbon=[4,2,3,0,2,1,3,4,2,0,1,4,2,0,4]
 ribbon.forEach((i,j)=>ring.addColorStop(j/(ribbon.length-1),alloy[i]))
 c.lineWidth=r*.062
 c.strokeStyle=ring;c.stroke()
 c.restore()
}
function claws(c,g){
 if(g.r<22||!c.createRadialGradient)return
 const gold=['honey','amber','blush','ruby'].includes(g.tone)
 const count=g.r>=44?6:4
 const r=g.r,angle=g.rotation*.082+.17
 c.save();c.translate(g.x,g.y)
 for(let i=0;i<count;i++){
   const a=angle+i*2*Math.PI/count,u=Math.cos(a),v=Math.sin(a)
   c.save()
   c.translate(.958*r*u,.958*r*v);c.rotate(a)
   const t=Math.min(5.4,.095*r)
   c.scale(t,t*.73)
   c.beginPath();c.ellipse(.27*u+.52*v,.52*u-.27*v,1.39,1.21,0,0,2*Math.PI)
   c.fillStyle='#120e14aa';c.fill()
   c.beginPath();c.ellipse(0,0,1.32,1.02,0,0,2*Math.PI)
   const nx=-.39*u-.58*v,ny=-.56*u+.32*v
   const cap=c.createRadialGradient(nx,ny,0,0,0,1.29)
   const band=gold?['#fffff6','#ffedab','#d58941','#5d3218','#ffeabb','#a8622f']:
    ['#fffef9','#f4f4ea','#958f87','#1c1a1b','#f7f0df','#938878']
   ;[0,.22,.46,.66,.89,1].forEach((x,j)=>cap.addColorStop(x,band[j]))
   c.fillStyle=cap;c.fill()
   c.lineWidth=.085;c.strokeStyle='#211f1dcd';c.stroke()
   c.restore()
 }
 c.restore()
}
function mount(c,g,scale){
 const mounted=hasBrilliants()
 if(mounted)settingShadow(c,g.x,g.y,g.r,g.tone,scale)
 else {seatShadow(c,g);basket(c,g)}
 drawBrilliant(c,g.x,g.y,g.r,g.rotation,g.tone,g.variation,scale,g.fire)
 if(!mounted)claws(c,g)
 if(g.fire>.968&&g.r>8)flare(c,g,1.18)
}
export function singleStone(c,g,scale){
 mount(c,g,scale)
}
export function jeweller(c,gems){
 if(!gems.length)return
 const matrix=c.getTransform(),scale=Math.hypot(matrix.a,matrix.b)
 for(const g of gems)singleStone(c,g,scale)
}
export function lightStones(c,gems){
 for(const g of gems){
   if(g.r>6&&g.fire<.26)flare(c,g,g.fire<.07?1.73:.9)
 }
}
export function pavéSample(c,w){
 c.save();c.translate(w/2,w/2)
 const r=w*.155
 for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){
   const x=(2*i+(j%2))*r,y=j*1.75*r
   if(Math.hypot(x,y)<r*2.2)singleStone(c,{x,y,r:r*.99,rotation:i+3*j,tone:'ice',variation:.5+Math.cos(i+2*j)*.34,fire:.5+Math.sin(i-j*3)*.43})
 }
 flare(c,{x:r,y:-r*1.75,r,rotation:0},1.5)
 c.restore()
}
