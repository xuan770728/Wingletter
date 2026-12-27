import {checkPatch,PATCH_LIMIT} from './patch.mjs'
import {materials,stickers} from './model.mjs'

export const clamp=(x,min,max)=>Math.max(min,Math.min(max,x))
export const checked=parts=>checkPatch(parts,stickers,materials)
export function hit(parts,x,y,pad){
 let best=-1,score=Infinity
 for(let i=parts.length-1;i>=0;i--){
   const [,u,v,r]=parts[i],dist=Math.hypot(x-u,y-v)
   if(dist>Math.max(pad,r))continue
   const s=dist/Math.min(r,pad*2)
   if(s<score){best=i;score=s}
   if(s<.38)break
 }
 return best
}
// The controls act on exactly one material. Added copies use farthest of
// a few sampled anchors within the original silhouette. Existing work stays
// untouched unless the user explicitly requests a new layout.
export function setAmount(rows,brush,amount,points,reflow=false,rnd=Math.random){
 const [kind,,,r,angle]=brush
 const total=rows.filter(a=>a[0]===kind).length
 if(!Number.isInteger(amount)||amount<0||amount>PATCH_LIMIT-(rows.length-total))throw Error('请填写 0 到 '+(PATCH_LIMIT-(rows.length-total))+' 之间的整数。')
 const keep=reflow?0:amount
 let seen=0
 const next=rows.filter(a=>a[0]!==kind||seen++<keep)
 let remaining=amount-(reflow?0:Math.min(total,amount))
 if(!points.length)throw Error('请先选一片有缺口的翅膀。')
 const spans=[]
 const side=48,cols=21
 function add(a){
   const key=Math.floor(a[1]/side)+cols*Math.floor(a[2]/side)
   ;(spans[key]??=[]).push(a)
 }
 let budget=0,large=0
 for(const a of next){add(a);budget+=a[3]**2;if(a[3]>140)large++}
 if(budget+r*r*remaining>7000000||(r>140&&remaining+large>100))throw Error('拼片面积太大了，调小尺寸或减少数量再排。')
 while(remaining-->0){
   let best=-Infinity,xx,yy
   for(let j=0;j<18;j++){
     const pt=points[Math.floor(rnd()*points.length)],x=pt%960,y=Math.floor(pt/960)
     let gap=128
     const k=Math.floor(y/side)*cols+Math.floor(x/side)
     for(let dy=-cols;dy<=cols;dy+=cols)for(let dx=-1;dx<=1;dx++){
       const list=spans[k+dy+dx]
       if(!list)continue
       for(const a of list)gap=Math.min(gap,Math.sqrt((x-a[1])**2+(y-a[2])**2)-a[3])
     }
     if(gap>best){xx=x;yy=y;best=gap}
   }
   const a=[kind,xx,yy,r,angle,Math.floor(rnd()*1000)]
   add(a);next.push(a)
 }
 return checked(next)
}
