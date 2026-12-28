#!/usr/bin/env node
// Local renderer. Artwork, recipes and fonts are read from disk only.
// The gallery server and the list/check commands do not load native modules.
import { createRequire } from "node:module";
import { existsSync, readFileSync, realpathSync } from "node:fs";
import { mkdir, readFile, realpath, stat, writeFile } from "node:fs/promises";
import { dirname, extname, isAbsolute, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

// In the distribution, public/ lives alongside this file. The Sites
// checkout keeps its CLI in opensource/ and shares the studio's assets.
const project = new URL(!existsSync(new URL("./public/model.mjs",import.meta.url)) &&
  existsSync(new URL("../.openai/hosting.json",import.meta.url)) ? "../" : "./",import.meta.url);
const root = fileURLToPath(project);
const maxBytes = 128 * 1024;
const help = `蝶笺 · Wingletter
  node wingletter.mjs inspire
  node wingletter.mjs list [关键词] [--kind species|stickers|all] [--limit 20] [--offset 0]
  node wingletter.mjs check <配方.json|->
  node wingletter.mjs code <配方.json|->
  node wingletter.mjs link <配方.json|->
  node wingletter.mjs render <配方.json|-> <新目录> [--size 2400] [--font 中文字体文件]

用 node wingletter.mjs list 重逢 --kind species 按蝶语选蝶。inspire 有配套 meanings，list 的每项可含 meaning。
list 的 --kind 也可用 paper、frames、captions、damage、materials、ink、paveSize、paveTone、paveStyle、botanySize、botanyPalette、botanyStyle。
默认用 code 生成无网址蝶笺码，在私聊代码块中交付。仅在用户明确需要网址时用 link，网址含站点账号名。可通过标准输入 - 传入配方。
render 可另写离线附件和配方。只需蝶笺码时直接运行 code，不必生成离线文件。
图像依赖仅在首次渲染前安装一次。具体操作见 AI.md。`;

class FriendlyError extends Error {}
function fail(message) { throw new FriendlyError(message); }

function number(value, min, max) {
  if (!/^\d+$/.test(value) || Number(value) < min || Number(value) > max) {
    fail("数值参数超出允许范围，请查阅 --help。");
  }
  return Number(value);
}

function parse(args, allowed) {
  const rest = [];
  const flags = new Map();
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (!arg.startsWith("--")) {
      rest.push(arg);
      continue;
    }
    const key = arg.slice(2);
    if (!allowed.includes(key) || flags.has(key) || !args[i + 1] || args[i + 1].startsWith("--")) {
      fail("未知、重复或缺少参数，请查阅 --help。");
    }
    flags.set(key, args[++i]);
  }
  return { rest, flags };
}

function list(model, args, language) {
  const { rest, flags } = parse(args, ["kind", "limit", "offset", "query"]);
  if (rest.length > 1 || (rest.length && flags.has("query"))) fail("请只给一个查询词，可用空格分隔关键词。");
  const kind = flags.get("kind") || "all";
  const query = (flags.get("query") || rest[0] || "").normalize("NFKC").toLowerCase().trim().split(/\s+/);
  const offset = number(flags.get("offset") ?? "0", 0, 1000000);
  const limit = number(flags.get("limit") ?? "1000000", 1, 1000000);
  const kinds = ["species", "stickers", "paper", "frames", "captions", "damage", "materials", "ink", "paveSize", "paveTone", "paveStyle",
    "botanySize", "botanyPalette", "botanyStyle"];
  if (kind !== "all" && !kinds.includes(kind)) fail("未知材料类别，请查阅 --help。");
  const rows = [];
  for (const type of kinds) {
    if (kind !== "all" && type !== kind) continue;
    for (const [id, item] of Object.entries(model[type])) {
      const info = type === "species" ? model.speciesInfo?.[id] :
        type === "stickers" ? model.stickerInfo?.[id] : null;
      const row = { kind: type, id, info: info ?? item };
      const meaning = language.reading(type,id);
      if (meaning) row.meaning = meaning;
      if (language.matchesReading(type,id,row.info,query)) rows.push(row);
    }
  }
  const matches = rows.slice(offset, offset + limit);
  const end = offset + matches.length;
  console.log(JSON.stringify({ total: rows.length, next: end < rows.length ? end : null, matches }));
}

async function readPiece(file, model) {
  const tooLarge = () => fail("配方超过 128 KiB，请减少笔迹或附加内容。");
  const parts = [];
  if (file === "-") {
    let count = 0;
    for await (const chunk of process.stdin) {
      count += chunk.length;
      if (count > maxBytes) tooLarge();
      parts.push(chunk);
    }
  } else {
    const info = await stat(file).catch(() => null);
    if (!info?.isFile()) fail("请提供可读取的 UTF-8 JSON 文件。");
    if (info.size > maxBytes) tooLarge();
    parts.push(await readFile(file));
  }
  const bytes = Buffer.concat(parts);
  if (bytes.length > maxBytes) tooLarge();
  let raw;
  try {
    const text = new TextDecoder("utf-8", { fatal: true }).decode(bytes).trim();
    const fenced = text.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
    raw = JSON.parse(fenced ? fenced[1] : text);
  } catch {
    fail("配方不是有效的 UTF-8 JSON 对象。请检查引号、逗号与括号。");
  }
  try {
    return model.normalize(raw);
  } catch {
    // Never print parser exceptions or values from the private letter.
    fail("配方未通过检查。请核对图鉴 ID、文字长度、饰物位置和笔迹格式。");
  }
}

