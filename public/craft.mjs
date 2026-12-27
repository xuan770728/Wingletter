import {drawJewel} from './brilliant.mjs'
/**
 * Wingletter · small workshop of glass, leaf and gilt.
 * All dimensions are internal design units. No network requests, DOM paths
 * or machine-dependent randomness. Each design is drawn once then reused.
 */

const TAU = Math.PI * 2;
const GILT = ["#3e1b0e","#8b4821","#df9742","#fff4c5","#b26e28","#5a2910","#f4b251"];
const SILVER = ["#282b34","#707375","#bfcbd8","#ffffff","#8892a2","#444750","#cfd9e1"];
const surfaceCache = new Map();

function seedRandom(seed) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function canvas(ctx, w, h) {
  if (typeof document !== "undefined" && document.createElement) {
    const panel = document.createElement("canvas");
    panel.width = w;
    panel.height = h;
    return panel;
  }
  if (typeof OffscreenCanvas !== "undefined") return new OffscreenCanvas(w,h);
  return new ctx.canvas.constructor(w,h);
}

function painted(ctx, key, size, draw) {
  if (surfaceCache.has(key)) return surfaceCache.get(key);
  const panel=canvas(ctx,size,size);
  const c = panel.getContext("2d");
  c.lineJoin = c.lineCap = "round";
  draw(c, seedRandom(274817));
  surfaceCache.set(key, panel);
  return panel;
}

function stops(gradient, colors) {
  colors.forEach((v,i) => gradient.addColorStop(i / (colors.length - 1), v));
  return gradient;
}
const linear = (c,x,y,u,v,colors) => stops(c.createLinearGradient(x,y,u,v),colors);
const halo = (c,x,y,r,colors) => stops(c.createRadialGradient(x,y,0,x,y,r),colors);
function rect(c,x,y,w,h,paint) {
  c.fillStyle = paint;
  c.fillRect(x,y,w,h);
}
function stroke(c,paint,width) {
  c.strokeStyle = paint; c.lineWidth = width; c.stroke();
}
function shape(c,paint,edge,size) {
  if (paint) {c.fillStyle = paint; c.fill()}
  if (edge) stroke(c,edge,size);
}
function poly(c,pts,fill,edge,w=1) {
  c.beginPath(); c.moveTo(...pts[0]);
  for (let i=1;i<pts.length;i++) c.lineTo(...pts[i]);
  if (fill) c.closePath();
  shape(c,fill,edge,w);
}
function disc(c,x,y,r,paint,edge,width) {
  c.beginPath(); c.arc(x,y,r,0,TAU); shape(c,paint,edge,width);
}
function repeat(c,n,draw) {
  c.save();
  for(let i=0;i<n;i++){draw(i); c.rotate(TAU/n)}
  c.restore();
}
function bead(c,x,y,r,metal=GILT) {
  disc(c,x+.4,y+r*.24,r*1.15,"#12090296");
  disc(c,x,y,r,halo(c,x-r*.3,y-r*.39,r*1.39,[metal[3],metal[2],metal[1],metal[0],metal[6]]));
  disc(c,x-r*.29,y-r*.42,r*.19,metal[3]);
}
function glare(c,x,y,r,color="#fff1cc") {
  c.save();
  c.translate(x,y);
  disc(c,0,0,r,halo(c,0,0,r,[color+"8f",color+"18",color+"00"]));
  poly(c,[[0,-r],[-r*.057,-r*.1],[-r*.68,0],[-r*.08,r*.07],[0,r],[r*.06,r*.07],[r*.68,0],[r*.056,-r*.06]],color);
  c.restore();
}

// Localized patina and small, irregular mineral inclusions.
function grain(c,rng,magnitude=24) {
  const n=c.canvas.width,img=c.getImageData(0,0,n,n),p=img.data;
  for(let i=0;i<p.length;i+=4){
    if(!p[i+3]) continue;
    const grain=(rng()+rng()-1)*magnitude;
    p[i]+=grain; p[i+1]+=grain; p[i+2]+=grain;
  }
  c.putImageData(img,0,0);
}
function flecks(c,rng,n,s=512) {
  for(let i=0;i<n;i++){
    const x=rng()*s,y=rng()*s,r=.36+rng()**3*2.8;
    rect(c,x,y,r,r*.68,rng()<.4?"#22090c35":"#fffcea36");
  }
}
function solder(c,w,metal=GILT) {
  stroke(c,"#130d11",w);
  stroke(c,metal[1],w*.62);
  stroke(c,metal[5],w*.39);
  c.save(); c.translate(-w*.14,-w*.14); stroke(c,metal[2],w*.16); c.restore();
}

