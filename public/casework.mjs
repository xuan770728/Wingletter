// A signed mount is independent of the letter. No personal handwriting or
// signature is ever borrowed from the private back for the front.
export const deep=id=>id==='minuit'||id==='noir'||id==='alba'
export const opening=id=>id==='minuit'?37:deep(id)?120:id.startsWith('salon')?108:44
export function imprint(c,dark,slim=false){
 c.save()
 c.translate(600,slim?1040:959)
 c.rotate(-.026)
 if(slim)c.scale(.8,.74)
 else c.scale(1.18,1.08)
 c.translate(-148,0)
 c.lineCap=c.lineJoin='round'
 const ink=c.createLinearGradient(0,0,292,9)
 const palette=dark?['#c7baaa','#fff3d9','#ad9b8d','#f2e8d5','#c7bba9']:['#82745a','#483c32','#937d62','#71624a','#433928']
 palette.forEach((v,i)=>ink.addColorStop(i/4,v))
 c.strokeStyle=ink
 for(const [d,w] of [
   ['M-9 -7 C4 -22 31 -30 28 -25 C19 -10 7 13 13 15 Q18 17 47 -12 C38 4 36 16 43 13 C64 3 101 -49 78 -35 C62 -25 65 8 85 1',3.4],
   ['M62 9 Q77 1 86 -4 Q71 16 93 7 L109 -3 L99 9 C119 -7 128 -8 119 3 Q111 13 132 6 M90 -11 l3 -3',3.1],
   ['M151 -1 C148 -9 126 6 130 10 Q133 14 153 0 C144 13 124 43 116 34 Q112 28 144 15 C168 6 197 -26 187 -28 C177 -31 145 22 174 8 Q195 -1 188 -5 C182 -9 163 17 193 7 L211 -3',3.0],
   ['M220 -18 Q183 28 218 5 L241 -19 Q201 23 235 6 Q254 -3 247 -5 Q237 -7 234 7 C236 15 257 5 261 -3 L252 10 Q271 -8 274 -3 Q266 4 278 6 L310 2',2.8],
   ['M187 -7 Q223 -13 264 -15 M155 22 Q223 15 274 17',1.35]
 ]){
   c.lineWidth=w
   c.stroke(new Path2D(d))
 }
 c.restore()
}
export function quietReflection(c,frame){
 if(!deep(frame))return
 c.save()
 if(frame==='minuit'){
  c.beginPath();c.rect(37,37,1126,1126);c.clip()
  c.translate(926,27);c.transform(1,-.33,-.08,1,0,0)
  const light=c.createLinearGradient(0,20,80,234)
  light.addColorStop(0,'#94c3ff18');light.addColorStop(1,'#8ac1fc00')
  c.fillStyle=light
  for(let i=0;i<3;i++)for(let j=0;j<2;j++)c.fillRect(i*78,j*108,70,98)
  c.restore();return
 }
 c.beginPath();c.rect(94,94,1012,1012);c.clip()
 c.translate(92,91)
 c.rotate(.068)
 const sky=c.createLinearGradient(0,0,770,50)
 sky.addColorStop(0,'#a6cded0d');sky.addColorStop(.27,'#d3e9ff25');sky.addColorStop(1,'#dfebef00')
 c.fillStyle=sky
 c.transform(1,0,-.46,1,0,0)
 c.fillRect(-10,-26,305,89);c.fillRect(309,-26,508,89)
 c.fillRect(0,73,296,8);c.fillRect(309,73,510,8)
 c.restore()
}
