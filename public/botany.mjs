// The two specimen sheets are photographed from above, petals open and leaf
// tips up. A recipe describes the garden; its anchors follow the cutout.
const palettes={
 spring:[[4,1,5,4,1,0,4,2],[5,6,7,5,6,11,6,8]],
 moon:[[2,1,2,1,0,3,1,0],[11,8,9,11,10,9,8,10]],
 iris:[[10,11,9,8,9,8,1,3],[8,11,4,11,9,11,9,10]],
 amber:[[15,14,13,14,12,13,0,12],[15,14,13,14,13,12,13,12]],
 velvet:[[6,15,6,7,6,5,15,4],[4,5,15,7,5,15,7,4]]
}
function pigment(d,i,leaf){
 const r=d[i],g=d[i+1],b=d[i+2],peak=Math.max(r,g,b)
 if(peak<75)return leaf?4:(b>r?10:15)
 if(peak-Math.min(r,g,b)<peak*.21)return leaf?(peak>174?10:8):(peak>190?1:2)
 if(peak===b)return leaf?11:r>g?10:peak>172?8:11
 if(peak===g)return leaf?(peak>156?3:5):0
 if(g>r*.6&&b<r*.62)return leaf?12:13
 if(b>r*.4)return leaf?15:(g>r*.6?4:7)
 return leaf?(g>r*.37?13:14):(g>r*.37?14:6)
}
function field({width:w,height:h,data}){
 let x0=w,y0=h,x1=0,y1=0
 const z=new Uint16Array(w*h)
 for(let y=1;y<h-1;y++)for(let i=y*w+1,x=1;x<w-1;x++,i++){
   if(data[i*4+3]<115)continue
   z[i]=Math.min(z[i-1]+3,z[i-w]+3,z[i-w-1]+4,z[i-w+1]+4)
   x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)
 }
 for(let y=y1;y>=y0;y--)for(let i=y*w+x1,x=x1;x>=x0;x--,i--){
   if(z[i])z[i]=Math.min(z[i],z[i+1]+3,z[i+w]+3,z[i+w-1]+4,z[i+w+1]+4)
 }
 const depth=(x,y)=>x<x0||x>x1||y<y0||y>y1?0:z[Math.round(y)*w+Math.round(x)]/3
 return {x0,y0,x1,y1,depth}
}