function rosette(c,rng) {
  const blue=["#130f24","#203582","#4080d8","#082b89","#172556","#22101b"];
  const red=["#381024","#a3052c","#df1434","#8a102b","#4f0b1f"];
  const honey=["#fffcdc","#ffd272","#fc922b","#95290a"];
  const shard=(x,y,r,col)=>halo(c,x,y,r,col);
  const pierce=(x,y,r)=>{
    c.save();c.translate(x,y);
    repeat(c,4,()=>{
      c.beginPath(); c.moveTo(0,0);
      c.bezierCurveTo(-r*1.7,r*1.15,r*1.7,r*1.45,0,0);
      shape(c,shard(-.06*r,r*.56,.83*r,honey),"#7e3810",1.9);
    });
    bead(c,0,0,.21*r);
    c.restore();
  };
  c.save();
  c.translate(256,256);c.rotate(-.13);
  rect(c,-400,-400,800,800,"#120e1c");
  repeat(c,16,i=>{
    // Pointed outer lancets and blue spandrels.
    poly(c,[[0,138],[-102,404],[74,402]],shard(0,274,184,i%2?blue:red));
    solder(c,8);
    c.beginPath(); c.moveTo(-37,252); c.bezierCurveTo(-22,225,-16,223,0,221);
    c.bezierCurveTo(35,226,35,270,0,311);
    c.quadraticCurveTo(-14,302,-37,252);
    shape(c,shard(4,250,76,i%2?red:blue));solder(c,7);
    pierce(0,253,20);
    c.save(); c.rotate(TAU/32);
    c.beginPath();c.moveTo(0,171); c.bezierCurveTo(-61,199,-25,247,0,259);
    c.bezierCurveTo(25,247,61,199,0,171);shape(c,shard(0,233,53,blue)); solder(c,8);
    poly(c,[[-12,210],[0,189],[12,211],[0,240]],shard(2,214,21,honey),"#442016",3);
    bead(c,0,185,5);
    c.restore();
  });
  disc(c,0,0,208,halo(c,0,0,207,blue));solder(c,14);
  for (let i=0;i<96;i++) {
    const a=i*TAU/96;
    bead(c,Math.cos(a)*207,Math.sin(a)*207,3.15);
  }
  repeat(c,12,i=>{
    c.save(); c.rotate(Math.PI/12);
    c.beginPath(); c.moveTo(0,52); c.bezierCurveTo(-2,120,-42,158,-29,183);
    c.quadraticCurveTo(0,224,29,183);c.bezierCurveTo(42,158,2,120,0,52);
    shape(c,shard(-8,152,76,blue));solder(c,12);
    disc(c,0,173,23,shard(2,165,33,["#924020","#523024","#2c151b"]));solder(c,6);
    pierce(0,173,21.5);
    c.restore();
    c.beginPath(); c.moveTo(0,18);
    c.bezierCurveTo(-14,48,-52,124,-22,142);
    c.quadraticCurveTo(-3,157,22,142);
    c.bezierCurveTo(52,124,14,48,0,18);
    shape(c,shard(i%2?6:-5,84,72,red));solder(c,10);
    c.save(); c.clip();
    poly(c,[[-23,146],[-19,102],[-4,68],[0,39],[7,68],[18,118],[3,136]],"#fa5a5725");
    poly(c,[[7,45],[-1,109],[29,133],[22,106]],"#48071446");
    poly(c,[[-17,138],[-10,122],[6,113],[28,104]],null,"#240a1259",2);
    poly(c,[[-15,140],[7,112],[21,120]],null,"#ffc49555",1);
    c.restore();
    c.beginPath();c.moveTo(0,146); c.quadraticCurveTo(-6,160,-26,170);
    c.quadraticCurveTo(-16,192,0,200); c.quadraticCurveTo(16,192,26,170); c.quadraticCurveTo(6,160,0,146);
    shape(c,shard(0,170,26,blue)); solder(c,6);
    bead(c,0,152,5.4);
    if(i%3===0)glare(c,5,150,10);
  });
  disc(c,0,0,44,shard(0,4,52,["#200a17","#631c14","#301120"]));solder(c,12);
  pierce(0,0,40);
  bead(c,0,0,9);glare(c,4,7,19);
  c.restore();
  // Through-light falls diagonally across imperfect antique glass.
  c.save();c.globalCompositeOperation="screen";
  rect(c,0,0,512,512,linear(c,120,24,419,485,["#08091800","#49342c5a","#07051803","#ff803827","#ffc65956"]));
  c.restore();
  flecks(c,rng,4300); grain(c,rng,31);
}

