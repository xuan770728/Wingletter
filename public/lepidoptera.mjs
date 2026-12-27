/**
 * Wingletter / Field plates. Rendered from anatomical sections and pigment
 * recipes. These are original interpretations, not identification aids.
 * No DOM, image assets, fonts or network required. See butterflies.md.
 */
const colors = {
 k:'#18151d', d:'#192943', n:'#5c3729', e:'#896344', h:'#ac5428',
 w:'#fffdf0', c:'#fee7a7', y:'#ffdb31', o:'#f58821', f:'#ffb340',
 r:'#d8311e', z:'#f36876', t:'#b68e59', p:'#6242a6', v:'#9a84d8',
 s:'#2245aa', b:'#0b92e8', a:'#19d2df', i:'#a7dbf0', x:'#cad1da',
 g:'#0bac71', l:'#abcf59', j:'#567747', m:'#a7eed3', u:'#f1f7ee59',
 q:'#413438', R:'#902235', T:'#dbb881', B:'#335b8c', P:'#493763',
 Y:'#eeed7d', L:'#ebf3c7', O:'#e45a14', G:'#146566', J:'#727a65'
};
const families = {P:'凤蝶科',N:'蛱蝶科',W:'粉蝶科',L:'灰蝶科',R:'蚬蝶科',H:'弄蝶科'};
const regions = {
 ea:'东亚',sa:'南亚',se:'东南亚',az:'亚洲热带',id:'印度尼西亚',
 af:'非洲南部',afm:'非洲热带',oc:'澳大利亚',pg:'新几内亚岛',
 eu:'欧洲',pa:'欧亚大陆',na:'北美洲',ca:'中美洲',am:'美洲',ne:'美洲热带',so:'南美洲',
 ww:'多洲分布',me:'地中海沿岸'
};
// Forewing crown: leading corner y, apex x/y, distal arc controls,
// outer junction x, leading bow, distal fluting. Hindwing: spread,
// depth, fluting, tail length, secondary tail. Distances in plate units.
const forms = {
 sail:[-311,435,-267,475,-223,386,-59,318,80,4,1,1,15,128,0],
 sword:[-342,439,-309,463,-294,378,-35,306,67,4,.95,.90,13,190,0],
 swallow:[-302,443,-236,482,-184,388,-46,313,93,6,1,1,18,114,0],
 club:[-325,438,-274,465,-242,367,-72,298,79,8,1,1,21,78,0],
 wave:[-324,442,-256,482,-185,398,-42,303,95,9,1.04,1.05,13,0,0],
 bird:[-342,437,-308,494,-271,337,-70,272,85,3,.92,1.09,12,0,0],
 ivory:[-267,435,-217,495,-119,410,-10,317,99,3,1.04,1,4,0,0],
 milk:[-275,435,-199,492,-116,431,-19,329,98,2,1.07,1,5,0,0],
 lemon:[-338,443,-325,419,-210,417,-21,295,88,6,1,.99,7,32,0],
 tip:[-295,447,-255,485,-207,427,4,316,98,2,1,1,4,0,0],
 white:[-283,426,-184,483,-127,435,15,303,112,2,1.02,.98,3,0,0],
 yellow:[-276,437,-235,466,-161,400,-2,299,85,2,1.01,.96,3,0,0],
 jewel:[-266,423,-170,484,-91,400,11,322,130,2,1.07,1,5,0,0],
 hair:[-277,435,-212,479,-140,418,8,327,105,4,1.02,1,6,65,37],
 blue:[-273,421,-159,490,-61,401,20,327,132,1,1.06,1,3,0,0],
 admiral:[-299,449,-227,452,-108,396,-16,318,113,8,1.02,1.06,11,0,0],
 maple:[-310,444,-298,423,-162,392,40,328,113,27,1,1.01,24,15,8],
 beak:[-368,445,-342,418,-229,351,-45,295,50,4,.95,1,6,63,0],
 royal:[-313,443,-259,475,-182,362,-14,309,114,6,.94,.98,9,83,60],
 nymph:[-287,436,-208,482,-137,423,3,312,115,8,1.02,1.05,10,0,0],
 satyr:[-298,430,-190,473,-104,424,11,336,98,4,1.12,1.03,9,0,0],
 owl:[-323,429,-215,486,-127,415,2,343,113,12,1.10,1.1,13,0,0],
 long:[-318,435,-263,489,-215,350,-27,245,52,2,.86,.9,5,0,0],
 map:[-319,441,-251,465,-195,398,23,335,91,7,1.02,1,7,123,21],
 dart:[-343,448,-256,407,-200,291,14,276,58,1,.86,.83,5,0,0],
 metal:[-309,440,-254,457,-154,392,16,322,103,11,1.02,1,14,36,0]
};
const pi=Math.PI, tau=2*pi, clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
function seedFor(key) {
 let seed = 37;
 for(let i=0;i<key.length;i++)seed=(Math.imul(seed,33)+key.charCodeAt(i))>>>0;
 return ()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
}
const bez=(a,b,c,d,t)=>a*(1-t)**3+3*b*t*(1-t)**2+3*c*t*t*(1-t)+d*t**3;
const stops=(g,colors)=>{colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g};
const mix=(a,b,t)=>a+(b-a)*t;
function line(c,pts,col,width,loop=false) {
 c.beginPath(); c.moveTo(...pts[0]);
 for(let i=1;i<pts.length;i++) c.lineTo(...pts[i]);
 if(loop){c.closePath();c.fillStyle=col;c.fill()}
 else{c.strokeStyle=col;c.lineWidth=width;c.stroke()}
}
function oval(c,x,y,rx,ry,color,a=0){
 c.beginPath();c.ellipse(x,y,rx,ry,a,0,tau);c.fillStyle=color;c.fill()
}
function bend(c,a,b,d,e,color,width){
 c.beginPath();c.moveTo(...a);c.bezierCurveTo(...b,...d,...e);
 c.strokeStyle=color;c.lineWidth=width;c.stroke()
}
function wingSurface(form,rng,hind) {
 const [cy,tipX,tipY,bx,by,cx,dy,lower,bow,indent,spread,depth,crimp,tail,second]=forms[form];
 const root=hind?15:13;
 const apex=tipX+(rng()-.5)*7, endY=tipY+(rng()-.5)*17;
 const span=lower+(rng()-.5)*17, taper=spread+(rng()-.5)*.053;
 const height=depth+(rng()-.5)*.056,arms=hind?9:8;
 const lobes=crimp*(.79+.4*rng()), teeth=indent*(.79+.4*rng());
 const nV=5+rng(),convex=bow+(rng()-.5)*22;
 const contour=(u,v,fringe=false)=>{
   const t=v/100, s=hind?u/100:Math.min(1,u/100);
   const scallop=fringe?Math.sin(pi*arms*t)**2:0;
   if(!hind){
     const X=bez(apex,bx,cx,span,t)-teeth*scallop;
     const Y=bez(endY,by,dy,34,t)-teeth*.32*scallop;
     const mid=4*s*(1-s),outer=Math.max(0,(1-t));
     return [
       mix(root,X,s)+mid*outer*10,
       mix(-13,Y,s)-mid*(convex*outer**1.65+13)-mid*(endY-cy)*outer**3*.23
     ];
   }
   const a=t<=.52?t/.52:(t-.52)/.48;
   const X=t<=.52?bez(span-18,395*taper,404*taper,248*taper,a):bez(248*taper,89*taper,49,24,a);
   const Y=t<=.52?bez(-6,59,237*height,322*height,a):bez(322*height,397*height,306*height,128,a);
   const tailPeak=(count,focus,h)=>count?count*Math.exp(-Math.pow((v-focus)/h,2)):0;
   const spike=fringe?tailPeak(tail,55,form==='hair'?1.4:2.72)+tailPeak(second,71,form==='hair'?1.4:2.35):0;
   const d=scallop*lobes;
   return [mix(root,X,s)-Math.cos(t*1.8)*d+(v<63?.67:.04)*spike,
     mix(-22,Y,s)+s*(spike-Math.sin(t*2.7)*d)-Math.sin(s*pi)*nV];
 };
 const path=[];
 for(let i=0;i<50;i++)path.push(contour(i*2,0));
 for(let i=0;i<=300;i++)path.push(contour(100,i/3,true));
 for(let i=50;i>=0;i--)path.push(contour(i*2,100));
 return {at:contour,path,arms};
}