const below = (base, target) => {
  const rel = relative(base, target);
  return !(rel === ".." || rel.startsWith(".." + sep) || isAbsolute(rel));
};

async function outputDir(location) {
  const absolute = resolve(location);
  if (await stat(absolute).catch(() => null)) fail("输出目录已存在。为保留原件，请指定一个新的目录名。");
  const parent = await realpath(dirname(absolute)).catch(() => null);
  if (!parent) fail("请先创建输出目录的父目录。");
  if (below(resolve(root, "public"), parent)) fail("不要将私人作品写入公开的 public 目录。");
  return absolute;
}

function engine() {
  let canvas;
  try {
    canvas = createRequire(import.meta.url)("@napi-rs/canvas");
  } catch {
    fail("尚无可用的图像引擎。请在源码根目录运行 npm install --include=optional --ignore-scripts --no-audit --no-fund，再重试。");
  }

  // Adapt the browser's atlas loader without granting it arbitrary URL access.
  const assets = realpathSync(resolve(root, "public"));
  const { Image, createCanvas, Path2D, ImageData, DOMMatrix } = canvas;
  globalThis.OffscreenCanvas = class { constructor(w, h) { return createCanvas(w, h); } };
  globalThis.Path2D = Path2D;
  globalThis.ImageData = ImageData;
  globalThis.DOMMatrix = DOMMatrix;
  globalThis.Image = class LocalImage extends Image {
    set src(src) {
      if (typeof src !== "string" || !/^\/?(?!\/)[^:\\]+$/.test(src)) fail("只能使用随项目提供的本地图像。");
      const path = decodeURIComponent(src.split(/[?#]/)[0]).replace(/^\//, "");
      const file = realpathSync(resolve(assets, path));
      if (!below(assets, file) || !/^\.(?:png|jpe?g|webp|avif)$/i.test(extname(file))) {
        fail("图像必须来自本地素材目录。");
      }
      super.src = readFileSync(file);
    }
    get src() { return super.src; }
  };
  return canvas;
}

function setupFonts(canvas, custom, piece) {
  const fonts = canvas.GlobalFonts;
  if (custom) {
    try {
      if (!/\.(ttf|otf|ttc)$/i.test(custom) || !fonts.registerFromPath(resolve(custom), "Ma Shan Zheng")) {
        fail("字体未载入。");
      }
      fonts.setAlias("Ma Shan Zheng", "Songti SC");
    } catch {
      fail("无法加载指定字体。请使用本机可读取、已获许可的中文 TTF、OTF 或 TTC 文件。");
    }
  } else {
    const names = new Set(fonts.families.map((item) => item.family));
    const regular = ["Songti SC", "STSong", "Noto Serif CJK SC", "Noto Serif SC", "Source Han Serif SC",
      "SimSun", "Microsoft YaHei", "PingFang SC", "Noto Sans CJK SC", "Noto Serif CJK JP", "Noto Sans CJK JP"];
    const add = (alias, candidates) => {
      const name = candidates.find((s) => names.has(s));
      if (name && !names.has(alias)) fonts.setAlias(name, alias);
    };
    add("Songti SC", regular);
    add("Ma Shan Zheng", ["Kaiti SC", "STKaiti", "KaiTi", "DFKai-SB", ...regular]);
  }
  // Catch headless builds whose default font maps every CJK character to one box.
  for (const [text, family] of [[piece.title, "Songti SC"], [piece.note + piece.signature, "Ma Shan Zheng"]]) {
    if (!/\p{Script=Han}/u.test(text)) continue;
    const probe = canvas.createCanvas(72, 72).getContext("2d");
    probe.font = '48px "' + family + '",serif';
    const glyph = (char) => {
      probe.clearRect(0, 0, 72, 72);
      probe.fillText(char, 5, 56);
      return Buffer.from(probe.getImageData(0, 0, 72, 72).data);
    };
    if (glyph("光").equals(glyph("蝶"))) {
      fail("未检测到可用的中文字体。请安装中文字体或以 --font 指定中文字体文件。");
    }
  }
}

async function draw(piece, directory, options) {
  const size = number(options.get("size") ?? "2400", 1200, 3600);
  const canvas = engine();
  setupFonts(canvas, options.get("font"), piece);
  const painter = await import(new URL("./public/paint.mjs",project));
  try {
    await painter.preload();
    if (typeof painter.preparePiece === "function") await painter.preparePiece(piece);
  } catch {
    fail("未能加载本地蝶种或装饰。请检查源码包是否完整，并确认已取回真实的图片文件。");
  }
  const { giftPage, giftImage } = await import("./gift.mjs");
  const images = [], embedded = [];
  for (const back of [false, true]) {
    const surface = canvas.createCanvas(size, size);
    painter.render(surface, piece, back);
    images.push(surface.toBuffer("image/png"));
    embedded.push(giftImage(canvas, surface));
  }
  let sheen;
  if (typeof painter.iridescence === "function") {
    const mask = canvas.createCanvas(1200, 1200);
    await painter.iridescence(mask, piece);
    sheen = giftImage(canvas, mask, 1200, 88);
  }
  const cuts = painter.facetField(piece);
  const {selectFrame} = await import(new URL("./public/model.mjs",project));
  const plate = canvas.createCanvas(1440, 1440), relief = canvas.createCanvas(1440, 1440);
  const petals = painter.silverBase(piece) ? canvas.createCanvas(1440, 1440) : null;
  painter.render(plate, piece, false, -1, relief, petals);
  const {viewerHash,giftCode,publicStudio}=await import(new URL("./public/giving.mjs",project));
  let hash="";
  try { hash=await viewerHash(piece); } catch { /* Keep large artworks available offline. */ }
  const letter = await giftPage(giftImage(canvas, plate), embedded[1], sheen, null, selectFrame(piece), giftImage(canvas, relief), cuts, petals && giftImage(canvas, petals),hash);
  // Never overwrite a previous gift. The output folder is private on POSIX.
  await mkdir(directory, { mode: 0o700 });
  const files = ["front.png", "back.png", "piece.json", "gift.html"];
  const values = [...images, JSON.stringify(piece, null, piece.repair === "manual" ? 0 : 2) + "\n", letter];
  if (hash) {
    files.push("work-code.txt", "work-link.txt");
    values.push(giftCode(hash)+"\n", publicStudio+hash+"\n");
  }
  for (let i = 0; i < files.length; i++) {
    await writeFile(resolve(directory, files[i]), values[i], { mode: 0o600, flag: "wx" });
  }
  console.log(JSON.stringify({ files,size,delivery: hash?
    "默认只把 work-code.txt 中的一行蝶笺码放在代码块私发。仅在明确需要链接时发 work-link.txt 里的网址。":
    "配方较大。请私发 piece.json 供收件人在「打开回信」导入。"}));
}

async function main() {
  const [command, ...args] = process.argv.slice(2);
  if (!command || command === "--help" || command === "-h" || command === "help") return console.log(help);
  const model = await import(new URL("./public/model.mjs",project));
  const meanings = () => import(new URL("./public/meanings.mjs",project));
  if (command === "inspire") {
    const {reading} = await meanings();
    const sample=(table,n,pred=()=>true)=>{
      const pool=Object.entries(table).filter(([id])=>pred(id))
      const out={}
      while(pool.length&&n-->0){
        const [key,val]=pool.splice(Math.floor(Math.random()*pool.length),1)[0]
        out[key]=val
      }
      return out
    }
    const tray={
      species:{...sample(model.speciesInfo,6,k=>k.startsWith('m_')),...sample(model.speciesInfo,5,k=>k.startsWith('b_')),...sample(model.speciesInfo,4,k=>k.startsWith('p_'))},
      stickers:sample(model.stickerInfo,22),frame:sample(model.frames,6),
      paper:model.paper,damage:model.damage,repair:model.materials,ink:model.ink,paveSize:model.paveSize,paveTone:model.paveTone,paveStyle:model.paveStyle,
      botanySize:model.botanySize,botanyPalette:model.botanyPalette,botanyStyle:model.botanyStyle
    }
    tray.meanings = {};
    for (const [kind,collection] of Object.entries(tray)) {
      const type = ({frame:"frames",repair:"materials"})[kind] || kind;
      const entries = Object.keys(collection).map(id => [id,reading(type,id)]).filter(([,text])=>text);
      if(entries.length)tray.meanings[kind]=Object.fromEntries(entries);
    }
    return console.log(JSON.stringify(tray))
  }
  if (command === "list") return list(model, args, await meanings());
  if (command === "link" || command === "code") {
    if(args.length!==1)fail("请提供一个配方文件或标准输入。");
    const piece=await readPiece(args[0],model);
    const {viewerHash,giftCode,publicStudio}=await import(new URL("./public/giving.mjs",project));
    let hash;
    try { hash=await viewerHash(piece); } catch { fail("配方过大，请私发配方 JSON，收件人可在蝶笺的「打开回信」中导入。"); }
    console.log(command==="code"?giftCode(hash):publicStudio+hash);
    return;
  }
  if (command !== "check" && command !== "render") fail("请使用 inspire、list、check、code、link、render 或 --help。");
  const { rest, flags } = parse(args, command === "check" ? [] : ["font", "size"]);
  if (rest.length !== (command === "check" ? 1 : 2)) fail("输入或输出参数不完整，请查阅 --help。");
  const piece = await readPiece(rest[0], model);
  if (command === "check") return console.log('{"ok":true}');
  await draw(piece, await outputDir(rest[1]), flags);
}

main().catch((err) => {
  console.error(err instanceof FriendlyError ? err.message :
    "生成失败。请检查源码包、字体、输出路径及可用空间。未确认的输出请勿作为成品交付。");
  process.exitCode = 1;
});