export function arrangePlants(mask,piece,waist=430){
 const {x0,y0,x1,y1,depth}=field(mask)
 if(x0>=x1||y0>=y1)return []
 const sign=piece.damage.startsWith('l')?-1:1
 const unit={fine:19,medium:30,bold:43}[piece.botanySize]||30
 const root=mask.width/2+sign*23
 const radius=(x,y)=>Math.hypot(x-root,y-waist)
 const open=piece.botanyStyle==='veins',mix=piece.repair==='garden'
 const leafy=piece.repair!=='flowers',bloom=piece.repair!=='leaves'
 const palette=palettes[piece.botanyPalette]||palettes.spring
 let state=Math.imul((piece.botanySeed||0)+3183,3343973)
 const random=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296)
 const phase=random()*6.28
 const plants=[],bins=new Map(),cell=96
 const key=(x,y)=>Math.floor(x/cell)+32*Math.floor(y/cell)
 function add(kind,x,y,r,angle,layer=0){
   const leaf=kind==='leaf',dist=radius(x,y),v=random(),mass=random()
   const overrides=leaf?piece.botanyLeaves:piece.botanyFlowers
   const u=(x-root)*sign, a=Math.atan2(y-waist,u)
   const zone=.57*dist/430+.14*Math.sin(7*a+phase)+.095*Math.cos(dist/43+phase)+.50*v
   const pick=Math.min(7,Math.max(0,Math.floor(zone*7)))
   const i=4*(Math.round(y)*mask.width+Math.round(x))
   const tile=overrides?.length?overrides[Math.floor(v*overrides.length)]-1:
     piece.botanyPalette==='echo'?pigment(mask.data,i,leaf):palette[leaf?1:0][pick]
   const plant={kind,x,y,r,rotation:angle,tile,layer,dist,light:mass}
   const k=key(x,y)
   if(!bins.has(k))bins.set(k,[])
   bins.get(k).push(plant)
   plants.push(plant)
 }
 // Natural overlaps are intentional: the petal rim covers its neighbour's
 // outer fringe; centres remain distinct. Leaf layers and blooms interleave.
 function room(x,y,kind,cap,ratio){
   const k=key(x,y)
   let r=cap
   for(let dy=-32;dy<=32;dy+=32)for(let dx=-1;dx<=1;dx++){
     const list=bins.get(k+dy+dx)
     if(!list)continue
     for(const other of list){
       if(kind&&other.kind!==kind)continue
       const u=x-other.x,v=y-other.y
       if(u*u+v*v<((r+other.r)*ratio)**2)r=Math.hypot(u,v)/ratio-other.r
       if(r<2)return 0
     }
   }
   return r
 }
 const point=(a,t)=>{
   const bend=a+Math.sin(t/135)*(.105*Math.sin(3.4*a+phase)+.025)
   return [root+sign*Math.cos(bend)*t,waist+Math.sin(bend)*t,bend]
 }
 const direction=a=>Math.PI*.5+(sign<0?Math.PI-a:a)
 if(open){
   // Hairline garlands trace the border. The strands run from the thorax
   // to the actual tip of each lobe, not to a rectangular bounding box.
   const step=.33*Math.pow(unit/30,.52)
   for(let a=-1.22+random()*.12;a<1.64;a+=step){
     for(let t=10,j=0;t<670;){
       const [x,y,ang]=point(a,t),d=depth(x,y)
       const leaf=leafy&&(!mix||j%3!==1)
       const wanted=unit*(leaf?.87:.65)*(.5+.5*Math.min(1,t/170))
       const r=room(x,y,null,Math.min(wanted,d*1.09),leaf?.68:.84)
       if(r>Math.max(5,wanted*.62)){
         add(leaf?'leaf':'flower',x,y,r,leaf?direction(ang)+((j%2)?-.32:.32):random()*6.28,1)
         t+=1.24*r;j++
       }else t+=4
     }
   }
 }else{
   if(leafy){
     // Scale-like overlapping leaf fans. All the midribs point away from
     // the body. Offset alternate rows to avoid radial combs and hard seams.
     for(let t=19,j=0;t<650;j++){
       const size=unit*(.64+.72*Math.min(1,t/194))
       const da=Math.min(.72,.90*size/t)
       for(let a=-1.60+da*(j%2?.53:.09);a<1.72;a+=da){
         const [x,y,ang]=point(a+(random()-.5)*da*.26,t+size*(random()-.5)*.32)
         const d=depth(x,y)
         if(d<size*.44)continue
         const r=Math.min(size*(.91+random()*.22),d*1.34)
         const turn=direction(ang)+.23*Math.sin(ang*6+phase)+.4*(random()-.5)
         add('leaf',x,y,r,turn)
       }
       t+=size*1.06
     }
   }
   if(bloom){
     // Big focal blooms first, then smaller florets toward the root, the
     // notches and the long tails. Fillers sit below the main flower heads.
     const levels=mix?[1.38,1,.68,.43]:[1.37,1,.73,.50,.32]
     for(const level of levels){
       const size=unit*level
       const dx=size*(mix?2.36:1.60)
       for(let y=y0+random()*dx;y<y1+dx*.4;y+=dx){
         for(let x=x0+random()*dx;x<x1+dx*.4;x+=dx){
           let best=0,bx,by
           for(let j=0;j<(mix?3:5);j++){
             const u=x+(random()-.5)*dx,v=y+(random()-.5)*dx,d=depth(u,v)
             if(d<size*.59)continue
             const max=unit*(.35+1.12*Math.min(1,radius(u,v)/195))
             const r=room(u,v,'flower',Math.min(size*(.9+random()*.22),d*1.12,max),mix?1.04:.82)
             if(r>best){best=r;bx=u;by=v}
           }
           if(best>=size*.76)add('flower',bx,by,best,random()*Math.PI*2,1)
         }
       }
     }
   }
 }
 // Delicate, smaller pieces rescue the cut's silhouette. Follow the local
 // edge tangent so serrations survive even on slender swallowtail streamers.
 const rim=unit*(open?.4:.55)
 for(const scale of [rim,Math.min(7,rim*.63)]){
   const step=Math.max(2,Math.floor(scale*.46))
   for(let y=y0;y<=y1;y+=step)for(let x=x0;x<=x1;x+=step){
     const d=depth(x,y)
     if(d<scale*.54||d>scale*1.22)continue
     const leaf=leafy&&(!mix||random()<(open?.42:.78))
     const r=room(x,y,null,Math.min(scale*(.86+random()*.33),d*1.25),leaf?.66:.83)
     if(r<scale*.72)continue
     let tx=depth(x,y+4)-depth(x,y-4),ty=depth(x-4,y)-depth(x+4,y)
     if(tx*(x-root)+ty*(y-waist)<0){tx=-tx;ty=-ty}
     add(leaf?'leaf':'flower',x,y,r,leaf?Math.atan2(ty,tx)+Math.PI*.5+(random()-.5)*.55:random()*6.28,0)
   }
 }
 return plants.sort((a,b)=>a.layer-b.layer||(a.kind!==b.kind?(a.kind==='leaf'?-1:1):a.kind==='leaf'?a.dist-b.dist:a.r-b.r))
}

export const plantKey=(kind,tile)=>'p_'+(kind==='leaf'?'foliage':'florets')+'_'+(tile+1)
export const plantSources=id=>id==='garden'?['p_florets_1','p_foliage_1']:
 id==='flowers'?['p_florets_1']:id==='leaves'?['p_foliage_1']:[]