// Recipe key. Each motif starts with its operation and pigment, followed
// by comma-separated coordinates. u follows the veins from base to edge,
// v runs along the scalloped margin. Tapered marks follow the wing surface.
function pigments(c,rng,surf,pattern,hind){
 const {at,path,arms}=surf;
 const [tone,...motifs]=pattern.split(' ');
 const col=colors[tone[0]], vein=Number(tone.slice(1)||1);
 const base=at(3,39),end=at(93,45);
 c.save();
 // Wing membrane, then add pigments within the outline.
 line(c,path,col,1,true);
 c.clip();
 const strip=(pigment,u0,u1,width,from=0,to=100,endWidth=width)=>{
   const points=[],back=[];
   for(let i=0;i<=19;i++){
     const s=i/19, v=mix(from,to,s);
     const center=mix(u0,u1,s),dz=mix(width,endWidth,s)*.5;
     points.push(at(center-dz,v));back.push(at(center+dz,v));
   }
   line(c,points.concat(back.reverse()),pigment,0,true);
 };
 const sect=(color,u,a,w,h,angle=0)=>{
   const [x,y]=at(u,a),[x0,y0]=at(1,a);
   oval(c,x,y,w,h,color,Math.atan2(y-y0,x-x0)+angle);
 };
 const ocellus=(color,u,v,r,style=0)=>{
   const [x,y]=at(u,v);
   c.save();c.translate(x,y);c.rotate(.28);
   const shade=style===1?'#feead4':style===2?'#ba7d36':'#21151a';
   oval(c,0,0,r*1.1,r*1.025,shade);
   oval(c,0,0,r,.95*r,color);
   oval(c,1,1,.78*r,.73*r,'#191423');
   if(style===1) oval(c,1,0,.53*r,.55*r,'#e2452f');
   else {
     oval(c,-r*.08,r*.19,r*.51,r*.4,style===2?'#4674b0':'#8588d5');
     oval(c,0,r*.04,r*.52,r*.41,'#1b1624');
   }
   oval(c,-r*.15,-r*.12,.092*r,.17*r,'#fffaf1',.23);
   if(r>23)oval(c,.11*r,-.24*r,.046*r,.072*r,'#e6f5ff');
   c.restore();
 };
 for(const code of motifs){
   if(!code)continue;
   const op=code[0],pigment=colors[code[1]];
   const [a=0,b=0,d=0,e=0,f=0,g=0,h=0]=code.slice(2).split(',').map(Number);
   switch(op){
    case 'M': strip(pigment,101,101,2*a+2,0,100,2*(b||a)+2);break; // margin
    case 'B': strip(pigment,a,b,d,e,f||100,g||d);break; // oblique band
    case 'A': strip(pigment,100,100,2*a,0,b||78,0);break; // apical cap
    case 'P': sect(pigment,a,b,d,e,f/57.296);break;
    case 'O': ocellus(pigment,a,b,d,e);break;
    case 'V': { // dark tapering tiger bars
      for(let i=0;i<d;i++){
        const u=mix(a,b,i/Math.max(1,d-1)),long=e*(i%2?.68:1)*(rng()*.18+.91);
        strip(pigment,u,u+f,g||8,0,long,.1)
      }
      break
    }
    case 'S': case 'C': case 'E': case 'X': { // spot, chevron, eyespot and streak rows
      for(let i=0;i<d;i++){
        const r=mix(e,f||100,(i+.5)/d);
        const u=a+Math.sin(i*1.7)*h;
        const size=b*(.8+.3*rng());
        if(op==='S')sect(pigment,u,r,size,g||size*.86);
        if(op==='E')ocellus(pigment,u,r,size,2);
        if(op==='X') {
          const v1=r-(f-e||100)/d*.37,v2=r+(f-e||100)/d*.37;
          line(c,[at(u-size,v1+.5),at(u+size*.75,v1),at(u+size,v1+(v2-v1)*.45),
            at(u+size*.84,v2-.3),at(u-size*.74,v2),at(u-size,r)],pigment,0,true)
        }
        if(op==='C'){
          const half=((f||100)-e)/d*.43;
          line(c,[at(u-b*.6,r-half),at(u,r),at(u-b*.6,r+half),
            at(u+b*.24,r+half),at(u+b*.62,r),at(u+b*.24,r-half)],pigment,0,true)
        }
      }
      break
    }
    case 'F': { // irregular broken spots confined to a band
      for(let i=0;i<d;i++){
        const radius=e*(rng()*.86+.36);
        sect(pigment,mix(a,b,rng()),mix(f,g||100,rng()),radius,radius*(.49+rng()*.68),rng())
      }break
    }
    case 'Z': { // irregular transverse chequer
      for(let j=0;j<b;j++) {
        const pts=[];for(let i=0;i<=2*d;i++)pts.push(at(a+j*e+(i%2?f:-f)+rng()*2,i*50/d));
        line(c,pts,pigment,g||3)
      }break
    }
   }
 }
 // A fine closed discal cell splits into the marginal veins.
 const ink=vein>4?'#221920da':vein>2?'#1f1420a1':'#23172163';
 if(vein>0) {
   const fork=hind?36:42;
   const roots=[20,25,30,36,42,49,60,66,73,79];
   for(let i=0;i<=arms;i++){
     const v=i*100/arms, vv=roots[i];
     let ridge=[at(fork,vv),at(61,v*.65+vv*.35),at(84,v),at(104,v)];
     if(i===0||i===arms||i===1||i===arms-1)ridge=[at(0,v),at(25,v),at(70,v),at(104,v)];
     if(i>0&&i<arms) {
        c.save();c.translate(.55,-.92);bend(c,...ridge,'#fdf0be3f',vein+1.2);c.restore()
     }
     bend(c,...ridge,ink,vein*.74+1);
   }
   line(c,[at(0,20),at(fork,20),at(fork+3,38),at(fork-3,56),at(fork,74),at(0,68)],ink,vein*.67+.68);
 }
 const glaze=stops(c.createLinearGradient(base[0],base[1],end[0],end[1]),
 ['#130b10cb','#2112196a','#311e2611','#fff9ec24','#483b4918','#00000738']);
 c.fillStyle=glaze;c.fillRect(-50,-450,580,1060);
 const large=c.canvas.width>260;
 if(large){
   // A shallow pleat on each side of a vein catches the light.
   for(let j=1;j<arms;j++){
     const t=j*100/arms,[x,y]=at(75,t-4),[x2,y2]=at(75,t+4);
     const sheen=stops(c.createLinearGradient(x,y,x2,y2),
        ['#11131e00','#13132116','#3c30221f','#ffeab415','#fff5d800']);
     strip(sheen,73,73,68,t-5,t+5);
   }
 }
 for(let i=0;i<(large?290:32);i++){
  const v=rng()*100,u=rng()*84;
   line(c,[at(u,v),at(u+rng()*24,v+.5)],rng()>.5?'#13090f23':'#fff9ee20',rng()+.4)
 }
 c.restore();
 line(c,path,'#160f16ba',2.1);
 const bristles=large?175:37;
 for(let i=0;i<=bristles;i++){
   const v=i*100/bristles,[x,y]=at(100,v,true);
   line(c,[[x,y],[x+((hind?1:2)+rng()*2.5)*Math.cos(v*.015),y+2*rng()]],rng()<.6?'#271a18a0':'#fff3d290',1)
 }
}