const FRAMES = {
  ebony:  {wood:["#100d0b","#362822","#1f1919","#140f0e","#2b1c18","#0c0907"], accent:GILT},
  walnut: {wood:["#2f150b","#ac6639","#774226","#5b3019","#8d4926","#36160a"], accent:["#27130a","#743818","#bb7143","#fff2c1","#ad7843","#461c11","#ebae66"]},
  brass:  {wood:["#543318","#eac582","#967042","#735229","#ae874c","#442515"], accent:["#311d0f","#724616","#f6ce78","#fffad3","#b49757","#593b21","#ffe4a1"]},
  silver: {wood:["#2a2b32","#bbbec1","#706e70","#414247","#6b6d70","#171c29"], accent:SILVER},
  snow:   {wood:["#988977","#fffef4","#e9e2d5","#d6d4c8","#efebdf","#a58764"], accent:["#675842","#a18b62","#e1c590","#ffffeb","#b9a26e","#80654d","#ead6b2"]},
};

// Modelled, two-tone raised acanthus ornament.
function acanthus(c,x,y,angle,length,width,metal) {
  c.save(); c.translate(x,y); c.rotate(angle); c.scale(length/60,width/12);
  const [a,b,d,e,f,g,h]=metal;
  c.beginPath(); c.moveTo(0,0); c.bezierCurveTo(15,-3,24,-10,36,-11);
  c.bezierCurveTo(54,-14,53,-2,60,0); c.bezierCurveTo(36,-4,40,11,14,3); c.closePath();
  c.save(); c.translate(2,3);shape(c,"#1208068f");c.restore();
  shape(c,linear(c,17,-12,19,7,[g,d,e,h,b,a]),b,.8);
  c.beginPath(); c.moveTo(0,0); c.bezierCurveTo(21,2,32,-12,57,-1);
  c.bezierCurveTo(32,-3,32,9,0,0);shape(c,linear(c,0,-7,0,5,[a,b,f,d,e,h]));
  c.beginPath();c.moveTo(9,-1);c.quadraticCurveTo(36,-10,52,-4);stroke(c,h,.9);
  c.restore();
}

function corner(c,kind,metal) {
  const [dark,brown,,light,,,edge]=metal;
  c.save();
  if(kind==="ebony" || kind==="walnut"){
    for (const sign of [1,-1]) {
      c.save();if(sign===-1)c.transform(0,1,1,0,0,0);
      acanthus(c,26,23,.16,kind==="ebony"?60:77,10,metal);
      acanthus(c,24,20,-.1,37,8,metal);
      c.beginPath(); c.moveTo(23,23); c.quadraticCurveTo(45,12,95,42);
      stroke(c,dark,2.4);stroke(c,edge,.72);
      if(kind==="walnut"){
        acanthus(c,90,40,-.30,38,8,metal);
        bead(c,126,27,4,metal);bead(c,132,23,2,metal);
      }
      c.restore();
    }
    acanthus(c,18,18,Math.PI/4,50,16,metal);
    bead(c,19,19,5,metal);
  }
  if(kind==="silver" || kind==="brass"){
    const simple=kind==="silver";
    for (const sign of [1,-1]){
      c.save(); if(sign===-1)c.transform(0,1,1,0,0,0);
      const n=simple?3:6;
      for(let q=0;q<n;q++){
        const i=q/(n-1),y=16+i*34;
        poly(c,[[29,29],[83-i*33,y],[104-i*47,y+2],[74-i*24,y+6]],
          linear(c,30,22,80,y+4,metal),dark,.8);
      }
      poly(c,[[24,24],[126,24],[137,33],[168,33]],null,dark,3.5);
      poly(c,[[24,23],[126,23],[137,32],[168,32]],null,light,1.2);
      bead(c,170,32,2.8,metal);
      c.restore();
    }
    c.translate(35,35);c.rotate(Math.PI/4);
    poly(c,[[-16,-16],[16,-16],[16,16],[-16,16]],linear(c,-12,-12,12,12,metal),dark,2);
    if (simple) {
      poly(c,[[-11,-11],[11,-11],[-11,11]],light);
      poly(c,[[11,-11],[11,11],[-11,11]],brown);
      poly(c,[[-11,-11],[11,-11],[0,0]],edge);
      poly(c,[[-11,11],[11,11],[0,0]],dark);
    } else bead(c,0,0,11,metal);
  }
  if(kind==="snow"){
    c.translate(34,34);c.rotate(Math.PI/4);
    repeat(c,8,()=>{
      acanthus(c,0,0,0,22,7,metal);
      bead(c,26,0,1.8,metal);
    });
    bead(c,0,0,7,SILVER);
  }
  c.restore();
}

