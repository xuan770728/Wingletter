// Build a single, network-free keepsake. Never interpolate letter text, user
// paths or recipe JSON into page markup. Only images and escaped cut geometry enter.
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";

import { existsSync } from "node:fs";

// The open-source distribution puts gift.mjs beside public/. In the site
// source checkout the CLI templates live one directory below public/.
const assets = new URL(existsSync(new URL("./public/motion.mjs", import.meta.url))
  ? "./public/" : "../public/", import.meta.url);

// This function and bindMotion are embedded verbatim into the offline gift.
function holdToTurn(bindMotion,facetLamp,cuts) {
  const byId = id => document.getElementById(id);
  const stage = byId("stage"), shell = byId("shell"), shade = byId("shade");
  const front = byId("front"), back = byId("back"), bead = byId("bead");
  const rainbow = byId("rainbow"), stars = byId("glints");
  const carrier = byId("carrier"), crown = byId("crown"), glass = byId("glass");
  const west = byId("west"), east = byId("east");
  const north = byId("north"), south = byId("south");
  const dimmer = byId("dimmer"), backDimmer = byId("backDimmer");
  const hint = byId("hint"), left = byId("left"), right = byId("right");
  const relight=cuts?.length?facetLamp(byId("facetLight"),cuts):null;
  let visible = null;
  const turn = bindMotion(stage, {
    paint(turns, pitch, quiet) {
      const radians = turns * Math.PI, elevation = pitch * Math.PI / 180;
      const cp = Math.cos(elevation), cosine = Math.cos(radians) * cp;
      const s = Math.sin(radians) * cp, v = Math.sin(elevation);
      const lean = Math.hypot(s, v);
      const light = quiet || lean < .00001 ? 0 : s;
      const rise = quiet || lean < .00001 ? 0 : v;
      const face = Math.acos(Math.max(-1, Math.min(1, cosine))) / Math.PI;
      const fit = 1 / (1 + Math.max(0, Math.abs(cp) + Math.abs(v * Math.sin(radians)) - 1) + .065 * lean * lean);
      shell.style.transform = "scale3d(" + fit + "," + fit + "," + fit + ") rotateX(" + pitch + "deg) rotateY(" + turns * 180 + "deg)";
      shade.style.transform = "translate3d(" + (-5 * s) + "%," + (5 * v) + "%,0) matrix(" +
        Math.cos(radians) + "," + (v * Math.sin(radians)) + ",0," + cp + ",0,0)";
      shade.style.opacity = .64 - .3 * lean;
      (cosine < 0 ? backDimmer : dimmer).style.opacity = .33 * (light * light + rise * rise);
      if (cosine >= 0) {
        relight?.(light,rise);
        if (carrier) carrier.style.transform = "translate3d(" + light * 2.1 + "%," + (-rise * 2.1) + "%,0)";
        if (crown) crown.style.transform = "translate3d(" + light * .68 + "%," + (-rise * .68) + "%,0)";
        const wall = .18 / Math.max(.18, cosine);
        west.style.transform = "scaleX(" + Math.max(0, -light * wall) + ")";
        east.style.transform = "scaleX(" + Math.max(0, light * wall) + ")";
        north.style.transform = "scaleY(" + Math.max(0, rise * wall) + ")";
        south.style.transform = "scaleY(" + Math.max(0, -rise * wall) + ")";
        glass.style.transform = "translate3d(" + (-light * 168) + "%," + (rise * 141 + light * 3) + "%,0)";
        glass.style.opacity = .23 + .33 * (light * light + rise * rise);
      }
      if (rainbow) {
        rainbow.style.opacity = quiet ? .08 : .05 + .88 * Math.min(1, lean * 2.6);
        rainbow.style.setProperty("--spot", (50 + light * 56 + rise * 49) + "%");
      }
      if (stars) {
        const sweep = light + rise * .76;
        stars.style.opacity = Math.min(1, Math.abs(sweep) * 14);
        stars.style.setProperty("--spark", ((sweep < 0 ? 100 : 0) + sweep * 166) + "%");
      }
      bead.style.transform = "translateX(" + face * 100 + "%)";
      stage.setAttribute("aria-valuenow", String(Math.round(face * 100)));
      const current = face >= .5;
      if (current === visible) return;
      visible = current;
      front.setAttribute("aria-hidden", String(current));
      back.setAttribute("aria-hidden", String(!current));
      stage.setAttribute("aria-valuetext", current ? "背面信笺" : "正面标本");
      left.classList.toggle("on", !current);
      right.classList.toggle("on", current);
      hint.textContent = current ? "慢拖看角度 · 快滑翻回" : "慢拖看角度 · 快滑翻面";
    },
  }, document);
  byId("flip").onclick = () => turn.flip();
  byId("straighten").onclick = () => turn.straighten();
}

