import {checkPatch} from './patch.mjs'
import {artWings,artStickers,butterflyCatalog,ornamentCatalog} from './inventory.mjs'
// The only document type accepted by the editor, letter importer and gallery.
export const species={
 raven:['墨羽凤蝶','亚洲'],morpho:['蓝闪蝶','南美洲'],monarch:['帝王蝶','北美洲'],
 kite:['大帛斑蝶','东南亚'],emerald:['翠带凤蝶','东南亚'],apollo:['阿波罗绢蝶','欧亚高山'],
 tiger:['金凤蝶','欧亚大陆'],peacock:['孔雀蛱蝶','欧洲'],lilac:['紫蓝灰蝶','欧亚大陆']
};
export const paper={ivory:'棉纸',tea:'茶染',mist:'雾蓝',rose:'藕粉',forest:'苔绿',night:'黑绒'};
export const frames={auto:'自动配框',minuit:'月影银框',noir:'黑檀深框',alba:'白蜡木深框',ebony:'乌木鎏金',walnut:'胡桃木',brass:'古铜',silver:'雾银',snow:'象牙白'};
export const captions={auto:'随框',script:'手写印记',title:'作品名',plain:'留白'}
export const damage={none:'完整',rt:'右上翅',rb:'右下翅',lt:'左上翅',lb:'左下翅',right:'右半边',left:'左半边'};
export const materials={flowers:'繁花',leaves:'叠叶',garden:'花叶混拼',pave:'碎钻镶嵌',none:'留白',rose:'玫瑰窗',leaf:'叶脉',crystal:'主钻群镶',paper:'书页',sky:'星云',gold:'金缮',wood:'枝桠',lace:'蕾丝',water:'海浪'};
export const isBotanical=id=>['flowers','leaves','garden'].includes(id)
export const botanyStyle={full:'满铺',veins:'沿脉'}
export const botanySize={fine:'细小',medium:'适中',bold:'大朵'}
export const botanyPalette={spring:'春野',moon:'月白',iris:'雾蓝',amber:'秋色',velvet:'酒红',echo:'随蝶色'}
export const paveStyle={full:'满镶',veins:'镂空翅脉'}
export const paveSize={fine:'细碎',medium:'适中',bold:'大颗'}
export const paveTone={ice:'白钻',blush:'粉钻',tide:'蓝钻',dusk:'黑钻',echo:'随蝶色'}
export const stickers={twig:'枯枝',fern:'蕨叶',vein:'金叶',lavender:'薰衣草',rose:'红玫瑰',daisy:'雏菊',blue:'勿忘我',spray:'满天星',diamond:'钻石',pearl:'珍珠',key:'铜钥匙',moon:'月牙',letter:'旧信纸',tape:'纸胶带',wax:'火漆',lace:'蝴蝶结'};
export const ink={coffee:'棕墨',blue:'靛蓝',berry:'酒红'};