// Render the moulding just once. Each side gets different wear and shading.
function rail(c,kind,rng) {
  const {wood,accent}=FRAMES[kind];
  const faded=kind==="snow",metal=kind==="brass"||kind==="silver";
  rect(c,0,0,1200,74,linear(c,0,0,0,74,wood));
  // Stained grain follows each separate mitred rail.
  for (let i=0;i<500;i++){
    const x=rng()*1400-200,y=rng()*70,u=500*rng(),v=rng()*2;
    c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+15,y+2*v,x+u*.75,y-v,x+u,y);
    const bright=rng()>.54;
    stroke(c,metal||faded?(bright?"#ffffff21":"#180b0010"):(bright?"#f7c1871c":"#160b0396"),.2+rng()*1.25);
  }
  if(metal){
    rect(c,0,11,1200,43,linear(c,0,11,0,54,[accent[4],wood[1],wood[2],wood[3],wood[4],accent[1]]));
    for(let x=0;x<1200;x+=kind==="silver"?6:11){
    rect(c,x,11,2,41,linear(c,x,11,x+1,47,["#e2c36f0a","#18090a44","#03050963"]));
    rect(c,x+2,11,1,41,"#fff9ef45");
    }
  }
  const strip=(y,width,g)=>rect(c,0,y,1200,width,linear(c,0,y,0,y+width,g));
  strip(0,3,wood.slice().reverse());
  strip(5,2.5,metal?accent:wood);
  strip(8,1,["#150e0880","#ffffff22"]);
  strip(51,8,wood);
  strip(58,5,kind==="snow"?wood:accent);
  strip(63,10,[wood[0],wood[5],wood[5],wood[0]]);
  strip(72,2,[accent[0],accent[5]]);
  if(kind==="walnut"||kind==="silver"){
    strip(63,5,accent);strip(69,4,accent.slice().reverse());
  } else {
    for(let x=69;x<1135;x+=9) bead(c,x,67.4,3.9,accent);
  }
}
function surround(c,rng,kind) {
  const {wood,accent}=FRAMES[kind];
  const faded=kind==="snow";
  const trim=canvas(c,1200,74);
  rail(trim.getContext("2d"),kind,rng);
  for (let side=0;side<4;side++){
    c.save();
    c.translate(600,600);c.rotate(side*TAU/4);c.translate(-600,-600);
    poly(c,[[-2,-2],[1202,-2],[1126,74],[74,74]],wood[2]);
    c.clip();
    c.drawImage(trim,0,0);
    const alpha=[.05,.19,.09,.01][side];
    rect(c,0,0,1200,74,linear(c,0,0,1130,0,["#02000424","#fffaf103","#fbdeac2f","#17090119","#15080005"]));
    rect(c,0,0,1200,74,"rgba(20,11,4,"+alpha+")");
    for(let i=0;i<390;i++){
      const x=rng()*1200,y=rng()*73;
      rect(c,x,y,.5+rng()*3,.5+rng(),rng()>.5?"#fff9da52":"#170a0630");
    }
    c.restore();
  }
  for(let i=0;i<4;i++) {
    c.save();
    c.translate(600,600);c.rotate(i*TAU/4);c.translate(-600,-600);
    poly(c,[[0,0],[74,74]],null,faded?"#6345358f":"#150e09",2.25);
    poly(c,[[2,0],[75,73]],null,"#fff8e644",.9);
    corner(c,kind,accent);
    const top=i===0;
    const end=top?124:102;
    c.save();
    c.beginPath();c.rect(74,74,1052,1052);c.clip();
    rect(c,74,74,1052,end-74,linear(c,0,74,0,end,[top?"#1f0e02a3":"#24180a80",top?"#20120458":"#1008012d","#1e150314","#00000000"]));
    c.restore();
    c.restore();
  }
  grain(c,rng,24);
}

/** Overlay the mount. Nominal open aperture is (74, 74)–(1126, 1126). */
export function frame(ctx,kind="ebony") {
  if(!Object.hasOwn(FRAMES,kind))kind="ebony";
  ctx.save();
  try {
    const panel=painted(ctx,"frame:"+kind,1200,(c,rng)=>surround(c,rng,kind));
    ctx.drawImage(panel,0,0,1200,1200);
  } finally {ctx.restore()}
}

/** Fill the supplied repair swatch. Caller may clip it to any wing shape. */
export function material(ctx,kind,x,y,w,h) {
  const renderers={rose:rosette,crystal:diamond,leaf:emerald,paper:page,wood:sprig,sky:galaxy,gold:porcelain,lace:thread,water:tide};
  if (!Object.hasOwn(renderers,kind)||!(w>0&&h>0)) return;
  ctx.save();
  try {
    const panel=painted(ctx,"fill:"+kind,512,renderers[kind]);
    ctx.drawImage(panel,x,y,w,h);
  } finally {ctx.restore()}
}

// UV field for slightly fractured glazes, leaves and dust lanes.
function field(rng) {
  const a = Float32Array.from({length:65536},rng);
  const smooth=t=>t*t*(3-2*t);
  return (x,y)=>{
    const ix=Math.floor(x),iy=Math.floor(y);
    const u=smooth(x-ix),v=smooth(y-iy);
    const p=(ix+iy*256)&65535;
    return (1-v)*(a[p]*(1-u)+a[(p+1)&65535]*u)+
               v*(a[(p+256)&65535]*(1-u)+a[(p+257)&65535]*u);
  };
}