export function giftImage(canvas, surface, maxWidth = 1600, quality = 92) {
  const size = Math.min(maxWidth, surface.width);
  const sheet = canvas.createCanvas(size, size);
  const context = sheet.getContext("2d");
  context.imageSmoothingQuality = "high";
  context.drawImage(surface, 0, 0, size, size);
  return sheet.toBuffer("image/webp", quality);
}

export async function giftPage(front, back, sheen, glints, frame, relief, cuts=[], petals=null,viewer="") {
  // Only a known, encoded recipe may leave this offline page on an explicit click.
  const href = typeof viewer==="string"&&viewer.length<=8192&&/^#gift\/(?:v1|z1)\/[A-Za-z0-9_-]+$/.test(viewer)
    ? "https://wingletter-atelier.xuan770728.chatgpt.site/"+viewer : "";
  const online = href ? '<a class="viewer" rel="noreferrer" href="'+href+'">进入蝶笺观赏台　·　编辑与送展 ↗</a>' : "";
  // Only these known geometry profiles are allowed into the HTML attribute.
  const profile = typeof frame === "string" && /^(?:minuit|noir|alba|salon[0-7])$/.test(frame) ? frame : "legacy";
  const optics = await readFile(new URL("turntable.css", assets), "utf8");
  const uri = (bytes) => "data:image/webp;base64," + bytes.toString("base64");
  const desk = await readFile(new URL("art/silk.webp", assets));
  const shimmer = (sheen ? '<img id="rainbow" src="' + uri(sheen) + '" alt="" draggable="false">' : '');
  const spark = (cuts.length?'<canvas id="facetLight" width="900" height="900" aria-hidden="true"></canvas>':'')+
    (!cuts.length && glints ? '<img id="glints" src="' + uri(glints) + '" alt="" draggable="false">' : '');
  const highlight = shimmer + (petals ? '<div class="wl-crown" id="crown"><img src="' +
    uri(petals) + '" alt="" draggable="false">' + spark + '</div>' : spark);
  const subject = relief ? '<div class="float-window"><div id="carrier" class="wl-carrier"><img id="relief" src="' +
    uri(relief) + '" alt="" draggable="false">' + highlight + '</div></div>' : highlight;
  const { bindMotion } = await import(new URL("motion.mjs", assets));
  const {facetLamp}=await import(new URL('facets.mjs',assets));
  const opticsData=JSON.stringify(cuts,(_,value)=>typeof value==='number'?Math.round(value*10000)/10000:value)
    .replace(/[<>&\u2028\u2029]/g,ch=>'\\u'+ch.charCodeAt(0).toString(16).padStart(4,"0"));
  const script = ("(" + holdToTurn.toString() + ")(" + bindMotion.toString() + "," + facetLamp.toString()+","+opticsData+");").replace(/\r\n?/g, "\n");
  const hash = createHash("sha256").update(script).digest("base64");
  return `<!doctype html>
<html lang="zh-Hans">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'; script-src 'sha256-${hash}'; base-uri 'none'; form-action 'none'">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#665542">
<meta name="referrer" content="no-referrer">
<title>蝶笺 · Wingletter</title>
<style>
*{box-sizing:border-box}
html{background:#665542;color:#f5f5f2;color-scheme:dark}
body{margin:0;min-height:100vh;min-height:100dvh;display:grid;place-items:center;font-family:"Songti SC",STSong,"Noto Serif CJK SC","Source Han Serif SC",SimSun,serif;overflow-x:hidden}
body:before{content:"";position:fixed;inset:0;z-index:-1;background:linear-gradient(#211a13b0,transparent 30% 69%,#21170fab),url("${uri(desk)}") 50% 50%/cover no-repeat;filter:saturate(.79)}
main{min-width:0;display:grid;justify-items:center;align-content:center;gap:clamp(22px,5svh,52px);padding:max(env(safe-area-inset-top),22px) 0 max(env(safe-area-inset-bottom),22px)}
header{text-align:center;text-shadow:0 1px 9px #000b}
h1{font-size:clamp(21px,3.2svh,30px);font-weight:400;margin:0;line-height:1.35;letter-spacing:.32em;text-indent:.32em}
.brand{font:12px/1.2 Georgia,"Times New Roman",serif;letter-spacing:.37em;text-indent:.37em;color:#d6dade;margin-top:8px;display:flex;align-items:center;justify-content:center;gap:15px}
.brand:before,.brand:after{content:"";height:1px;width:34px;background:linear-gradient(to right,transparent,#d9d9de8c)}
.brand:after{transform:rotate(180deg)}
#stage{--spot:50%;--spark:50%;--depth:clamp(10px,3.6vw,26px);--rim:calc(var(--depth) / 2);--edge:var(--depth);position:relative;width:min(95vw,74vh,1060px);width:min(95vw,calc(100dvh - 210px),1060px);min-width:min(52vw,236px);aspect-ratio:1;perspective:clamp(1100px,168vw,2450px);touch-action:none;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;-webkit-touch-callout:none;cursor:grab}
#stage.gripped{cursor:grabbing}
#stage:focus-visible{outline:1px solid #d7dce5;outline-offset:13px}
#shade{position:absolute;inset:3%;border-radius:4px;background:#020307;box-shadow:0 21px 45px 20px #000;filter:blur(10px);opacity:.64}
#shell{position:absolute;inset:0;transform-style:preserve-3d;will-change:transform}
#stage *{pointer-events:none}
.face,.edge{position:absolute;-webkit-backface-visibility:hidden;backface-visibility:hidden}
.face{inset:0;isolation:isolate;overflow:hidden}
.face img{width:100%;height:100%;display:block;object-fit:contain}
#front{transform:translateZ(var(--rim))}
#back{transform:rotateY(180deg) translateZ(var(--rim))}
.edge{top:0;bottom:0;width:var(--edge);background:linear-gradient(90deg,#251e19,#6e6152 10%,#24201f 22%,#4f4740 48%,#1e1d1b 81%,#776d5c 90%,#161313);box-shadow:inset 0 0 1px #dad2b44d}
.edge.a{left:calc(-1 * var(--rim));transform:rotateY(-90deg)}
.edge.b{right:calc(-1 * var(--rim));transform:rotateY(90deg)}
.face:before{content:"";position:absolute;inset:1.6%;background:#0a0907;z-index:-1}
${optics}
#relief{position:absolute;inset:0}
#rainbow,#glints{position:absolute;inset:0;mix-blend-mode:screen;-webkit-mask-image:var(--mask);mask-image:var(--mask)}
#rainbow{opacity:.05;--mask:linear-gradient(109deg,transparent calc(var(--spot) - 29%),#000 var(--spot),transparent calc(var(--spot) + 30%))}
#glints{opacity:0;--mask:linear-gradient(107deg,transparent calc(var(--spark) - 8%),#000 var(--spark),transparent calc(var(--spark) + 8%))}
.viewer{font-size:15px;letter-spacing:.06em;display:inline-flex;align-items:center;justify-content:center;min-height:42px;color:#f5e8cf;text-underline-offset:5px}
footer{display:grid;gap:14px;justify-items:center;text-shadow:0 2px 8px #020203;line-height:1.6;color:#f3f2ee}
#hint{font-size:14px;letter-spacing:.09em;text-indent:.09em;margin:0}
.controls{display:flex;gap:12px;align-items:center}
.controls button{background:#0f171d55;border:1px solid #d9c3a554;color:#ead7b6;border-radius:22px;min-height:42px;padding:0 16px;font:inherit;font-size:14px;letter-spacing:.1em;cursor:pointer;touch-action:manipulation}
.controls button:active{background:#d9c3a529}
@media(max-width:345px){.controls{gap:5px}.controls button{padding:0 10px}#hint{font-size:12px}}
.measure{display:flex;align-items:center;gap:14px;font-size:13px;letter-spacing:.14em;color:#b2b4bc}
.measure .on{color:#fff}
.track{position:relative;width:114px;height:1px;background:#dadce459}
#bead{position:absolute;inset:0}#bead:before{content:"";position:absolute;width:7px;height:7px;left:0;top:0;background:#e7e8ed;transform:translate(-50%,-50%) rotate(45deg);box-shadow:0 0 7px #e7eaf445}
@media(max-aspect-ratio:4/5){body:before{background-position:23% center}}
@media(max-height:540px) and (min-aspect-ratio:1/1){
main{grid-template-columns:auto auto;gap:20px 24px;padding:14px 0}
#stage{grid-row:1/3;width:min(56vw,80svh);min-width:0}
header{align-self:end}footer{align-self:start}.track{width:64px}.brand:before,.brand:after{width:12px}#hint{font-size:14px;letter-spacing:0}
}
@media(max-width:540px) and (max-height:540px){main{grid-template-columns:1fr;gap:16px}#stage{grid-row:2;width:min(58svh,76vw)}footer{gap:5px}.brand{margin-top:2px}}
@media(prefers-reduced-motion:reduce){#rainbow{opacity:.12}}
</style>
<noscript><style>
main{grid-template-columns:1fr}
#stage{height:auto;aspect-ratio:auto;grid-row:auto}
#shell{position:static;display:grid;gap:20px}
#front,#back{position:relative;transform:none}
#shade,.edge,footer{display:none}
</style></noscript>
</head>
<body>
<main>
<header><h1>蝶笺</h1><div class="brand">WINGLETTER</div></header>
<div id="stage" class="wl-turn" data-frame="${profile}" tabindex="0" role="slider" aria-label="按住画框向任意方向拖动查看。滑动或按左右方向键翻面，按 Home 回正" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" aria-valuetext="正面标本">
<div id="shade"></div>
<div id="shell">
  <div class="edge a"></div><div class="edge b"></div>
  <div id="front" class="face"><img src="${uri(front)}" alt="装裱好的蝴蝶标本" draggable="false">${subject}
    <div class="wl-recess" aria-hidden="true"><span id="west" class="wl-wall"></span><span id="east" class="wl-wall"></span><span id="north" class="wl-wall-y"></span><span id="south" class="wl-wall-y"></span></div>
    <div class="glint" aria-hidden="true"><span id="glass" class="wl-reflection"><span class="wl-sill"></span></span></div><span id="dimmer" class="wl-shade"></span>
  </div>
  <div id="back" class="face" aria-hidden="true"><img src="${uri(back)}" alt="写在背面的信笺" draggable="false"><span id="backDimmer" class="wl-shade"></span></div>
</div>
</div>
<footer><div class="measure" aria-hidden="true"><span id="left" class="on">正面</span><span class="track"><i id="bead"></i></span><span id="right">背面</span></div>
<div class="controls"><p id="hint">慢拖看角度 · 快滑翻面</p><button type="button" id="flip">翻面</button><button type="button" id="straighten">回正</button></div>${online}</footer>
</main>
<script>${script}</script>
</body>
</html>`;
}