function body(c,rng,type,bodyPigment) {
 const thick=type==='dart'?1.22:type==='long'? .78:1;
 c.save();c.scale(thick,thick);
 const edge='#19121a',dark='#1d1414',hue=colors[bodyPigment]||'#654d3a';
 for(const side of [-1,1]){
   c.save();c.scale(side,1);
   const tx=type==='long'?169:117,ty=type==='dart'?-219:-292;
   bend(c,[7,-81],[23,-138],[tx*.62,ty+74],[tx,ty],'#2a1c19',2.52);
   oval(c,tx,ty,5,20,edge,.52);
   oval(c,tx+2,ty-7,1.3,5,'#c9ae7e',.5);
   c.restore();
 }
 const graded=stops(c.createLinearGradient(-25,0,26,0),[edge,hue,'#2b2220',edge]);
 oval(c,0,105,20,136,graded);
 for(let y=60;y<222;y+=19) {
   const r=20*Math.sqrt(1-((y-105)/136)**2);
   bend(c,[-r,y],[-r*.5,y+8],[r*.5,y+8],[r,y],edge,4);
   bend(c,[-r,y-2],[-r*.5,y+5],[r*.5,y+5],[r,y-2],'#fce3ae4d',2)
 }
 oval(c,0,-11,32,70,graded);oval(c,0,-80,25,24,edge);
 oval(c,-18,-79,10,13,'#342823');oval(c,18,-79,10,13,'#372c28');
 oval(c,-21,-82,3,4,'#ada284');oval(c,15,-81,2.5,3.5,'#998f8c');
 for(let j=0;j<136;j++){
   const x=rng()*55-27.5,y=rng()*107-75;
   line(c,[[x,y],[x*1.35,y+25*rng()]],rng()<.33?'#d4ba8966':dark,.4+rng()*1.45)
 }
 c.restore()
}

// On opaque areas, vary the samples along the outline and give each scale a
// glint. Works on the fresh tile only. Respects callers using scaled contexts.
function scales(ctx,rng,size){
 const side=Math.round(size);
 if(side<60||side>1550||ctx.canvas.width!==side||ctx.canvas.height!==side)return;
 const img=ctx.getImageData(0,0,side,side),original=img.data.slice(),data=img.data;
 const shift=Math.max(.5,size/390);
 // A low-frequency turbulence field breaks up ruler-straight edges at
 // larger resolutions. Keep the contours and transparency unchanged.
 const N=128, jitter=Float32Array.from({length:N*N},()=>rng()-.5);
 const step=N/side,strength=side>260?side/152:0;
 for(let i=0;i<data.length;i+=4){
   if(!original[i+3]) continue;
   let a=shift*(rng()-.5),b=shift*(rng()-.5);
   if(strength){
     const u=(i/4%side)*step,v=Math.floor(i/4/side)*step;
     const j=Math.floor(u)+N*Math.floor(v),x=u%1,y=v%1;
     const q=(j+6779)&16383;
     a+=strength*mix(mix(jitter[j],jitter[(j+1)&16383],x),mix(jitter[(j+N)&16383],jitter[(j+N+1)&16383],x),y);
     b+=strength*mix(mix(jitter[q],jitter[(q+1)&16383],x),mix(jitter[(q+N)&16383],jitter[(q+N+1)&16383],x),y);
   }
   const index=i+4*(Math.round(a)+side*Math.round(b));
   const al=original[index+3]?index:i;
   const glow=(rng()+rng()-1)*(31+original[i+1]*.053);
   for(let k=0;k<3;k++) data[i+k]=original[al+k]+glow;
 }
 ctx.putImageData(img,0,0)
}

const recipes = new Map();
export const butterflyCatalog = {};
export function drawButterfly(c,key,size) {
 const spec=recipes.get(key);
 if (!spec||!Number.isFinite(size)||size<=0) return;
 const [form,fore,hind,bodyPigment]=spec;
 c.save();
 try {
   c.scale(size/960,size/960);c.translate(480,416);
   c.lineCap=c.lineJoin='round';
   const geom=seedFor(key+'shape');
   const lower=wingSurface(form,geom,true),upper=wingSurface(form,geom,false);
   for(const sign of [-1,1]){
     c.save();c.scale(sign,1);
     const spr=seedFor(key+'pattern');
     pigments(c,spr,lower,hind,true);
     pigments(c,seedFor(key+'forewing'),upper,fore,false);
     c.restore()
   }
   body(c,seedFor(key+'body'),form,bodyPigment);
 } finally {c.restore()}
 scales(c,seedFor(key+'texture'),size);
}

// Scientific name · Chinese display name · locality · form · search terms ·
// forewing / hindwing colour recipes · abdomen. Region is representative,
// not an attempted species range. Taxonomic references in butterflies.md.
function plates(family,lines){
 for(const row of lines.trim().split('\n')){
   const [latin,name,region,form,search,fore,hind,abdomen]=row.trim().split('|');
   const key='b_'+latin.toLowerCase().replaceAll(' ','_');
   butterflyCatalog[key]=[name,regions[region],families[family],latin,search];
   recipes.set(key,[form,fore,hind,abdomen]);
 }
}

