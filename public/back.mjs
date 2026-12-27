import { metalwork } from './silverwork.mjs';
import { selectFrame } from "./model.mjs";

// Letter plate. All positions are in the same 1200-unit square as the specimen.
// Normalised handwriting belongs to the canvas, not to the (slightly tilted) sheet.
export const penBox = Object.freeze([206, 710, 788, 212]);

const tau = 2 * Math.PI;
const family = "'Ma Shan Zheng','Kaiti SC','STKaiti',KaiTi,'Bradley Hand','Noto Serif CJK SC',cursive";
const inks = {coffee:"#392319", blue:"#203e62", berry:"#742d3c"};
const profiles = {
  ebony:  ["#161310","#3c332b","#1e1914","#13110e","#40352c"],
  walnut: ["#30190e","#825239","#552918","#331a0d","#7a4d32"],
  brass:  ["#513116","#d2ab6a","#8e6936","#6e451e","#b68e54"],
  silver: ["#4e4d48","#d5d3cb","#999791","#65655f","#b8b6ae"],
  snow:   ["#aea698","#fffcef","#e6decd","#c6bbab","#eee6d6"]
};

function rng(seed) {
  return () => ((seed = seed * 16807 % 2147483647) / 2147483647);
}
function grad(c,x,y,u,v,...colors) {
  const g = c.createLinearGradient(x,y,u,v);
  colors.forEach((color,i) => g.addColorStop(i/(colors.length-1),color));
  return g;
}
function rect(c,x,y,w,h,color) {
  c.fillStyle = color;
  c.fillRect(x,y,w,h);
}
function dot(c,x,y,r,color) {
  c.beginPath(); c.arc(x,y,r,0,tau); c.fillStyle = color; c.fill();
}
function line(c,a,b,x,y,color,w=1) {
  c.strokeStyle = color; c.lineWidth = w;
  c.beginPath(); c.moveTo(a,b); c.lineTo(x,y); c.stroke();
}
function poly(c,points,color) {
  c.beginPath();
  for (const [x,y] of points) c.lineTo(x,y);
  c.closePath(); c.fillStyle = color; c.fill();
}
function shadow(c,blur,x=0,y=0,color="#200d0480") {
  c.shadowColor = blur ? color : "transparent";
  c.shadowBlur = blur; c.shadowOffsetX = x; c.shadowOffsetY = y;
}
function hardware(c,x,y,angle) {
  c.save(); c.translate(x,y); c.rotate(angle);
  shadow(c,7,-1,4,"#0e0704d0");
  const metal = grad(c,-19,0,19,0,"#231609","#b39361","#89704b","#745b37","#4b371f","#9a7d4c","#2f1b11");
  c.beginPath(); c.arc(0,0,17,Math.PI,2*Math.PI);
  c.lineTo(14,46); c.quadraticCurveTo(12,60,0,59);
  c.quadraticCurveTo(-12,60,-14,46); c.closePath(); c.fillStyle = metal; c.fill();
  shadow(c,0);
  line(c,-14,6,-11,44,"#ffecae66",1.2);
  line(c,-8,46,8,46,"#32190190",1.5);
  line(c,-8,47,8,47,"#fff7ce75");
  dot(c,0,2,12,"#221606");
  dot(c,0,0,11,grad(c,-5,-8,5,9,"#fff0b7","#bc9256","#4f3318","#c6a273"));
  c.rotate(0.68+angle*.61);
  line(c,-8,0,8,0,"#231301",3.5); line(c,-7,2,7,2,"#ffdf9d");
  c.restore();
}