function emerald(c,rng) {
  // The midrib runs between the upper right and lower left.
  const noise=field(rng),img=c.createImageData(512,512);
  const cells=Array.from({length:42*42},()=>[rng(),rng()]);
  for(let y=0,i=0;y<512;y++) for(let x=0;x<512;x++,i+=4) {
    const t=noise(x/127,y/100)*.75+noise(x/38,y/34)*.25;
    const X=x/15+2+noise(x/73,y/33)*1.35,Y=y/15+2+noise(x/45,y/76);
    let d=9,d2=9;
    for(let a=Math.floor(X)-1;a<=Math.floor(X)+1;a++) for(let b=Math.floor(Y)-1;b<=Math.floor(Y)+1;b++){
      const pt=cells[b*42+a],h=(X-a-pt[0])**2+(Y-b-pt[1])**2;
      if(h<d){d2=d;d=h} else if(h<d2) d2=h;
    }
    const v=Math.max(0,1-(d2-d)*7),glow=Math.max(0,.8-Math.hypot(x-391,y-369)/460);
    const k=glow*106+v*75+t*90+rng()*17;
    img.data[i]=k*1.14-21;img.data[i+1]=52+k*.94;img.data[i+2]=45+k*.34;img.data[i+3]=255;
  }
  c.putImageData(img,0,0);
  c.save(); c.translate(229,253); c.rotate(.76);
  const mid=y=>Math.cos(y*.006)*12;
  for (const sign of [1,-1]) {
    for(let y=-420;y<490;y+=62+rng()*12){
      const angle=.62+rng()*.32;
      c.save();c.translate(mid(y),y);c.scale(sign,1);c.rotate(-angle);
      for(let j=0;j<23;j++){
        const x=16+j*18,at=-x*.14+x*x*.00042;
        c.beginPath();c.moveTo(x,at);c.quadraticCurveTo(x+4,at-24,x+32,at-43);
        stroke(c,"#dee69099",1.65);
        c.beginPath();c.moveTo(x,at);c.quadraticCurveTo(x+22,at+32,x+58,at+40);
        stroke(c,"#e0e59994",1.35);
      }
      c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(170,-24,426,20);
      stroke(c,"#11463888",7);stroke(c,"#c7cb74",4);
      c.translate(0,-1.5);stroke(c,"#fff4bd",1.4);
      c.restore();
    }
  }
  c.beginPath();c.moveTo(0,-408);c.bezierCurveTo(27,-41,17,11,-13,425);
  stroke(c,"#13301f98",18);stroke(c,"#bec06b",13);c.translate(3,0);stroke(c,"#ffeeb1",5);
  c.restore();
  for(let i=0;i<24;i++){
    const x=rng()*512,y=rng()*512,r=2+11*rng()**2;
    disc(c,x+2,y+4,r,"#041f2177");
    disc(c,x,y,r,halo(c,x-r*.21,y-r*.2,r*1.22,["#a0cd8869","#2f584ade","#25473f","#d9f798"]),"#e0f77d91",1);
    disc(c,x-r*.33,y-r*.45,r*.2,"#feffef");
  }
}

function diamond(c,rng) {
  // Macro view of a brilliant for the swatch and for local inlays. The
  // same light paths are used by the actual stones mounted in the wing.
  drawJewel(c,256,256,370,-.24,"ice",.58+.08*rng());
}