plates('P',`
Papilio xuthus|柑橘凤蝶|ea|sail|浅黄 黑 虎纹|c6 Mk19 Vk24,81,5,72,8,9 Sc91,9,8|c6 Mk25 Bs82,82,11 Cc95,7,9 Or82,74,32|y
Papilio demoleus|达摩凤蝶|sa|wave|黑 奶黄 棋斑|k3 Xc60,10,7,12,100,0,6 Sc85,15,8 Sc35,12,5|k4 Bc48,47,32 Sc87,13,8 Or82,76,27 Oi79,11,22|c
Papilio helenus|玉斑凤蝶|ea|swallow|黑 白玉 红|k3 Sq86,9,8|k2 Bw63,45,25,4,48,16 Cr86,7,5,42,92 Or81,70,27
Papilio polytes|玉带凤蝶|se|sail|黑 白绶带|k2 Sw91,7,8,9,100|k3 Xw60,12,7,5,79,0,0 Cr88,6,6,36,89 Or83,76,20
Papilio memnon|美凤蝶|se|wave|黑 蓝雾|k3 Xd52,26,8,5,100 Si95,5,7|k6 Bb47,50,68 Ms15 Sk84,9,9 Or82,77,20
Papilio paris|巴黎翠凤蝶|se|sail|孔雀蓝 绿 黑|k1 BG54,72,31 Fg12,95,74,3|k1 Pg63,39,91,56 Pb66,39,75,43 Cg90,5,8 Or85,76,22
Papilio bianor|碧凤蝶|ea|swallow|石绿 紫红|G3 Mk22 Bk44,49,22 Fg5,96,85,3|G3 Mk34 Pp72,49,60,121,75 Cz86,9,7,17,89 Or81,72,24
Papilio clytia|斑凤蝶|sa|wave|深褐 白点|q1 Sw85,10,9 Sw95,5,13 Pw62,44,29,14|q3 Xw62,10,10,6,95 Sc92,6,11 Co82,7,7,8,96
Papilio agestor|褐斑凤蝶|ea|milk|白 黑 茶|k2 Xw39,23,6,5,99 Xw76,12,7,0,95 Sw94,5,8|T7 Mn27 Sc87,12,8 Bo80,81,20,15,87|t
Graphium agamemnon|统帅青凤蝶|se|club|苹果绿 黑 豆斑|k2 Sm26,14,4 Sm51,17,6,8,95,12,8 Sm76,16,7,0,100,10,4 Sg93,6,8|k2 Xm49,15,6,2,83 Sg77,13,7 Sm92,5,9
Graphium sarpedon|青凤蝶|se|wave|青蓝 宽带|k3 Ba71,46,14,0,100,25|k3 Ba43,28,25,0,86,14 Ca89,5,8
Graphium cloanthus|宽带青凤蝶|ea|sword|青绿 玻璃|k3 Bm79,46,19,4,100,32 Sm91,5,8|k2 Bm47,22,35,0,80 Cm84,6,8 Sm93,6,8
Graphium doson|木兰青凤蝶|sa|wave|湖蓝 斑列|k3 Si90,7,9 Xi57,12,7,5,98,0,8 Pi31,31,44,12|k2 Xi48,13,6,6,85 Si84,11,8
Graphium antiphates|绿凤蝶|se|sword|乳白 黑纹|w3 Vk29,92,5,70,3,8 Mk8|L2 Mk15 Vj27,73,4,62,12,5 Cw92,6,9 Or79,74,18
Graphium weiskei|紫斑青凤蝶|pg|sword|紫罗兰 青绿|k3 Xv51,15,6,8,94 Sm80,16,6,0,99,9,6 Sv94,6,8|k2 Bm59,24,18 Xv62,9,6,8,82 Cv89,5,8
Troides helena|裳凤蝶|se|bird|金黄 玄黑|k3 Xq56,29,9|y7 Mk21 Sk76,15,8,4,93 Bk20,38,22,67,100|y
Troides aeacus|金裳凤蝶|ea|bird|金黄 斑缘|q3 Xk51,32,8 Xx55,22,6,36,97|y6 Mk17 Sk77,17,7 Ck83,7,8 Bk31,13,24,60,100|y
Papilio blumei|碧带凤蝶|id|sword|翠绿 青蓝|k2 Bg72,52,20 Ba70,58,6,10,92|k2 Bg58,49,23 Pa58,20,37,48 Ca88,5,9 Or84,73,21
Papilio ulysses|尤利西斯凤蝶|oc|swallow|电光蓝 黑|b2 Mk22 As54,49 Bk27,8,9,0,55|b3 Mk36 Bs62,61,11 Cb87,5,7,9,84
Ornithoptera euphorion|凯恩斯鸟翼蝶|oc|bird|绿 黑 黄|k1 Bg73,67,17,0,96 Pg43,23,111,30 Pg39,83,92,24|g3 Mk13 Sk71,26,5,4,85 Py75,53,14,16|y
Ornithoptera richmondia|里士满鸟翼蝶|oc|bird|绿 丝带|k1 Pg53,14,160,26 Pg56,91,138,28 Sg86,9,7|g2 Mk19 Sk63,23,5,7,82 Sy86,10,5,14,87|y
Cressida cressida|红斑绢凤蝶|oc|ivory|白 黑 红|w6 Mk29 Ak62,57 Bk33,21,12|k2 Pw44,28,64,77 Sr76,25,6,22,92|r
Papilio aegeus|果园凤蝶|oc|wave|黑 白玉|k2 Xw75,5,6,5,76|k2 Bw44,54,29,0,66 Oi80,69,27 Pr74,79,29,16
Papilio anactus|澳洲格斑凤蝶|oc|milk|黑 白 红蓝|k4 Xw38,22,6 Xw74,13,6 Sw93,6,9|w5 Mk33 Cr88,7,8 Si74,17,7,4,92
Papilio dardanus|非洲多型凤蝶|af|sail|淡黄 黑 边带|c2 Ak54,80 Mk13 Pk59,20,29,13|c2 Mk16 Cc93,6,9 Pk86,78,33,27|c
Papilio nireus|非洲绿带凤蝶|af|tip|黑 孔雀绿|k1 Ba77,53,12 Sa89,8,3,0,36|k2 Bg58,53,15 Ba56,46,5,0,58 Ca86,4,8
Papilio demodocus|非洲柑橘凤蝶|af|ivory|乳黄 黑 点斑|k3 Xc52,13,6,8,96,0,4 Sc81,12,7 Sc94,5,10 Pc32,29,30,12|k3 Bc45,51,27 Cc90,10,7,4,90 Ob69,15,25 Or82,73,31
Graphium antheus|非洲条剑凤蝶|af|sword|黑 白 虎纹|L3 Vk24,92,7,83,5,6 Mk12|L5 Mk16 Bk29,51,8 Ck76,5,9 Or77,72,21
Papilio glaucus|东部虎凤蝶|na|swallow|虎纹 黄 黑|y2 Mk18 Vk19,76,4,92,6,10 Sy91,11,8|y2 Mk26 Cy92,8,8 Bb81,84,7 Or85,76,24
Papilio polyxenes|北美黑凤蝶|na|sail|黑 黄 蓝|k1 Xc67,7,8,4,97 Sy90,10,8|k2 Xy64,9,7,7,86 Bb78,79,9 Sy92,9,8 Or85,73,23
Papilio troilus|北美香木凤蝶|na|swallow|黑 薄荷绿|k2 Sm88,11,8 So92,6,2,84,100|k2 BG58,63,38 Cm89,8,8 Po65,11,23,18 Or84,78,18
Papilio cresphontes|北美巨凤蝶|na|sail|黑 黄交带|k2 By89,15,14 Xy76,9,8,12,96|k2 By33,67,14 Xy75,9,7,7,81 Sy91,7,8 Or82,81,18
Battus philenor|管藤凤蝶|na|club|黑 靛蓝 银点|k1 Sx85,8,8|G2 Mk22 Bs55,82,27 Sx84,12,7,12,92
Parides sesostris|绿斑美凤蝶|ne|tip|墨绿 红 黑|k1 Pg41,51,84,54 Pl41,46,57,26|k1 Xr66,10,5,25,87,0,7
Parides iphidamas|红带美凤蝶|ca|wave|薄荷绿 白 红|k2 Pg52,42,60,83 Pw61,35,32,24|k2 Br62,68,21,13,84,16 Sr81,7,7,16,78
Papilio anchisiades|红斑美洲凤蝶|ne|ivory|红粉 黑|k1 Pq48,25,99,38|k3 Xz63,16,5,18,81 Sr90,5,6,33,97
`)