// Brushed aluminium rails and a bookcloth lining for the slim case.
// The clasps and leaves stay clear of the letter and signature bounds.
function silverBoard(c) {
  rect(c,0,0,1200,1200,grad(c,0,0,870,1200,"#213755","#0b192b","#14273d","#091425"));
  for (let i=0;i<4;i++) {
    c.save(); c.translate(600,600); c.rotate(i*Math.PI/2); c.translate(-600,-600);
    rect(c,33,33,1134,64,grad(c,0,33,0,97,"#000a","#01081446","#0000"));
    poly(c,[[0,0],[1200,0],[1165,35],[35,35]],grad(c,0,0,0,35,
      "#bec9d4","#3c4b5f","#0b172a","#25364d","#12223a","#040912","#d3d3cd","#5c6470"));
    line(c,0,0,35,35,"#030912bb",2);
    const clip=grad(c,571,0,629,0,"#354660","#c7c7be","#757e8e","#c5c7cf","#2b384c");
    shadow(c,7,0,4,"#030613b3");
    poly(c,[[578,21],[622,21],[619,59],[612,73],[588,73],[581,59]],clip);
    shadow(c,0);
    dot(c,600,37,11,"#19212b");
    dot(c,600,37,10,grad(c,594,30,604,45,"#e7effd","#585f69"));
    line(c,594,32,606,42,"#1b2030",3);
    c.restore();
  }
}
function silverCorners(c){
  for(const [x,y,a] of [[112,1086,-1.07],[1086,112,2.09]]){
    c.save();c.translate(x,y);c.rotate(a);
    metalwork(c,'wire_leaf',-2,-63,139,139);
    c.rotate(.77);metalwork(c,'wire_leaf',-2,-45,100,100);
    dot(c,2,5,11,grad(c,-6,-4,9,10,'#f1edda','#797069','#fffef6'));
    dot(c,2,5,8,grad(c,-6,-4,9,10,'#84c4ff','#092049','#2366aa'));
    dot(c,-1,2,1.9,'#fff');
    c.restore();
  }
}
function board(c,frame,rand) {
  if(frame==='minuit')return silverBoard(c);
  const p = profiles[frame==='noir'?'ebony':frame==='alba'?'snow':frame] || profiles[["brass","brass","silver","ebony","ebony","snow","walnut","walnut"][Number(frame.slice(5))]] || profiles.walnut;
  rect(c,0,0,1200,1200,grad(c,25,0,1150,1260,"#41281a","#745038","#513622","#62402c","#3d2418"));
  // Growth rings wander together so the face of the backboard reads as veneer.
  for (let k=0;k<546;k++) {
    const x = rand()*1250 - 25, swell = Math.sin(x*.038)*22;
    c.beginPath(); c.moveTo(x,0);
    c.bezierCurveTo(x+swell*2+rand()*26,425,x-swell-rand()*19,870,x+swell*.25,1200);
    c.lineWidth = .5+rand()*5;
    c.strokeStyle = rand()>.52 ? "#d6a16529" : "#190c0638"; c.stroke();
  }
  for (let i=0;i<4;i++) {
    c.save(); c.translate(600,600); c.rotate(i*Math.PI/2); c.translate(-600,-600);
    rect(c,60,60,1080,54,grad(c,0,60,0,114,"#130903be","#1f100946","#1f100900"));
    c.beginPath(); c.moveTo(0,0); c.lineTo(1200,0); c.lineTo(1136,64); c.lineTo(64,64);
    c.closePath(); c.clip();
    rect(c,0,0,1200,65,grad(c,0,0,0,64,...p));
    for (let j=0;j<112;j++) {
      const x = rand()*1200, y = rand()*64;
      line(c,x,y,x+(rand()-.5)*910,y+rand()*4-2,rand()>.6 ? "#ffe1a524" : "#24140436",rand()*1.4+.3);
    }
    for (const y of [4,54,62]) {
      line(c,0,y,1200,y,"#230f057f",2);
      line(c,0,y+2,1200,y+2,"#ffeece59");
    }
    line(c,0,0,64,64,"#120900af",3); line(c,2,1,66,65,"#ffefcd40");
    c.restore();
  }
  for (const y of [290,910]) {
    hardware(c,43,y,-Math.PI/2); hardware(c,1157,y,Math.PI/2);
  }
  hardware(c,600,43,0); hardware(c,600,1157,Math.PI);
}