// Branching stems taper down to pressed blossoms, also used as book engraving.
function sprig(c,rng,ink=false){
  function blossom(x,y,r){
    c.save(); c.translate(x,y); c.rotate(rng()*TAU); c.scale(r/30,r/30);
    const edge=ink?"#443125bc":"#c28274";
    repeat(c,5,()=>{
      c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-20,12,-11,39,0,27);
      c.bezierCurveTo(12,37,19,9,0,0);
      shape(c,ink?"#d5b384":halo(c,-1,1,31,["#7a2532","#dc707d","#f9b6ad","#ffead4","#fff8e7"]),edge,1);
      for(let j=-2;j<=2;j++){
        c.beginPath();c.moveTo(0,3);c.quadraticCurveTo(j*2,15,j*3,25-Math.abs(j)*1.9);
        stroke(c,edge,.56);
      }
    });
    repeat(c,14,()=>{
      const r=4+rng()*7;
      poly(c,[[0,0],[0,r]],null,ink?edge:"#985543",.7);
      disc(c,0,r,1.5,ink?edge:"#ffed94");
    });
    if(!ink)bead(c,0,0,3);
    c.restore();
  }
  const stem=(x,y,a,length,r,depth)=>{
    const mx=x+Math.cos(a)*length*.53+rng()*r,my=y+Math.sin(a)*length*.56;
    const bx=x+length*Math.cos(a)+rng()*12,by=y+length*Math.sin(a);
    c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(mx,my,bx,by);
    stroke(c,ink?"#4c3628":"#3a1a0f",r*1.3);
    if(!ink){
      stroke(c,"#6d3821",r*.85);
      c.save();c.translate(-r*.2,-r*.15);stroke(c,"#ad774d",r*.25);c.restore();
    }
    if(depth<1||r<.96) {
      blossom(bx,by,9+rng()*19);return;
    }
    if (depth<4&&rng()>.19) {
      c.save();c.translate(mx,my);
      acanthus(c,0,0,a+(rng()>.5?-1:1)*1.02,26+rng()*35,8,
        ink?["#4e3a28","#6d5034","#b38352","#ecd5a7","#a27447","#3b2716","#caa171"]:
          ["#27271b","#4e5335","#919052","#dacf95","#47502c","#42442e","#c4ab7e"]);
      c.restore();
    }
    stem(bx,by,a+rng()*.65-.32,length*.76,r*.75,depth-1);
    const turn=rng()>.5?1:-1;
    stem(mx,my,a+turn*(.58+rng()*.61),length*.71,r*.61,depth-1);
    if(depth<3 && rng()<.29) blossom(mx,my,12+rng()*17);
  };
  stem(79,537,-1.06,155,ink?5:19,5);
  if(!ink){
    stem(-37,169,.28,167,13,5);
    stem(310,535,-1.27,110,14,4);
    stem(529,175,-2.16,152,12,4);
    for (let i=0;i<19;i++) blossom(rng()*512,rng()*512,10+rng()*16);
  }
}

function page(c,rng) {
  rect(c,0,0,512,512,linear(c,0,422,380,0,["#996439","#dfc598","#f3ebca","#e1c394","#b58655"]));
  c.save(); c.translate(23,36); c.rotate(-.22);
  c.fillStyle="#613e26"; c.font="italic 23px Georgia, serif";
  const lines=[
    "I left the window slightly open for you.",
    "The rain went by. All night, a little",
    "moth made a map of the lamplight.",
    "By day the garden kept its shape,",
    "its pear trees, its small, blue gate.",
    "The ink on the back of your letter",
    "still held a trace of summer."
  ];
  for(let i=-1;i<18;i++) c.fillText(lines[(i+7)%7],-115,i*34);
  c.restore();
  c.save(); c.translate(13,46);c.rotate(.26);
  c.beginPath();c.moveTo(-40,39);
  for(let i=0;i<572;i+=5)c.lineTo(i,100+Math.sin(i*.026)*6+Math.sin(i*.01)*24+rng()*9);
  c.lineTo(620,580);c.lineTo(-46,580);c.closePath();
  shape(c,linear(c,56,150,45,440,["#ebd2a4","#d6ba8f","#debf93","#bc8c53"]),"#fff4d2",4);
  c.clip();
  c.beginPath(); c.moveTo(35,0);c.lineTo(35,560);stroke(c,"#984b30a1",2);
  for(let y=120;y<=530;y+=39) poly(c,[[0,y],[558,y]],null,"#87573b65",.82);
  c.fillStyle="#462d1c"; c.font="italic 38px Georgia, serif"; c.fillText("Lepidoptera",62,221);
  c.font="20px Georgia, serif";c.fillText("CABINET    DES    AILES",70,257);
  c.font="italic 21px Georgia, serif";
  c.fillText("I kept the light.",66,335);c.fillText("Evening, in June.",66,372);
  c.translate(214,26); c.scale(.76,.76);sprig(c,rng,true);c.restore();
  for(let i=0;i<19;i++) disc(c,rng()*512,rng()*512,rng()*19,"#72300d0f");
  flecks(c,rng,2100); grain(c,rng,36);
}