plates('W',`
Eurema hecabe|宽边黄粉蝶|az|yellow|嫩黄 黑|y1 Mk17,11 Ak27,60 Py81,46,35,46|y1 Mk7,13 Cy94,7,9|y
Delias hyparete|优越斑粉蝶|se|tip|白 黑 红 黄|w5 Mk25,8 Ak44,60 Xw80,8,5,6,61|w6 Mk27,35 Py35,33,93,82 Xr82,9,8,5,93 Xy85,7,3,8,42|w
Delias pasithoe|报喜斑粉蝶|ea|tip|黑 黄 玫红|k1 Xx42,20,7 Xw79,7,5,5,69|k3 Xy40,22,6,0,70 Xw77,9,4,0,46 Pr65,68,63,71,12 Sr85,8,4,49,89|x
Delias belladonna|艳妇斑粉蝶|sa|white|黑 乳白 黄 斑纹|k2 Xw40,19,6,6,96 Xw72,8,8,1,100,0,6 Sw90,9,9|k3 Xw46,19,7,6,95 Xy51,25,2,73,96 Sw83,15,9|w
Hebomoia glaucippe|鹤顶粉蝶|se|tip|橙红 白 黑|w2 Ak54,87 Ao44,75 Mk6,1 Sk87,12,5,5,72 Pk60,22,17,10|w1 Sq95,5,7,20,92|w
Leptosia nina|纤粉蝶|az|white|白 黑点|w1 Aq23,47 Pk61,43,33,23,-18|w1 Fx21,94,154,3|w
Appias lyncida|灵奇尖粉蝶|se|tip|黑白 棋盘|w2 Ak45,82 Mk17,6 Xw77,9,6,6,70,0,4|w2 Mk35,26 Cw70,7,8,4,91|x
Cepora nerissa|黑脉园粉蝶|az|yellow|乳白 黑脉|w6 Mk17 Ak37,60 Sw81,17,6,7,84,22|L5 Mk13,19 Cw84,11,9|x
Catopsilia pomona|迁粉蝶|az|tip|柠檬黄 白|L1 My3 Aq15,56 Py28,53,132,66 Pn53,31,9,10|Y1 Pc57,33,10,8|y
Colias erate|斑缘豆粉蝶|ea|yellow|黄 黑缘 银斑|y2 Mk21,13 Pk52,26,23,17|y2 Mk14 Po48,38,21,16 Pw47,38,12,11|y
Pieris brassicae|欧洲粉蝶|eu|white|白 黑翅尖|w1 Ak33,86 Fq63,91,53,3,8,43 Pq65,42,25,17 Pk61,78,23,15|w1 Pq84,12,29,22 Fx18,87,154,3|x
Pieris rapae|菜粉蝶|ww|white|白 灰 黑点|w1 Aq23,58 Fq69,94,72,2,0,44 Pk64,48,18,19|w1 Pq82,8,23,16|w
Pieris napi|暗脉粉蝶|pa|yellow|白 青灰脉|w3 Aq25,41 Pq60,41,18,15 Mq8,1 Cw91,10,9|L6 Fx13,93,143,4|x
Gonepteryx rhamni|鼠李钩粉蝶|pa|lemon|柠檬黄 点橙|Y1 Po54,33,15,10 Mh1|Y1 Po50,48,19,18 Mh1|Y
Aporia crataegi|绢粉蝶|pa|ivory|白 黑脉|w6 Mk2|w6 Mk2|x
Anthocharis cardamines|红襟粉蝶|eu|white|纯白 橘红翅尖|w1 AO59,78 Pk51,32,14,17 Mq6,1|w1 FJ13,87,57,9|w
Colias croceus|橙黄豆粉蝶|me|yellow|橘黄 黑缘|f2 Mk23,13 Pk55,27,20,13 Xy86,6,4,6,70|f1 Mk20 PO46,38,27,20 PO57,26,9,9|o
Colias eurytheme|北美橙豆粉蝶|na|yellow|黄 橙 紫|o2 My29,20 Mk21,16 Pk53,31,23,15 Sy91,8,6,2,96|f2 Mk16 Po45,37,30,23 Ph44,37,16,13|y
Zerene cesonia|犬面粉蝶|na|tip|黑 黄 犬面|y1 Ak48,100 Mk19 Py68,28,68,49 Py74,53,31,28 Pk54,33,16,16|y1 Mk23,11 Cy85,9,8 Po52,41,12,11|y
Phoebis sennae|美洲无云粉蝶|am|tip|明黄|y1 Pq54,27,8,4|Y1 Fy9,80,86,9|y
Phoebis philea|美洲橙翅粉蝶|ne|tip|橙 黄 橙带|y1 Bo43,63,9,7,81,22|y1 Mo12,38|y
Colotis danae|非洲朱顶粉蝶|af|yellow|珊瑚红 白|w1 Ak48,70 Ar38,51 Mk6,3 Pq48,31,14,11|w2 Sk94,9,8|w
Colotis auxo|非洲金顶粉蝶|af|yellow|黄 橙褐|Y1 Ak45,60 Ao35,52 Pk53,30,18,16 Mq9,4|Y1 Mq4 Sq94,11,8|Y
Belenois aurota|褐脉粉蝶|afm|white|白 黑褐|w3 Aq42,93 Pq51,26,29,14 Xw78,9,5,4,59|w4 Mq16,8 Cw88,5,8,3,88|x
Mylothris agathina|非洲点缘粉蝶|af|ivory|白 黑点 姜黄|w2 Aq26,37 Po21,29,82,45 Sk93,15,6,20,100|w2 Sk92,15,8|w
Delias nigrina|澳洲红带斑粉蝶|oc|milk|灰白 黑 红带|q4 Xw48,23,7 Xw80,8,5,6,69|q4 Xw41,20,7 Br71,72,12,9,93 Py34,87,53,27|x
Delias aganippe|澳洲林粉蝶|oc|ivory|乳白 红斑 黑缘|w3 Mk25,17 Xw85,9,7 Pk49,29,22,14|w5 Mk25 Xr89,6,7,7,89 Pk53,32,42,21 Po42,84,50,24|w
`)

plates('L',`
Curetis acuta|尖翅银灰蝶|ea|jewel|赤铜 黑|O1 Mk26 Ak43,60|o1 Mk26,17 Mo6 Sq93,11,7,24,99|O
Rapala manea|麻燕灰蝶|se|hair|石板蓝 灰|B2 Mk9,23 Aq25,49|B2 Mk13 Cx94,5,10 Po80,73,26,22 Pk83,71,19,18|B
Tajuria cippus|双尾灰蝶|sa|hair|天蓝 白 黑|i2 Ak42,69 Mk10|i2 Mk9 Sk87,11,5,29,76 Po81,68,30,16 Ok83,52,17|i
Spindasis lohita|银线灰蝶|se|hair|牙白 银 朱红|c1 Zh27,5,5,14,3,24 Zx27,5,5,14,3,10 Mh5|c1 Zh25,6,7,12,3,22 Zx25,6,7,12,3,9 Mo11 Po81,70,35,39 Sk90,16,2,46,73|h
Jamides bochus|雅灰蝶|az|hair|宝蓝 玄黑|s2 Mk31,15 Ak44,54 Ba52,49,16|s2 Mk20 Bi86,90,3 Sa85,10,5,23,79|s
Lampides boeticus|亮灰蝶|ww|hair|淡紫 朱橙眼|v2 Mq19,7 Fp9,78,67,4|v2 Mq11 Bx89,88,4 Co85,5,6,28,93 Eo84,17,2,43,71|P
Thecla betulae|桦树线灰蝶|pa|hair|褐 橙斑|q1 Po64,46,51,63 Pq49,36,25,48|e2 Mq20 Po84,65,43,28 Cc84,5,4,37,88|e
Callophrys rubi|绿灰蝶|pa|jewel|苹果绿 白纹|g1 Fj12,91,188,7 Mq3|j1 Fg9,90,201,6 Sw69,5,7,11,89 Mq3|j
Lycaena phlaeas|小红灰蝶|ww|jewel|橙红 棕黑|o1 Mk20 Sk64,19,6,3,94,17,6 Pk39,26,26,16 Pk36,49,13,14|q1 Bo78,83,16 Cq67,6,9 Si60,9,6 Sk90,12,7|O
Lycaena dispar|橙灰蝶|pa|jewel|赤橙 黑缘|O1 Mq10 Pk47,31,16,6|o1 Mq14 Sq84,9,7|o
Polyommatus icarus|普通蓝灰蝶|pa|blue|薰衣草蓝 白边|v2 Bs38,55,38 Mq7 Mw3|v2 Bs44,48,49 Mq7 Mw4|p
Glaucopsyche lygdamus|北美银蓝灰蝶|na|blue|银蓝 黑边|i1 Bb38,46,37 Mk10,16 Mx2|i1 Bb35,40,26 Mk12 Cx94,3,9|i
Lycaena helloides|北美紫铜灰蝶|na|jewel|紫 铜橙 斑纹|P1 Bo39,57,43 Sk64,16,6,0,100,12,7 Pq39,29,21,16|P1 Co88,11,8 Sb78,9,8 St60,8,3,4,59|p
`)

plates('R',`
Zemeros flegyas|波蚬蝶|se|metal|赭橙 银斑|e1 Mh13 Zq28,4,8,16,3,8 Sw36,9,4 Sw54,8,6 Sw71,11,8 Sw87,7,9|h1 Zq30,4,8,17,5,8 Sx35,8,5 Sw53,11,7 Sw74,9,8 Cc90,6,9|n
Hamearis lucina|橙红斑蚬蝶|eu|jewel|棕 橘 网纹|q1 Xf37,9,4 Xo60,10,5,7,98,0,5 Xf81,8,7 Sw95,5,9|q1 Xo44,12,5 Xf69,12,7 Xo86,6,7 Sk72,9,7 Sw94,5,10|e
Rhetus arcius|蓝尾蚬蝶|ne|map|宝蓝 红尾|s1 Mk26 Ak46,70 Sw78,9,4,9,51 Pb39,57,89,55|b1 Mk27 Bs64,68,18 Cr91,10,5,32,91 Si72,11,6|s
`)