const heritage=['黑彩 红 凤蝶','金属 蓝 虹彩','橙 黑','乳白 透明','绿色 黑','白 红','黄色','橙红 眼斑','紫色']
const drawers='枝叶 枝叶 枝叶 花卉 花卉 花卉 花卉 花卉 宝石 宝石 古物 星象 纸笺 纸笺 纸笺 织物'.split(' ')
export const speciesInfo=Object.fromEntries(Object.entries(species).map(([k,v],i)=>[k,[...v,'初藏','',heritage[i]]]))
export const stickerInfo=Object.fromEntries(Object.entries(stickers).map(([k,v],i)=>[k,[v,drawers[i],'经典']]))
Object.assign(speciesInfo,artWings,butterflyCatalog)
Object.assign(stickerInfo,artStickers,ornamentCatalog)
for(const [k,v] of Object.entries(speciesInfo))species[k]=v.slice(0,2)
for(const [k,v] of Object.entries(stickerInfo))stickers[k]=v[0]
export const mountNames = ['鸢尾浮雕','凡尔赛金','银蔷薇','黑檀镶金','孔雀青','象牙花结','朱漆梅枝','哥特胡桃']
mountNames.forEach((name,i)=>frames['salon'+i]=name)
Object.assign(frames,{smoke:'烟晶细银',inkwood:'漆黑描金',champagne:'香槟浮金',arctic:'云杉白蜡'})
Object.assign(paper,{chalk:'瓷白',slate:'蓝灰',fig:'赤陶',iris:'鸢尾',jade:'青瓷',garnet:'丝绒红'})
const reject=msg=>{throw new Error(msg)};
const obj=o=>o&&typeof o==='object'&&!Array.isArray(o)?o:reject('需要一份有效的标本配方。');
function choice(dict,value,fallback){
 const key=value??fallback;
 if(typeof key!=='string'||!Object.hasOwn(dict,key))reject('有一项材料或设置不在图鉴里。');
 return key
}
function clean(s,n){
 if(s==null)return '';
 if(typeof s!=='string'||Array.from(s).length>n)reject('文字内容有误，最多 '+n+' 字。');
 return s.replace(/[\x00-\x09\x0b-\x1f\x7f\u202a-\u202e\u2066-\u2069]/g,'').trim()
}
const num=(v,min,max,d)=>typeof(v??d)==='number'&&(v??d)>=min&&(v??d)<=max?Number((v??d).toFixed(4)):reject('位置或大小超出了画框。');
function selection(list=[]){
 if(!Array.isArray(list)||list.length>16||list.some(n=>!Number.isInteger(n)||n<1||n>16)||list.length!==new Set(list).size)
   reject('请从图鉴中选择不重复的花材。')
 return [...list]
}
export function normalize(raw){
 const a=obj(raw);
 if(a.v!==undefined&&a.v!==1)reject('请使用第 1 版蝶笺配方。');
 const speciesID=choice(species,a.species);
 const items=a.items??[],strokes=a.strokes??[];
 if(!Array.isArray(items)||items.length>16)reject('最多放 16 件饰物。');
 if(!Array.isArray(strokes)||strokes.length>120)reject('笔迹过长。');
 let n=0;
 const breakAt=choice(damage,a.damage,'none');
 const repair=breakAt==='none'?'none':a.repair==='manual'?'manual':choice(materials,a.repair,'none')
 const handmade=repair==='manual'?{patch:checkPatch(a.patch,stickers,materials)}:{}
 const plants=isBotanical(repair)?{
   botanyStyle:choice(botanyStyle,a.botanyStyle,'full'),
   botanySize:choice(botanySize,a.botanySize,'medium'),
   botanyPalette:choice(botanyPalette,a.botanyPalette,'spring'),
   botanySeed:num(a.botanySeed,0,999999,0),
   botanyFlowers:selection(a.botanyFlowers),
   botanyLeaves:selection(a.botanyLeaves)
 }:{}
 if(isBotanical(repair)&&!Number.isInteger(a.botanySeed??0))reject('请使用整数排布编号。')
 const stones=(repair==='pave'||repair==='crystal')?{
   paveSize:choice(paveSize,a.paveSize,'medium'),
   paveTone:choice(paveTone,a.paveTone,'ice'),
   paveStyle:choice(paveStyle,a.paveStyle,'full'),
   paveSeed:Math.floor(num(a.paveSeed,0,999999,0))
 }:{}
 return {
 v:1,title:clean(a.title,28)||species[speciesID][0],species:speciesID,
 ...(a.caption&&a.caption!=='auto'?{caption:choice(captions,a.caption,'auto')}:{}),
 frame:choice(frames,a.frame,'auto'),paper:choice(paper,a.paper,'ivory'),damage:breakAt,
 repair,...stones,...plants,...handmade,ink:choice(ink,a.ink,'coffee'),
 note:clean(a.note,120),signature:clean(a.signature,18),
 scale:num(a.scale,0.52,1.12,0.95),
 items:items.map(i=>{obj(i);return {kind:choice(stickers,i.kind),x:num(i.x,0,1,.5),y:num(i.y,0,1,.5),size:num(i.size,.04,.72,.21),angle:num(i.angle,-360,360,0),under:i.under===true}}),
 strokes:strokes.map(row=>{
 if(!Array.isArray(row)||!row.length||(n+=row.length)>2400)reject('笔迹过长。');
 return row.map(p=>{if(!Array.isArray(p)||p.length!==2)reject('笔迹格式不正确。');return [num(p[0],0,1),num(p[1],0,1)]})
 })
 }
}
export function selectFrame(piece){
 if(piece.frame!=='auto')return piece.frame;
 if(['m_blush','m_azure','m_frost','m_mint'].includes(piece.species))return ['night','forest','garnet','slate'].includes(piece.paper)?'noir':'alba'
 if(isBotanical(piece.repair)){
   if(piece.botanyPalette==='amber')return 'salon7'
   if(piece.botanyPalette==='iris'||piece.botanyPalette==='moon')return 'salon2'
   if(piece.botanyPalette==='velvet')return 'salon3'
   if(piece.repair==='leaves')return 'salon0'
   return 'salon5'
 }
 if(piece.repair==='pave')return piece.paveTone==='blush'?'champagne':'salon2'
 if(piece.species==='m_1_0'&&piece.paper==='chalk')return 'salon2'
 if(piece.repair==='rose'||piece.species==='raven'&&piece.paper==='ivory')return 'salon3'
 if(piece.paper==='garnet'||piece.repair==='gold')return 'salon1'
 if(piece.paper==='forest'||piece.repair==='leaf')return 'salon0'
 if(piece.repair==='lace'||piece.paper==='rose')return 'salon5'
 if(piece.paper==='iris'||piece.paper==='slate')return 'salon2'
 if(piece.species.startsWith('p_amber')||piece.repair==='paper')return 'salon7'
 if(piece.species.startsWith('p_velvet'))return 'salon6'
 if(piece.species.startsWith('p_spring')||piece.paper==='jade')return 'salon4'
 if(piece.paper==='night'||['crystal','sky','water'].includes(piece.repair))return 'salon2';
 if(['leaf','paper','wood'].includes(piece.repair)||piece.paper==='tea')return 'walnut';
 if(['lilac','apollo'].includes(piece.species)||piece.paper==='rose')return 'snow';
 const shade=speciesInfo[piece.species][4]||'';return /粉|白/.test(shade)?'champagne':/蓝|紫/.test(shade)?'salon3':/黄|红/.test(shade)?'inkwood':'smoke'
}