function paper(c,x,y,w,h,rand,cool=false) {
  c.save();
  c.beginPath();
  for (let i=0;i<w;i+=4) c.lineTo(x+i,y+rand()*3+Math.sin(i*.05));
  for (let i=0;i<h;i+=4) c.lineTo(x+w+rand()*3,y+i);
  for (let i=w;i>0;i-=4) c.lineTo(x+i,y+h+rand()*3+Math.cos(i*.06));
  for (let i=h;i>0;i-=4) c.lineTo(x+rand()*3,y+i);
  c.closePath();
  shadow(c,28,-7,17,"#100803bc");
  c.fillStyle = cool?grad(c,x,y,x+w,y+h,"#c0bfbe","#f3efe6","#fcfaf0","#e6e6e2","#c5cdd2"):grad(c,x,y,x+w,y+h,"#d8be91","#f8ead1","#f4e5cb","#e6d1ab","#d3b687"); c.fill();
  shadow(c,0); c.clip();
  rect(c,x,y,w,40,grad(c,0,y,0,y+38,"#ceb38c70","#fffaed00"));
  rect(c,x,y+h-12,w,18,grad(c,0,y+h-12,0,y+h+2,"#b4825200","#af7d4eb0"));
  // Fine fibres lie in both directions, with occasional flecks of pulp.
  for (let i=0;i<3300;i++) {
    const u=x+w*rand(), v=y+h*rand();
    line(c,u,v,u+rand()*16-8,v+rand()*9-4,rand()>.57 ? "#7844181c" : "#fffef755",.4+rand());
  }
  for (let i=0;i<180;i++) dot(c,x+w*rand(),y+h*rand(),.5+rand()*2,"#88451628");
  c.restore();
}
function tape(c,x,y,a,w,rand) {
  c.save(); c.translate(x,y); c.rotate(a);
  const edges = [];
  for (let i=-30;i<=30;i+=3) edges.push([-w/2+rand()*6,i]);
  for (let i=30;i>=-30;i-=3) edges.push([w/2-rand()*6,i]);
  poly(c,edges,grad(c,0,-30,0,30,"#e2c796c0","#ccb686a3","#c8ab6daa","#e9d5aaa0"));
  c.clip();
  for (let i=0;i<112;i++) {
    const b=rand()*60-30;
    line(c,-w/2,b,w/2,b+rand()*1.4,rand()>.52?"#ffefc33a":"#69431315",rand()+.45);
  }
  for (let i=-w/2;i<w/2;i+=7) line(c,i,-30,i+2,30,"#fff3d212",.82);
  c.restore();
}

// Pressed sprig affixed to the corner of the sheet.
function sprig(c,rand) {
  c.save(); c.translate(119,1077); c.rotate(.07);
  c.lineCap = "round";
  for (let j=0;j<3;j++) {
    c.save(); c.rotate([.13,.76,1.18][j]);
    const h = [193,163,205][j];
    c.strokeStyle="#604622"; c.lineWidth=2.4;
    c.beginPath(); c.moveTo(0,0); c.quadraticCurveTo(18,-h*.46,0,-h); c.stroke();
    for (let i=0;i<7;i++) {
      c.save(); c.translate(8-i*.75,-h*(.37+i*.088)); c.rotate((i%2?-1:1)*(.64+rand()*.45));
      const n = 22+rand()*27-i*.8;
      c.beginPath(); c.moveTo(0,0); c.quadraticCurveTo(-15,-n*.38,-3,-n);
      c.quadraticCurveTo(12,-n*.48,0,0);
      c.fillStyle=grad(c,-7,0,7,0,"#554826","#957638","#63592f","#846532"); c.fill();
      line(c,0,0,-3,-n+4,"#dbbe7180",.9);
      c.restore();
    }
    for (let k=0;k<5;k++) {
      c.save(); c.translate((rand()-.5)*34,-h+rand()*22); c.rotate(rand()*2);
      for (let i=0;i<5;i++) {
        c.rotate(tau/5); c.beginPath(); c.ellipse(0,-6,4+rand()*2,7,0,0,tau);
        c.fillStyle=grad(c,-4,-10,5,1,"#b9765d","#873a2d","#54211a"); c.fill();
      }
      dot(c,0,0,3.2,"#c98531"); c.restore();
    }
    c.restore();
  }
  c.restore(); tape(c,148,1041,.68,139,rand);
}
function seal(c,rand) {
  c.save(); c.translate(600,607); c.rotate(-.17);
  shadow(c,13,-4,13,"#3f1206a8");
  c.beginPath();
  for (let i=0;i<160;i++) {
    const a=tau*i/160, r=106+3*Math.cos(9*a)+5*Math.sin(5*a)+rand()*2;
    c.lineTo(r*Math.cos(a),r*Math.sin(a));
  }
  c.closePath();
  c.fillStyle=grad(c,-70,-85,47,101,"#e39980","#7e1724","#b44441","#70131a","#511315"); c.fill();
  shadow(c,0);
  dot(c,0,0,93,grad(c,-10,-88,10,88,"#531416","#94232a","#c36f54","#fdab8c"));
  dot(c,1,0,88,grad(c,-50,-69,45,74,"#70212a","#9a2d32","#88202b","#aa3835"));
  for (let i=0;i<44;i++) {
    const a=tau*i/44; dot(c,78*Math.cos(a),78*Math.sin(a),1.9,"#dc9a65");
  }
  const gold = grad(c,-39,-43,38,42,"#dfae5f","#fff2b1","#c49043","#e6bd72","#9c682c");
  shadow(c,3,0,3,"#540715");
  for (const k of [1,-1]) {
    c.save(); c.scale(k,1);
    c.beginPath(); c.moveTo(3,4); c.bezierCurveTo(6,-15,39,-48,57,-44);
    c.bezierCurveTo(57,-11,44,4,23,6); c.bezierCurveTo(53,11,37,43,24,39);
    c.bezierCurveTo(14,37,9,21,3,4); c.fillStyle=gold; c.fill();
    c.beginPath(); c.moveTo(0,-13); c.quadraticCurveTo(5,-28,17,-32);
    c.strokeStyle=gold; c.lineWidth=2; c.stroke();
    shadow(c,0);
    for (const [x,y] of [[52,-39],[46,-20],[39,-6],[31,31],[30,18]]) {
      line(c,7,6,x,y,"#7d321dbd",1.3);
    }
    c.restore();
  }
  line(c,0,-15,0,22,gold,5.5);
  dot(c,0,-16,3.9,gold); c.restore();
}
function envelope(c,rand) {
  c.save(); c.translate(600,600); c.rotate(-.025); c.translate(-600,-600);
  paper(c,135,291,930,617,rand);
  const lower = [[135,908],[595,525],[1065,908]];
  shadow(c,8,0,-2,"#67370047");
  poly(c,lower,grad(c,580,585,600,908,"#c5a477","#f4ddaf","#e5c99a"));
  shadow(c,14,2,10,"#60321258");
  poly(c,[[135,292],[1065,292],[614,646],[586,646]],grad(c,596,291,565,648,"#e5cda2","#faf0d9","#ead1a6"));
  shadow(c,0);
  line(c,169,301,600,633,"#946f4466",1.6); line(c,600,633,1031,301,"#946f4466",1.6);
  seal(c,rand);
  c.restore();
}