plates('H',`
Pyrgus malvae|锦葵花弄蝶|pa|dart|黑褐 白格|q2 Xw56,7,6,7,92,0,7 Sw79,9,7,0,94,8,6 Sw34,8,4 Sw98,7,14|q1 Xw54,8,5,1,99,0,4 Sx80,9,7 Sw98,9,13|q
Ochlodes sylvanus|锈斑弄蝶|pa|dart|黄褐 橙斑|o1 Mn22,9 Aq39,53 Vn37,61,2,79,9,7 Xf66,10,4,27,91|e1 Po53,33,94,64 Xf69,9,6,8,85 Mn16|o
Erynnis tages|丁弄蝶|pa|dart|烟灰 褐点|q2 Xe34,15,4 Xe64,10,7,2,99,0,6 Fx31,86,64,4 St88,6,8|e2 Mq32 Fq4,78,59,12 Sx89,6,7|q
Thymelicus sylvestris|黄弄蝶|eu|dart|金橙 棕缘|f2 Mn13,5 Pq57,61,49,4,-21|o2 Mn18 Sf71,16,6,6,94|o
`)

plates('N',`
Parantica aglea|绢斑蝶|se|milk|白长斑 玄黑|k3 Xw39,24,7 Xw74,10,8,2,96,0,3 Sw92,7,11|k2 Xw43,28,8 Xw77,7,9 Sw93,7,10|x
Parantica sita|大绢斑蝶|ea|milk|白 蓝 棕红|q2 Xi42,28,6 Xw77,10,7,1,97,0,6 Sw93,7,9|n2 Xi45,25,8 Xc78,8,8 Sw93,6,10|x
Tirumala limniace|青斑蝶|az|milk|浅蓝 黑 碎斑|k2 Xi39,21,7,2,96,0,5 Si70,16,8,0,98,21,6 Si87,11,9 Sw96,5,13|k2 Xi45,24,8 Si73,17,8,5,98,20,5 Si88,9,10|x
Danaus genutia|虎斑蝶|se|milk|橙红 黑脉|o9 Ak46,87 Mk13 Xw68,8,4,5,62,0,4 Sw89,11,9 Sw96,6,10|o8 Mk17 Sw87,6,9 Sw95,5,9|O
Danaus chrysippus|金斑蝶|az|milk|金橙 黑 白斜带|o2 Ak52,87 Mk9 Bw66,78,12,5,66 Sw90,10,4,8,61|o2 Mk13 Pk46,33,20,15 Pk53,46,13,10 Pk35,37,14,16 Sw93,6,10|o
Euploea mulciber|异型紫斑蝶|az|milk|紫蓝 黑 珍珠白|k1 Ps59,40,138,88 Pb56,36,93,51 Sw75,14,6,7,69,11,4 Sw93,7,10|q1 Xk49,25,8 Sx88,8,8|q
Euploea core|幻紫斑蝶|se|ivory|褐 黑 银斑|q2 Bk36,24,28 Sw81,15,7,35,99,9,4 Sw94,5,11|q2 Sw79,17,7,1,89,10,4 Sw93,6,10
Polyura athamas|窄斑凤尾蛱蝶|se|royal|墨黑 薄荷绿 双尾|k1 Bm70,44,10,6,100,33 Sm81,8,3,0,39|k1 Bm48,30,38,1,96,11 Cm82,5,7 Sr88,9,5,35,89
Polyura eudamippus|大二尾蛱蝶|ea|royal|淡黄 黑边 双尾|c1 Ak45,72 Mk22,12 Sc81,17,5,4,78,10,4|c2 Mk28,19 Bk42,63,8,0,42,4 Cc87,5,7 Si76,8,5,9,73|c
Charaxes bernardus|白带螯蛱蝶|sa|royal|橙褐 白带|h2 Mk23,8 Ak46,91 Bc56,69,15,6,94 Sw88,10,3,4,51|o2 Bc64,44,21,0,89,7 Mk24 Si85,13,7 Ct94,6,8|o
Lethe confusa|白带黛眼蝶|sa|satyr|深棕 白带 眼斑|q1 Bw69,48,16,4,99,9 Sq93,8,8 Ot78,27,21|e1 Mq35 Zq23,3,5,14,4,5 Ec78,26,6,8,85 Be90,92,4|e
Ypthima baldus|矍眼蝶|az|satyr|棕灰 五眼|e1 Mq11 Be81,59,9 Oc70,31,65 Pk66,40,31,26 Pi68,40,10,9|e1 Zq53,2,4,8,2,3 Et76,32,2,0,29 Et79,23,3,41,76 Mq9|e
Cethosia biblis|红锯蛱蝶|se|admiral|朱红 黑白蕾丝|r1 Ak51,89 Mk21 Xw67,7,4,9,59 Zw91,1,10,1,5,8 Sw81,8,9|r1 Mk25 Zk61,2,7,11,4,6 Zw90,1,9,1,5,8 Sw82,9,8|r
Cupha erymanthis|黄襟蛱蝶|az|nymph|棕黄 金带 黑尖|h1 Ak52,94 Bf56,76,19,0,100,22 Sk67,13,5,25,88,16,6 Vq22,44,3,54,4,5|h1 Bf68,61,22 Cq89,6,9 Sq71,12,8 Zq35,2,7,14,3,4|h
Neptis hylas|中环蛱蝶|se|tip|墨黑 白条纹|k2 Pw42,24,144,19 Bw74,42,9,5,95,17 Cw87,4,9 Sw64,16,6,8,94,12,5|k1 Bw42,37,20 Bw74,79,5 Cw87,6,9|x
Athyma cama|双色带蛱蝶|sa|admiral|黑 橙 白带|d2 Po37,25,117,21 Xf64,11,6,4,93,0,7 Cf86,8,8|k2 Bw47,44,16 Xw74,5,7,2,90 Co88,6,8|n
Euthalia lubentina|红斑翠蛱蝶|az|admiral|橄榄绿 朱红 白|j2 Mk26,16 Ak44,82 Xw63,8,5,5,84,0,9 Sr86,13,5,25,92 Vq24,47,3,48,3,5|j2 Mk32 Xr77,8,6,8,81 Sr90,10,7 Cw95,4,9|j
Cyrestis thyodamas|网丝蛱蝶|ea|metal|白 纤纹 棕黄|w4 Zq23,6,4,12,2,3 Bn76,83,3 Cq94,5,8|w4 Zq24,6,4,12,2,3 Bn76,80,3 Cq94,5,9 Po83,64,45,26 Sk84,8,4,39,84|x
Junonia orithya|翠蓝眼蛱蝶|az|nymph|湖蓝 黑 白 眼斑|k1 Bc64,46,7,4,98,16 Sw84,10,4,5,54 Oo76,33,27 Oo69,74,41 Vh27,48,2,53,8,6|b1 Mk20 Bk16,29,31 Co90,6,8 Oo75,29,38 Oo78,56,41|B
Junonia hierta|黄裳眼蛱蝶|az|admiral|金黄 蓝斑|y1 Mk19,13 Ak46,71 Vk21,59,3,48,6,10 Sy81,14,4,4,61 Oo74,68,28|y1 Mk18 Bk28,17,48 Pb49,24,62,47 Or74,66,25 Ck84,6,7|n
Junonia almana|美眼蛱蝶|se|nymph|橘棕 眼斑|o1 Mh11 Vq24,67,4,69,4,6 Ot69,29,42 Ok59,73,24 Bq90,94,2|o1 Zh24,3,5,9,2,6 Mh10 Ot62,40,88,2 Ot74,74,18 Bq89,92,2|o
Junonia lemonias|蛇眼蛱蝶|se|admiral|黄褐 奶黄 眼斑|e1 Xc58,7,6,4,94,0,9 Cc84,6,8 Vq27,58,3,57,9,8 Oc73,30,49 Oo67,70,25|e1 Zq27,3,6,8,4,5 Cc89,8,9 Oc74,28,51 Ot70,57,27 Oc72,72,17|t
Hypolimnas bolina|幻紫斑蛱蝶|az|nymph|黑 紫晕 白|k1 Pp58,45,81,65 Pw57,47,53,39 Pw79,22,28,22 Sw92,7,9|k2 Pp56,36,96,76 Pv53,39,84,62 Pw53,38,64,41 Cx95,4,9|P
Kallima inachus|枯叶蛱蝶|ea|beak|靛蓝 橙带 枯叶|s1 Ak55,100 Bo56,78,16,1,97,25 Pw77,23,18,14 Mk4|B2 Bs38,56,38 Sq73,8,7 Mq9|B
`)