function galaxy(c,rng) {
  const f=field(rng),pixels=c.createImageData(512,512),p=pixels.data;
  for(let y=0,i=0;y<512;y++) for(let x=0;x<512;x++,i+=4) {
    let u=x/108+3,v=y/151+9;
    const warp=f(v*1.2,u*1.5),s=f(u+warp,v)-.45;
    u+=.5*warp;v+=s;
    let g=0;
    for(let k=1;k<65;k*=2) g+=(f(u*k,v*k)-.35)/Math.sqrt(k);
    const mass=Math.max(0,1-Math.abs(x*.78+y-447+warp*111-52*s)*.00385);
    const veil=mass**2*(.65+g*.85), dust=Math.max(0,g)*.105, age=f(u*.74,v*.89);
    const nebula=veil*veil*78;
    p[i]=13+nebula*(1.55-age)+dust*98;
    p[i+1]=18+nebula*(.35+age*.67)+dust*170;
    p[i+2]=38+nebula*(.6+age*.94)+dust*195;
    p[i+3]=255;
  }
  c.putImageData(pixels,0,0);
  for(let i=0;i<2010;i++){
    const x=rng()*512,y=rng()*512,r=.41+1.25*rng()**4;
    disc(c,x,y,r,rng()<.65?"#fff1f3a3":"#ffcd8b9c");
    if(r>1.57)disc(c,x,y,r*5,halo(c,x,y,r*5,["#fff1e68a","#ffd87a00"]));
  }
  const chain=[[47,339],[153,282],[195,121],[310,172],[432,116],[392,228],[310,172],[305,301],[341,378],[234,420]];
  poly(c,chain,null,"#f7d99db8",1.45);
  for(const [x,y] of chain){
    disc(c,x,y,5,"#fff1c7");glare(c,x,y,17+rng()*16);
  }
  c.save(); c.translate(210,219); c.rotate(-.64);
  disc(c,0,0,132,halo(c,0,0,132,["#ffdb9c44","#ffcf7f2b","#ffe28300"]));
  c.beginPath();c.arc(0,0,74,Math.PI*.38,Math.PI*1.62);
  c.bezierCurveTo(-68,-63,-68,63,27,69);
  shape(c,linear(c,-70,-45,21,76,["#fff7ec","#ffce80","#e19847","#eecf8e"]),"#fff6ca",1.7);
  c.restore();
  grain(c,rng,20);
}

// Crackle-glazed fragments joined with ridges of powdered gold lacquer.
function porcelain(c,rng) {
  const f=field(rng);
  rect(c,0,0,512,512,linear(c,0,0,370,445,["#528c94","#91bdc2","#b5d1cc","#d6e3d7","#91b3b6","#7a949b"]));
  const branch=(x,y,angle,length,radius,depth)=>{
    c.save();c.translate(x,y);c.rotate(angle);
    c.beginPath();c.moveTo(0,0);
    let previous=0;
    for(let t=1;t<=20;t++) {
      const yy=(rng()-.5)*.076*length+Math.sin(Math.PI*t/20)*length*.07;
      c.lineTo(length*t/20,yy); previous=yy;
    }
    if(radius<1.4)stroke(c,"#27485546",radius);
    else {
      stroke(c,"#6a3b20b6",radius*1.27);
      stroke(c,linear(c,0,0,length,7,["#976235","#f9cd56","#c79032","#ffeca6","#b47923","#754421"]),radius);
      c.save(); c.translate(0,-radius*.27); stroke(c,"#ffffc1cb",radius*.15);c.restore();
    }
    if(depth>0) {
      branch(length,previous,(rng()-.5)*1.54,length*(.62+rng()*.36),radius*.69,depth-1);
      branch(length*.63,0,(.64+rng()*.87)*(rng()<.5?-1:1),length*.68,radius*.56,depth-1);
    }
    c.restore();
  };
  for(let j=0;j<55;j++)branch(rng()*512,rng()*512,rng()*TAU,46+rng()*50,1.2,2);
  // Painted cobalt magnolia.
  c.save();c.translate(290,307);c.rotate(.65);
  for(let i=0;i<2;i++) {
    repeat(c,i?7:9,()=>{
      const r=100+50*rng();
      c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-r*.7,r*.76,-r*.21,r*.91,0,r*1.06);
      c.bezierCurveTo(.25*r,r*.97,.55*r,.76*r,0,0);
      shape(c,linear(c,0,0,0,r,["#14345fea","#184678ef","#5480a9c2","#b0c7cda1","#6b91afaf"]),"#325477bb",2.5);
      for(let k=-4;k<=4;k++){
        c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(k*11,r*.56,k*3,r*(.82+rng()*.23));
        stroke(c,"#16416877",1.65);
      }
    });
    c.scale(.61,.61);c.rotate(.52);
  }
  repeat(c,19,()=>{
    const r=42+rng()*33;
    poly(c,[[0,0],[0,r]],null,"#0a2650",4);
    disc(c,0,r,7*rng()+6,"#294471");
  });
  c.restore();
  const start=[192,218];
  for(let j=0;j<5;j++)branch(...start,j*TAU/5+.31,193+rng()*60,10+rng()*7,3);
  for(let j=0;j<3;j++)branch(430,56,2+j*1.35,171,6,3);
  for(let i=0;i<380;i++){
    const a=rng()*TAU,t=rng()**2*166,x=start[0]+Math.cos(a)*t,y=start[1]+Math.sin(a)*t;
    disc(c,x,y,1+4*f(x,y)**3,rng()<.43?"#c39037":"#ffe68c");
  }
  grain(c,rng,20);
}