// One inactive layer avoids regenerating wood grain on every pen movement.
let lastPlate;
function plate(c,frame,closed) {
  const key = frame + (closed ? "/sealed" : "/paper");
  if (lastPlate?.key === key) { c.drawImage(lastPlate.canvas,0,0); return; }
  const canvas = c.canvas?.ownerDocument?.createElement("canvas")
    || (typeof OffscreenCanvas !== "undefined" && new OffscreenCanvas(1200,1200));
  if (canvas) canvas.width = canvas.height = 1200;
  const g = canvas?.getContext?.("2d") || c;
  const rand=rng(231409);
  board(g,frame,rand);
  if (closed) envelope(g,rand);
  else {
    g.save(); g.translate(600,600); g.rotate(-.019); g.translate(-600,-600);
    const silver=frame==='minuit';
    paper(g,136,138,928,924,rand,silver);
    if(silver){
      g.strokeStyle='#6b7e8b80';g.lineWidth=1.4;g.strokeRect(158,160,884,880);
      g.strokeStyle='#af905862';g.lineWidth=1;g.strokeRect(163,165,874,870);
      silverCorners(g);
    }else{
      tape(g,313,144,-.047,241,rand); tape(g,905,1059,-.077,237,rand);
      sprig(g,rand);
    }
    g.restore();
  }
  if (g !== c) {
    const grain=g.getImageData(0,0,1200,1200), px=grain.data;
    let state=489124;
    for (let j=0;j<px.length;j+=4) {
      state^=state<<13; state^=state>>>17; state^=state<<5;
      const n=((state&255)-128)*.065;
      px[j]+=n; px[j+1]+=n; px[j+2]+=n;
    }
    g.putImageData(grain,0,0);
    lastPlate={key,canvas}; c.drawImage(canvas,0,0);
  }
}