plates('N',`
Vanessa atalanta|优红蛱蝶|ww|admiral|黑 红带 白斑|k1 Br61,42,17,0,100,13 Pw75,29,38,22 Sw84,13,4,7,56,14,4 Cx95,4,9|k1 Mr20 Sk89,10,7 Ci94,5,3,42,79 Oi82,68,15|R
Vanessa cardui|小红蛱蝶|ww|admiral|鲑橙 黑尖 白斑|o1 Ak49,98 Vk24,50,3,65,4,10 Sk50,23,3,38,100,20,8 Pw70,26,26,23 Sw84,12,5,3,63,10,3|h1 Bo54,63,45 Bq26,41,20,3,43 Ek74,22,5,10,71 Co88,8,8 Sk94,10,8|e
Apatura iris|紫闪蛱蝶|pa|admiral|紫蓝 白带 橘眼|P1 Mk28 Ak45,63 Xw67,7,6,12,95,0,7 Sw84,13,3,8,38 Ps36,47,80,52|P1 Mk22 Bs24,39,36 Bw60,49,12 Cx93,4,9 Oo82,63,28|P
Aglais urticae|荨麻蛱蝶|pa|admiral|琥珀 黄 蓝点|O1 Mk17 Bf47,59,54 Vk31,74,3,36,7,13 Pk40,68,41,26 Pk59,57,18,18 Pk66,52,19,18 Pw78,13,19,15 Cb93,5,7|O1 Bk27,38,48 Mk23 Cb90,8,8|h
Nymphalis antiopa|黄缘蛱蝶|ww|nymph|酒红 蓝点 奶黄缘|n1 Mk30 Mc11 Sb80,14,8,2,100 Pc54,8,27,9 Pc71,10,23,9|n1 Mk30 Mc11 Sb80,16,8,9,98 Fq17,61,55,4|n
Polygonia c-album|白钩蛱蝶|pa|maple|茶橙 锯齿|o1 Mn16 Vk28,74,4,45,6,10 Sk55,24,4,30,95,19,7 Sh78,15,7 Cc90,7,8|h1 Bo45,53,46 Mn29 Sk50,24,5,4,90,20,7 Ct81,9,8 Sj89,9,7|h
Argynnis paphia|绿豹蛱蝶|pa|nymph|金橙 豹纹|o1 Mk6 Vq28,67,4,42,2,6 Sk65,18,7,2,98,14,7 Sk82,14,8 Pq47,64,81,8 Pq45,76,78,7 Pq48,88,68,6|o1 Mk7 Zq27,2,5,15,6,7 Sk68,14,8 Cq84,6,8 Sq94,11,9|o
Melitaea cinxia|网蛱蝶|pa|satyr|栗橙 网纹|q2 Xo33,9,5 Xh53,9,6 Xf72,7,8 Xo87,5,8 Sw96,6,10|q1 Xo43,11,6 Xf62,6,7 Xo78,10,8 Sk78,9,8 Cc93,5,9|q
Pararge aegeria|斑点林眼蝶|eu|satyr|巧克力 金斑|q1 Xc44,8,4,5,99,0,6 Xc67,8,6,8,94,0,7 Ot73,23,32 St83,13,7|q1 Sc46,20,6,4,89,17,6 Xt72,9,8 Et76,23,4,10,63 Ct89,6,8|e
Melanargia galathea|加勒白眼蝶|eu|satyr|乳白 黑白格|k2 Xw39,13,5,3,97,0,7 Xw67,14,6,0,99,0,4 Xw87,7,7 Ok72,29,18|w3 Mk34 Bk20,37,27 Vq41,74,3,52,6,8 Xw82,9,8 Ek79,14,5,12,72|q
Aphantopus hyperantus|阿芬眼蝶|pa|satyr|深褐 小眼斑|q1 Mc2 Ot71,31,24 Ot75,47,17 Ot73,73,16|q1 Mc2 Et76,18,2,7,38 Et75,22,3,48,87|q
Maniola jurtina|草地褐眼蝶|pa|satyr|棕褐 橙眼|q1 Ph62,50,90,113 Po64,45,58,71 Oc74,29,39|e1 Mq28 Bt63,75,15,20,88,5 Pk71,51,9,7|e
Speyeria idalia|北美帝王豹蛱蝶|na|nymph|橙 玄黑 银斑|o1 Mk17 Vk18,65,4,58,1,6 Sk60,18,6,18,99,14,7 Sk78,13,8 Sw90,9,8|k1 Sw62,19,7,0,96,17,4 So81,16,8 Cw94,4,9|q
Limenitis arthemis|北美白带蛱蝶|na|admiral|黑 白带 蓝 朱点|k1 Bw64,49,13,8,99,18 Sw84,13,3,12,44 Ci92,6,8 Pn39,21,37,9|k1 Bw51,41,15 Sr68,12,7,9,89 Cb85,8,8 Si94,6,8|q
Limenitis archippus|副王蛱蝶|na|ivory|橘 黑脉 弓纹|o7 Mk17 Ak38,68 Xc70,7,5,0,73 Sw90,10,8|o7 Mk17 Bk57,76,5,9,86 Sw90,8,8|h
Junonia coenia|北美眼蛱蝶|na|admiral|赭棕 奶白 眼斑|e1 Mk12 Bc73,50,15,0,96 Vn23,45,2,49,7,10 Vo28,47,2,43,4,6 Oc78,24,31 Ot68,63,55,2|n1 Bt54,61,37 Zq26,2,5,17,2,4 Co87,8,8 Oc67,22,57 Ot72,53,38 Oq72,69,12|e
Polygonia interrogationis|问号蛱蝶|na|maple|琥珀 玄褐 银蓝边|f1 Mn21 Mk11 Mi3 Vk18,71,4,32,5,8 Sk57,24,4,13,92,18,7 Pk44,70,29,21|q1 Bh54,51,36 Sk53,19,6,8,77,14,7 Ci85,5,7 Mi3|n
Vanessa virginiensis|美洲红蛱蝶|na|admiral|橙红 白点 蓝眼|O1 Ak47,83 Mk18 Vq21,48,3,50,6,12 Pk44,58,29,21 Pw61,51,11,9 Sw80,13,5,7,57,11,5|o1 Mn22 Pn22,39,88,48 Sk68,17,5,5,70 Ob73,23,22 Ob71,61,24 Co90,9,8|n
`)

