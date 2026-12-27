// The same printmaker runs in a browser and in the local CLI. All distances
// in the studio are relative to the short side of a 4:5 negative.
import {opening} from './casework.mjs'
function tint(c,x,y,x1,y1,stops){
 const g=c.createLinearGradient(x,y,x1,y1)
 for(const [t,color] of stops)g.addColorStop(t,color)
 c.fillStyle=g
}
function glass(c,edge){
 c.save()
 c.beginPath();c.rect(edge,edge,1000-2*edge,1000-2*edge);c.clip()
 c.globalCompositeOperation='screen'
 // Reflected clerestory. A few off-axis panes disappear in the centre.
 tint(c,145,36,301,500,[[0,'#eff8ff46'],[.47,'#e2f0fc12'],[1,'#bfdcec00']])
 c.save();c.translate(-165,-275);c.transform(1,-.24,-.48,1,0,0)
 for(let j=0;j<4;j++)for(let i=0;i<7;i++)c.fillRect(i*172,j*204,161,193)
 c.restore()
 tint(c,842,910,579,697,[[0,'#f7e2c314'],[1,'#fcfcfc00']])
 c.fillRect(0,0,1000,1000)
 c.strokeStyle='#fff7dd52';c.lineWidth=1.3
 c.strokeRect(edge+1,edge+1,998-2*edge,998-2*edge)
 c.restore()
}
function cast(c,unit,ornate){
 // The contact line hugs the plinth. The deeper penumbra extends away
 // from the daylight, spreading out into the weave of the velvet.
 const p=ornate?25:2
 c.save()
 for(const [x,y,blur,alpha] of [[48,78,87,.39],[29,52,40,.47],[17,30,14,.48],[13,23,5,.52]]){
  c.shadowColor='rgba(41,23,12,'+alpha+')'
  c.shadowOffsetX=unit*x;c.shadowOffsetY=unit*y;c.shadowBlur=unit*blur
  c.fillStyle='#342923';c.fillRect(p,p,1000-2*p,1000-2*p)
 }
 c.restore()
}
function thickness(c,src,ornate){
 const w=src.width
 // Skim the outer timber, so side grain follows the actual chosen frame.
 const p=ornate?21:0,l=1000-p*2
 c.save()
 c.translate(p,p);c.beginPath()
 c.moveTo(0,l-2);c.lineTo(l-2,l-2);c.lineTo(l-2,0);c.lineTo(l,0)
 c.lineTo(l+9,20);c.lineTo(l+9,l+20);c.lineTo(9,l+20);c.lineTo(0,l);c.clip()
 c.fillStyle='#56473e';c.fillRect(0,0,l+10,l+22)
 c.save();c.transform(1,0,.45,1,0,l-2)
 c.drawImage(src,0,w*.972,w,w*.026,0,0,l,23)
 tint(c,0,0,0,23,[[0,'#0b0805bb'],[.32,'#27190f70'],[.75,'#100b09a0'],[1,'#050404e8']])
 c.fillRect(0,0,l,23);c.restore()
 c.save();c.transform(1,20/9,0,1,l-1,-2)
 c.drawImage(src,w*.975,0,w*.023,w,0,0,11,l+3)
 c.fillStyle='#100705a0';c.fillRect(0,0,11,l+3)
 c.restore();c.restore()
}
function finish(c,w,h){
 // Soft lens falloff and very fine monochrome grain. Work in strips so
 // memory does not double on high-DPI phones.
 c.save();c.resetTransform()
 const g=c.createRadialGradient(w*.48,h*.45,w*.31,w*.48,h*.45,w*.86)
 g.addColorStop(0,'#2d1f1900');g.addColorStop(1,'#1b151245')
 c.fillStyle=g;c.fillRect(0,0,w,h)
 let seed=1919
 for(let top=0;top<h;top+=160){
  const block=c.getImageData(0,top,w,Math.min(160,h-top)),d=block.data
  for(let i=0;i<d.length;i+=4){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0
   const n=((seed>>>24)+(seed&255)-255)*.018
   d[i]+=n;d[i+1]+=n;d[i+2]+=n
  }
  c.putImageData(block,0,top)
 }
 c.restore()
}
export function photograph(out,front,silk,{frame='noir',detail=false,evening=false,width=2400}={}){
 const w=out.width=width,h=out.height=detail?width:Math.round(width*1.25)
 const c=out.getContext('2d',{willReadFrequently:true,alpha:false})
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
 c.save()
 if(!detail)c.drawImage(silk,0,0,w,h)
 else{c.fillStyle='#c5bbaa';c.fillRect(0,0,w,h)}
 const unit=w*(detail?1.525:.799)/1000
 c.translate((evening?.513:.49)*w,h*(detail?.607:.494))
 c.scale(unit,unit)
 c.rotate((detail?-3:evening?7:-6.5)*Math.PI/180)
 c.transform(1,.013,evening?.013:-.017,detail?.966:evening?.948:.981,0,0);c.translate(-500,-500)
 if(!detail){
  const ornate=frame.startsWith('salon')
  cast(c,unit,ornate);thickness(c,front,ornate)
 }
 c.drawImage(front,0,0,1000,1000)
 // Soft north light, shared by wood, flowers and glass.
 c.save();const border=frame.startsWith('salon')?31:0
 c.beginPath();c.rect(border,border,1000-2*border,1000-2*border);c.clip()
 if(evening)tint(c,50,0,819,983,[[0,'#c3dbfa32'],[.44,'#26395200'],[.64,'#21335505'],[1,'#070d2247']])
 else tint(c,20,120,1070,810,[[0,'#ffedcd23'],[.39,'#fffaea02'],[.7,'#231d1a02'],[1,'#17100d37']])
 c.fillRect(0,0,1000,1000);c.restore()
 glass(c,opening(frame)/1.2)
 c.restore();finish(c,w,h)
 return out
}