function thread(c,rng) {
  function needle(weight){
    stroke(c,"#62543da4",weight*1.24);
    stroke(c,"#dbbd91",weight);
    stroke(c,"#fffdf1",weight*.55);
  }
  function wheel(x,y,r){
    c.save();c.translate(x,y);c.scale(r/76,r/76);
    repeat(c,14,()=>{
      c.beginPath();c.moveTo(0,15); c.bezierCurveTo(-28,63,-4,52,0,73);
      c.bezierCurveTo(9,56,26,57,0,15);needle(6.8);
      c.beginPath();c.moveTo(0,21);c.lineTo(0,49);needle(4.5);
      c.beginPath();c.arc(0,75,5.1,0,TAU);needle(3.7);
      for(let i=0;i<4;i++) {
        let y=27+i*6;
        poly(c,[[-7,y+2],[7,y-2]],null,"#fff3dd",1.33);
      }
    });
    for (const r of [19,12,58]){c.beginPath();c.arc(0,0,r,0,TAU);needle(5.2)}
    bead(c,0,0,8,SILVER);c.restore();
  }
  c.save(); c.translate(256,256); c.rotate(-.34);
  for(let i=-10;i<=10;i++) {
    for(let j=-10;j<=10;j++){
      const x=i*38+(Math.abs(j)%2)*19,y=j*34;
      c.beginPath();c.moveTo(x,y);c.lineTo(x-19,y+34); c.lineTo(x-38,y);c.lineTo(x,y);
      needle(2.4);
      if((i+j)%2===0)disc(c,x,y,4.5,"#dcbf90","#fff4d6",1.7);
    }
  }
  for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
    const x=i*172,y=j*172;
    wheel(x+86,y+86,39);
    wheel(x,y,85);
  }
  c.restore();grain(c,rng,21);
}

// Woodblock-like cobalt breakers, gilt spray and rolling foam.
function tide(c,rng) {
  rect(c,0,0,512,512,linear(c,0,0,0,512,["#203e69","#5b8698","#debd8e","#ffe4b0","#f0ca8b"]));
  disc(c,342,174,99,linear(c,342,64,342,269,["#e78350","#b53e2b","#8b382a"]),"#fee09b",2);
  for(let i=0;i<188;i++){
    const x=rng()*620-88,y=rng()*302;
    rect(c,x,y,12+rng()*108,.4+rng()*1.8,rng()<.5?"#fff0c850":"#ffe3b477");
  }
  const wave=(x,y,k)=>{
    c.save(); c.translate(x,y); c.scale(k,k);
    c.beginPath();
    c.moveTo(-338,129);
    c.bezierCurveTo(-153,172,-117,-97,26,-113);
    c.bezierCurveTo(132,-122,180,-51,165,7);
    c.bezierCurveTo(164,-52,66,-52,72,-7);
    c.bezierCurveTo(84,48,176,114,394,121);
    c.lineTo(394,464);c.lineTo(-338,464);c.closePath();
    shape(c,linear(c,72,-93,52,187,["#9fe5df","#31789a","#204c78","#15335c","#102447"]),"#fff5cb",5);
    c.save();c.clip();
    for(let j=0;j<44;j++) {
      const d=92-j*2.7,v=rng(),x=20+j*1.12;
      c.beginPath(); c.moveTo(-330,138+j*2.1);
      c.bezierCurveTo(-76,154+j*3.38,-138+j*4.15,-62+j*5,x,-d);
      c.bezierCurveTo(85,-d*1.14,132,-34,176,31);
      stroke(c,v<.2?"#eddb989b":v<.72?"#163460c4":"#99dcdde1",.76+rng()*3.8);
    }
    c.restore();
    function foam(a,b,r){
      disc(c,a,b,r,"#e0eddf","#fff1c6",1.5);
      for(let i=0;i<4;i++){
        const t=rng()*TAU;
        disc(c,a+r*Math.cos(t),b+r*Math.sin(t),r*(.13+.51*rng()),"#f9f5e4");
      }
    }
    for(let i=0;i<72;i++){
      const t=-2.6+2.55*i/71;
      const u=67+111*Math.cos(t),v=-26+85*Math.sin(t);
      foam(u,v,2+rng()*10);
      if(i%11===0) {
        for(let j=0;j<16;j++)foam(u+1.81*j,v-7*j+.45*j*j,1.5+5/(1+j*.2));
      }
    }
    for(let j=0;j<150;j++){
      const x=3+rng()*274,y=-176+rng()*257;
      disc(c,x,y,1+rng()**3*5,j%4?"#e9f7f2":"#f8dd94");
    }
    c.restore();
  };
  wave(62,182,.78);wave(414,281,.67);wave(166,296,1.18);wave(414,437,.94);wave(-24,458,.76);wave(178,516,.77);
  flecks(c,rng,2200);grain(c,rng,27);
}