plates('N',`
Greta oto|玻璃翼蝶|ca|long|透明 棕边|u1 Mq16 Aq42,82 Bw72,67,10,5,76 Bn44,37,3|u1 Mn16 Mq9|n
Dryas iulia|纯橙袖蝶|ne|long|橙 黑缘|O1 Mk7,14 Bk55,74,6,0,48,2 Ak19,44|o1 Mk9 Ck84,7,8|h
Heliconius charithonia|斑马袖蝶|ne|long|黑 黄 斑马纹|k1 Pc37,43,176,14 Bc64,52,9,3,95 Bc85,72,7,4,96|k1 Bc48,31,17 Sc74,13,8 Sc91,7,10|q
Heliconius sara|蓝斑袖蝶|ca|long|蓝 黑 黄带|k1 Ps33,69,121,31 Bb42,29,9,38,90 BY61,51,14,0,95 BY78,71,8,9,78|k1 Ps40,31,94,66 Bb64,31,11,5,85|d
Heliconius erato|红带袖蝶|ne|long|绯红 黑|k1 Br69,51,16,0,99,22|k1 Bc38,35,8,1,57,3|q
Heliconius hecale|虎纹袖蝶|ca|long|金褐 白斑|o6 Ak51,93 Mk19 Vq25,48,3,74,6,8 Xc69,8,6,0,93,0,7 Sc89,9,9|o3 Mk21 Xq59,5,7,5,92,0,6 Sc89,9,8|n
Heliconius melpomene|邮差袖蝶|ne|long|红 黑 黄带|k1 Pr60,37,54,71 Br63,47,13,4,97,22|k1 BY53,35,14,0,85,5|q
Catonephele numilia|六点橙蛱蝶|ne|admiral|黑 橙斑|k1 Po73,30,36,42 Po48,73,47,38|k1 Po54,32,52,48|k
Diaethria clymena|八八蛱蝶|ne|nymph|红 黑 白 数字|r1 Mk39 Bw73,84,12 Cw94,4,8 Bk31,61,7,0,58,1|w1 Mk8 Bk86,84,4 Zk74,1,3,5,3,9 Pk51,33,49,60 Pw51,33,37,47 Pk51,33,16,25 Pk52,61,50,61 Pw52,61,37,47 Pk52,61,16,24|x
Marpesia petreus|红剑尾蛱蝶|ne|map|朱橙 细条 剑尾|O1 Bn24,46,4 Bn42,64,4 Bk58,79,6 Mk5|o1 Bn46,37,4 Bn65,54,4 Bk80,70,5 Mk6|n
Siproeta stelenes|孔雀石蛱蝶|ne|nymph|橄榄绿 薄荷 黑|q2 Pl36,31,110,52 Xl59,13,5,0,99,0,5 Xm81,8,7,4,94,0,5 Cl93,5,9|q2 Bl52,41,37 Xm80,9,7,4,97 Cl94,5,9|j
Siproeta epaphus|白带锈蛱蝶|ne|admiral|红褐 黑 白带|q1 Ah53,88 Mk8 Bw50,61,11,0,99,13 Xq76,4,5,5,67|q1 Bw63,46,15,4,93,8 Ct91,6,8 Si76,7,7|q
Morpho achilles|阿喀琉斯闪蝶|so|ivory|金属蓝 宽带 黑|k1 Bs54,64,39 Bb54,63,27 Bi48,56,6 Sw78,11,4,8,58|k1 Bs62,48,39 Bb61,48,29 Bi54,43,6 Sx92,7,9|d
Caligo atreus|金带猫头鹰蝶|ca|owl|靛紫 金黄|d1 Mk33 BP43,48,37 Bs45,48,19 Bq73,78,11|k1 Bf70,74,21,4,93,8 Pp24,41,102,71 Cn91,5,8|q
`)

plates('N',`
Charaxes brutus|白横带螯蛱蝶|afm|royal|咖啡色 白带 蓝点|q1 Bw66,47,14,0,99,28 Sw81,10,5,4,61 Cn90,5,8|q1 Bw50,57,30,0,94,9 Si76,13,7 Ct90,8,8 Sw93,6,7|q
Charaxes jasius|地中海二尾蛱蝶|me|royal|栗褐 金边 蓝斑|n1 Bq59,44,35 Mo12 Bk77,73,12 Xf75,5,7 Cq92,4,8|n1 Mo15 Bk73,79,21 Xb74,5,6,13,91 Si83,7,7 Cn91,5,8|n
Acraea horta|花园珍蛱蝶|af|long|朱红 黑点|z2 Ak29,75 Mk6 Fk32,75,15,13 Sk81,10,6|r2 Mk15 Fk21,62,18,11 Sk75,8,7 Sz92,9,8|r
Acraea natalica|纳塔尔珍蛱蝶|af|long|橘红 黑边|O2 Ak37,74 Mk18 Fk25,71,9,16 Pk54,36,26,13|o2 Mk26 Fk26,67,24,9 So88,12,8|o
Bicyclus safitza|非洲灌木眼蝶|afm|satyr|咖啡 奶黄 眼斑|e1 Mq22 Bt66,51,12,0,98,7 Oc76,25,37 Oc71,70,15|e1 Mq24 Bq51,64,5 Ot73,13,18 Ot73,54,28 Ot77,64,34 Ot76,77,18|e
Byblia ilithyia|斑纹蓖蛱蝶|afm|nymph|橘 棋斑|o1 Mk11 Bk41,57,10,4,84,5 Xk72,8,6,0,98,0,6 Ck85,6,8|o1 Mk17 Bk61,65,10 Bn34,49,4 Sk79,9,8 Sc91,7,8|h
Junonia octavia|非洲蓝眼蛱蝶|af|admiral|天蓝 朱眼 黑|i2 Mk29 Ak41,69 Sr78,16,5,20,90 Vk23,59,3,56,5,7 Sw87,10,3,3,44|i1 Mk24 ZB29,2,5,13,4,4 Sr76,16,6,3,83 Ci90,4,8|B
Hypolimnas alimena|蓝带斑蛱蝶|oc|nymph|靛蓝 白点|k1 Bs63,49,16,0,99,23 Sw82,16,4,0,56 Cx94,4,8|k1 Bs51,59,22 Bb57,63,6 Cs88,5,9|d
Vanessa kershawi|澳洲红蛱蝶|oc|admiral|橙红 黑 蓝斑|O1 Mk18 Ak52,75 Vq24,50,3,56,7,9 Pk43,58,33,26 Pw65,24,27,23 Sw84,11,4,6,64|o1 Bn19,38,35 Mk21 Eb73,22,4,9,68 Co89,8,8 Sc94,6,9|n
Vanessa itea|澳洲黄带蛱蝶|oc|admiral|黑 奶黄 琥珀|k1 Ph29,48,144,60 Bc61,43,21 Sw83,13,4,3,51 Ci92,5,8|n1 Bh52,69,26 Mk25 Sf72,14,6 Si87,8,8 Cc94,4,9|n
Junonia villida|澳洲草地眼蛱蝶|oc|nymph|褐 橙红 蓝眼|e1 Mq13 Vq20,50,3,53,7,8 Vo24,45,2,47,5,5 Bt67,51,11 Oc75,25,36 Oo68,65,45|e1 Mq14 Zq29,2,5,14,4,5 Ch78,7,8 Oo64,27,43 Oc70,57,27|e
Cethosia cydippe|澳洲红锯蛱蝶|oc|nymph|橘红 黑白 花边|r1 Mk26 Ak59,95 Xw62,8,4,7,68 Xw85,5,8 Cw95,4,8|O1 Mk26 Zq43,2,6,15,5,6 Xw83,5,8 Cw94,4,9|r
Acraea andromacha|澳洲玻璃珍蛱蝶|oc|long|透明 黑点|u3 Ak32,60 Mk7 Fk26,75,14,8 Sk76,9,6,32,98|u2 Mk13 Fk15,55,28,11 Pn28,70,49,26 Sw91,8,8|n
Charaxes varanes|珍珠螯蛱蝶|af|royal|珍珠白 茶褐|w1 Mh28 An45,78 Sc79,17,5,5,73 Cc91,6,8|w1 Mh31 Xn76,8,7,6,91 Sc80,11,7 Cq91,5,7|w
Charaxes zoolina|棒尾螯蛱蝶|afm|royal|雪白 褐缘 双尾|w1 Mq21,10 Aq42,78 Xw71,8,4,0,57|w1 Mq18 Mn8 Oi82,49,26 Oi85,66,20 Sc90,6,3,17,49|x
Morpho helenor|海伦闪蝶|ne|owl|蓝色金属宽带 白点|k1 Bs61,55,46 Bb62,55,34 Bi58,49,12 Sw84,14,5,5,63,9,3 Sw94,7,9|k1 Bs53,55,53 Bb52,56,41 Bi49,50,10 Sw89,10,8|d
`)

plates('P',`
Ornithoptera priamus|普里阿摩斯鸟翼蝶|pg|bird|孔雀绿 金黄|k1 Pg51,12,202,29 Pl58,9,128,9 Pg41,88,119,22 Pg80,41,21,57|g2 Mk14 Sk61,20,4,5,63 Py69,52,35,22 Pk56,47,19,19 Pl34,39,75,33|y
`)