const splitter = typeof Intl.Segmenter === "function" && new Intl.Segmenter("zh", {granularity:"grapheme"});
function glyphs(s) {
  return splitter ? Array.from(splitter.segment(s),p=>p.segment) : Array.from(s);
}
function font(c,size) { c.font = size + "px " + family; }
function single(c,str,x,y,width,cap,align,color) {
  if (!str) return;
  c.save();
  font(c,cap); const measured=c.measureText(str).width;
  if (measured>width) font(c,Math.max(12,cap*width/measured));
  c.textAlign=align; c.textBaseline="middle"; c.fillStyle=color;
  c.translate(x,y); c.rotate(-.019);
  c.fillText(str,0,0,width); c.restore();
}
function wrap(measure,chars,limit) {
  const lines=[];
  let value="", width=0;
  for (const ch of chars) {
    if (ch==="\n") {
      lines.push(value.trimEnd()); value=""; width=0; continue;
    }
    const advance=measure(ch);
    if (value && width+advance>limit) {
      const gap=value.lastIndexOf(" ");
      if (gap>0 && gap>value.length*.45 && /[a-z0-9]/i.test(ch)) {
        lines.push(value.slice(0,gap)); value=value.slice(gap+1); width=measure(value);
      } else if (/^[，。、？！：；）》」！？,.!?]/.test(ch)) {
        lines.push(value+ch); value=""; width=0; continue;
      } else {
        lines.push(value.trimEnd()); value=""; width=0;
      }
    }
    if (!value && ch===" ") continue;
    value+=ch; width+=advance;
  }
  if (value) lines.push(value);
  return lines;
}
function letter(c,note,top,bottom,color) {
  if (!note) return;
  const rand=rng(100377), height=bottom-top;
  let lines, size, chars=glyphs(note);
  // Reuse normalised glyph advances while fitting, rather than laying out each
  // character at every candidate size on every pointer update.
  font(c,100);
  const widths=new Map();
  const measure=ch=>{
    if (!widths.has(ch)) widths.set(ch,c.measureText(ch).width/100);
    return widths.get(ch);
  };
  // Preserve paragraph breaks. Reflow only exceptionally tall, narrow notes.
  for (const compact of [false,true]) {
    if (compact) chars=glyphs(note.replace(/\s*\n\s*/g," "));
    for (size=74;size>=20;size-=2) {
      lines=wrap(measure,chars,766/size);
      if ((lines.length-1)*size*1.37+size*1.18<=height) break;
    }
    if (size>=30 || compact) break;
  }
  font(c,size);
  const spacing=Math.min(1.68*size,(height-size*1.18)/Math.max(1,lines.length-1));
  const y0=top+(height-(lines.length-1)*spacing)/2;
  c.fillStyle=color; c.textAlign="left"; c.textBaseline="middle";
  for (let i=0;i<lines.length;i++) {
    const s=lines[i];
    c.save(); c.translate(212+rand()*7,y0+spacing*i+7); c.rotate(-.018-rand()*.007);
    c.transform(1,0,-.055,1,0,0);
    if (/^[\p{Script=Han}\p{Punctuation}\s]+$/u.test(s)) {
      c.scale(Math.min(1,769/(c.measureText(s).width||1)),1);
      let x=0;
      for (const ch of glyphs(s)) {
        c.save(); c.translate(x,(rand()-.5)*size*.05); c.rotate((rand()-.5)*.062);
        c.fillText(ch,0,0); c.restore(); x+=c.measureText(ch).width;
      }
    } else c.fillText(s,0,0,769);
    c.restore();
  }
}
function hand(c,marks,color) {
  const [x,y,w,h]=penBox;
  c.save(); c.strokeStyle=color; c.lineWidth=4.5; c.lineCap="round"; c.lineJoin="round";
  const unit=n=>Math.min(1,Math.max(0,n));
  for (const stroke of marks) {
    c.beginPath(); let n=0, u=0,v=0;
    for (const p of stroke) {
      if (!p || !Number.isFinite(p[0]) || !Number.isFinite(p[1])) continue;
      u=x+unit(p[0])*w; v=y+unit(p[1])*h;
      if (n++) c.lineTo(u,v); else c.moveTo(u,v);
    }
    if (n===1) dot(c,u,v,2.25,color);
    else c.stroke();
  }
  c.restore();
}
export function drawBack(ctx,piece={}) {
  const c=ctx, sealed=piece.privateBack===true;
  const frame=selectFrame(piece) || "walnut";
  c.save();
  try {
    c.globalAlpha=1; c.globalCompositeOperation="source-over"; shadow(c,0);
    plate(c,frame,sealed);
    if (sealed) {
      single(c,"背面私藏",604,809,534,55,"center","#59331e");
      return;
    }
    const ink=Object.hasOwn(inks,piece.ink) ? inks[piece.ink] : inks.coffee;
    const title=String(piece.title||"").trim().replace(/\s+/g," ");
    const signature=String(piece.signature||"").trim().replace(/\s+/g," ");
    const note=String(piece.note||"").trim().replace(/\r\n?/g,"\n");
    const marks=Array.isArray(piece.strokes) ? piece.strokes.filter(s=>Array.isArray(s)&&s.length) : [];
    if (title) {
      single(c,title,594,227,752,50,"center",frame==="minuit"?"#40536b":"#734525");
      line(c,217,295,575,288,"#aa844e",1.5); line(c,616,287,978,280,"#aa844e",1.5);
      poly(c,[[596,278],[600,287],[596,296],[592,287]],"#996635");
    }
    letter(c,note,title?320:207,marks.length?681:901,ink);
    if (marks.length) hand(c,marks,ink);
    single(c,signature,996,977,606,57,"right",ink);
  } finally { c.restore(); }
}
