/**
 * Hand-drawn cabinet of curiosities. Geometry is in 512-unit tiles. All
 * irregularities repeat from the ornament ID, even after export and reload.
 * Nothing is painted at import time. No fonts, bitmaps, or DOM calls.
 */
const drawers = {
  矿石: [
    ['amethyst','紫晶洞','紫水晶 晶簇 geode'],['quartz','白水晶柱','透明 六棱 crystal'],['fluorite','萤石方晶','蓝绿 立方 fluorite'],['malachite','孔雀石','绿 同心纹 malachite'],['agate','玛瑙切片','条纹 红 agate'],
    ['tourmaline','西瓜碧玺','粉绿 tourmaline'],['pyrite','黄铁矿','金属 pyrite'],['celestite','天青石簇','晶体 蓝 celestite'],['obsidian','黑曜石箭镞','火山 石器 obsidian'],['amber','虫珀','琥珀 化石 amber']
  ],
  宝石: [
    ['ruby','鸽血红心','红宝石 heart ruby'],['sapphire','蓝宝石泪滴','水滴 蓝 sapphire'],['emerald','祖母绿阶梯切','绿 emerald'],['opal','欧泊蛋面','澳宝 opal'],['spinel','尖晶星','粉色 星 spinel'],
    ['trillion','三角黄钻','金黄 triangle diamond'],['ice','冰蓝马眼','海蓝宝 aquamarine'],['peridot','橄榄石方枕','绿 peridot'],['moonstone','月光石圆珠','蓝光 moonstone'],['garnet','石榴石玫瑰切','红 garnet']
  ],
  金工: [
    ['locket','珐琅相盒','吊坠 金 pendant'],['brooch','银丝鸢尾','花 贵金属 银 brooch'],['halo','珍珠冠冕','王冠 珠宝 crown'],['rivet','蔷薇铆钉','花 brass'],['filigree','鎏金花角','边角 边框 角花 corner'],
    ['ring','蓝钻指环','戒指 钻石 ring'],['chain','黄铜锁链','项链 chain'],['ear','流苏耳坠','金丝 宝石 耳环 earring'],['cross','石榴十字','十字架 圣物 cross'],['wing','银翼胸针','翅膀 羽毛 wing']
  ],
  织物: [
    ['doily','钩织花垫','蕾丝 圆 lace'],['laceband','扇贝花边','蕾丝 边条 lace'],['ribbon','绯红缎带','丝带 红 ribbon'],['tassel','靛蓝穗子','绳结 流苏 tassel'],['plaid','格纹布片','苏格兰 方格 plaid'],
    ['rosette','丝绒勋花','勋章 丝带 rosette'],['spool','绣线轴','缝纫 spool'],['fan','折扇','丝绸 fan'],['stitch','十字绣心','刺绣 heart'],['knot','盘长结','中国结 绳 knot']
  ],
  邮票: [
    ['postpine','雪松邮票','植物 松树 stamp'],['postwave','远航邮票','海洋 帆船 stamp'],['postrose','蔷薇邮票','花 stamp'],['postbird','飞燕邮票','鸟 stamp'],['postpeak','山巅邮票','山峰 风景 stamp'],
    ['poststar','月出邮票','星月 夜 stamp'],['postshell','扇贝邮票','海洋 stamp'],['postlamp','灯塔邮票','海岸 stamp'],['postbee','蜜蜂邮票','昆虫 stamp'],['postfern','蕨类邮票','植物 stamp']
  ],
  古物: [
    ['watch','银怀表','时间 表 watch'],['glass','古董放大镜','镜片 magnifier'],['hour','沙漏','时间 hourglass'],['bottle','标本瓶','玻璃 软木塞 bottle'],['lock','铜挂锁','古董 lock'],
    ['compass','指南针','罗盘 航海 compass'],['lamp','风灯','灯火 烛光 lantern'],['ink','墨水瓶','书写 ink'],['bell','黄铜铃','钟声 bell'],['scissors','刺绣剪','剪刀 手工 scissors']
  ],
  纸笺: [
    ['tag','牛皮纸签','标签 吊牌 tag'],['ticket','旧车票','票根 ticket'],['book','摊开的书','古籍 书页 book'],['scroll','羊皮卷','卷轴 scroll'],['plane','纸飞机','折纸 plane'],
    ['letter','封蜡信笺','信封 裁纸 envelope'],['crane','千纸鹤','折纸 crane'],['map','航海图','藏宝图 地图 map'],['memo','方格笔记','手账 纸张 memo'],['cut','剪纸窗花','纸艺 花纹 papercut']
  ],
  星象: [
    ['sun','太阳纹章','阳光 太阳 sun'],['orbit','行星环','土星 宇宙 saturn'],['starmap','星图盘','星座 夜空 chart'],['comet','长尾彗星','流星 comet'],['eclipse','日全食','日蚀 eclipse'],
    ['phases','月相链','天体 月亮 moon'],['star','八芒星','星辰 星星 star'],['armillary','浑天仪','天球仪 sphere'],['dipper','北斗七星','星座 dipper'],['luna','满月','月球 moon']
  ],
  花卉: [
    ['poppy','虞美人','红花 poppy'],['pansy','三色堇','紫花 pansy'],['sunflower','向日葵','黄花 sunflower'],['cherry','樱花','粉花 cherry blossom'],['lily','百合花','白花 lily'],
    ['thistle','蓝刺头','蓝花 thistle'],['lotus','睡莲','水生 lotus'],['mallow','木槿','粉红 hibiscus'],['edelweiss','雪绒花','高山 edelweiss'],['cosmos','秋英','波斯菊 cosmos']
  ],
  枝叶: [
    ['ginkgo','银杏叶','秋叶 黄 ginkgo'],['maple','红枫','落叶 maple'],['eucalyptus','尤加利','圆叶 eucalyptus'],['oak','橡实与栎叶','果实 橡果 oak'],['holly','冬青果','浆果 红 holly'],
    ['olive','橄榄枝','绿叶 olive'],['pine','松果','球果 pinecone'],['clover','四叶草','幸运 草 clover'],['monstera','龟背竹','热带 monstera'],['seed','蒲公英种子','飞絮 绒毛 seed']
  ],
  海洋: [
    ['scallop','扇贝','贝壳 scallop'],['nautilus','鹦鹉螺','螺旋 化石 nautilus'],['starfish','海星','五角 starfish'],['coral','红珊瑚','珊瑚枝 coral'],['oyster','珍珠母贝','珍珠 oyster'],
    ['jelly','月光水母','海底 jellyfish'],['urchin','海胆壳','棘皮 urchin'],['kelp','海藻','海草 kelp'],['anchor','船锚','航海 anchor'],['seahorse','海马','鱼 seahorse']
  ],
  羽翎: [
    ['peafowl','孔雀眼翎','羽毛 蓝绿 peacock'],['jay','松鸦横斑羽','蓝斑 jay'],['owl','鸮羽','猫头鹰 斑点 owl'],['swan','天鹅白翎','白色 swan'],['pheasant','雉鸡尾羽','长羽 pheasant'],
    ['macaw','金刚鹦鹉羽','彩色 parrot'],['down','绒羽','绒毛 down'],['magpie','喜鹊羽','黑白 magpie'],['guinea','珍珠鸡羽','圆点 spots'],['flock','双翎','一对 飞羽 pair']
  ]
};

export const ornamentCatalog = {};
const index = new Map();
for (const [category, entries] of Object.entries(drawers)) {
  entries.forEach(([id,name,keywords],i) => {
    const key = "o_" + id;
    ornamentCatalog[key] = [name,category,keywords];
    index.set(key,[category,i]);
  });
}

const T = Math.PI*2;
const G = ['#49210e','#a65e26','#fff0aa','#cc8635','#78411b','#f9ce73','#6a351b'];
const S = ['#302f3b','#837f7a','#fffdf6','#b1b6bd','#52515d','#e6e6df','#373237'];
const P = ['#99633b','#e0c6a0','#fff0ce','#e9d1a6','#c69563'];
const sea = ['#102f3e','#237b86','#9cd8c9','#487988','#092b41'];
const ruby = ['#480e1c','#971a37','#fd7974','#cd163f','#4c091c'];
const gold = '#ffe4a1', dark = '#261407', cream='#fff2ce', ivory='#fff8e6';
const at=(r,a)=>[r*Math.cos(a),r*Math.sin(a)];
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const verts=(n,r,a=-T/4)=>seq(n,i=>at(r,a+T*i/n));

/** Draw a single unrotated sticker. The caller owns placement and drop shadow. */
export function drawOrnament(c,key,size=512) {
  if(!index.has(key) || !(size>0)) return;
  const [category,i] = index.get(key);
  let seed=14693;
  for(const ch of key) seed=Math.imul(seed^ch.charCodeAt(0),16777619);
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  const choose=colors=>colors[Math.floor(rnd()*colors.length)];
  const stops=(g,cols)=>{cols.forEach((col,j)=>g.addColorStop(j/(cols.length-1),col));return g};
  const l=(x,y,u,v,cols)=>stops(c.createLinearGradient(x,y,u,v),cols);
  const r=(x,y,z,cols)=>stops(c.createRadialGradient(x,y,0,x,y,z),cols);
  const metal=(w=180,p=G)=>l(-w*.9,-w,w*.85,w,p);
  const sub=(x,y,a,f,sx=1,sy=sx)=>{
    c.save(); c.translate(x,y); c.rotate(a); c.scale(sx,sy); f(); c.restore();
  };
  function radial(n,f,a=0) {for(let j=0;j<n;j++)sub(0,0,T*j/n+a,()=>f(j))}
  function shape(fill,edge,width=1) {
    if(fill){c.fillStyle=fill;c.fill()}
    if(edge){c.lineWidth=width;c.strokeStyle=edge;c.stroke()}
  }
  function o(x,y,w,h,fill,edge,b=1,angle=0) {
    c.beginPath(); c.ellipse(x,y,w,h,angle,0,T); shape(fill,edge,b);
  }
  function d(x,y,z,fill,edge,b) {o(x,y,z,z,fill,edge,b)}
  function box(x,y,w,h,fill,edge,b=1) {
    if(fill){c.fillStyle=fill;c.fillRect(x,y,w,h)}
    if(edge){c.strokeStyle=edge;c.lineWidth=b;c.strokeRect(x,y,w,h)}
  }
  function poly(pts,fill,edge,b=1) {
    c.beginPath(); c.moveTo(...pts[0]);
    for(let j=1;j<pts.length;j++) c.lineTo(...pts[j]);
    if(fill) c.closePath();
    shape(fill,edge,b);
  }
  function line(a,b,x,y,col,w=1){poly([[a,b],[x,y]],null,col,w)}
  // Small absolute path notation: endpoint, quadratic, or cubic control tuple.
  function path(start,curves,fill,edge,b=1) {
    c.beginPath(); c.moveTo(...start);
    for(const a of curves) {
      if(a.length===6)c.bezierCurveTo(...a);
      else if(a.length===4)c.quadraticCurveTo(...a);
      else c.lineTo(...a);
    }
    if(fill)c.closePath();
    shape(fill,edge,b);
  }
  function inside(fn){c.save();c.clip();fn();c.restore()}
  function tooth(n,a,b,fill,edge,w=1,angle=-T/4) {
    poly(seq(n*2,j=>at(j%2?b:a,angle+T*j/(2*n))),fill,edge,w);
  }
  function grain(n=800,w=450,alpha=1){
    c.save(); c.globalAlpha*=alpha;
    for(let j=0;j<n;j++) {
      const s=.65+3*rnd()**4;
      box((rnd()-.5)*w,(rnd()-.5)*w,s,s*.76,rnd()>.48?'#ffffe458':'#290f1240');
    }
    c.restore();
  }
  function bead(x,y,s,p=G) {
    d(x,y,s,r(x-s*.32,y-s*.42,s*1.44,[p[2],p[3],p[1],p[0],p[5]||cream]),p[0],s*.067);
    d(x-s*.31,y-s*.41,s*.17,'#fffce5cb');
  }
  function pearl(x,y,s) {
    d(x,y,s,r(x-s*.34,y-s*.43,s*1.45,['#fff','#fff8df','#f7dac1','#b59a95','#6d646e','#ede4df']),'#684039ac',1.4);
    o(x-s*.28,y-s*.36,s*.23,s*.15,'#ffffffcf',null,0,-.6);
  }
  function glint(x,y,s){
    d(x,y,s,r(x,y,s,['#fffff6bf','#fffee700']));
    sub(x,y,0,()=>tooth(4,s,s*.085,'#fffff3'),.82,1);
  }
  function torus(x,y,s,z,p=G) {
    d(x,y,s,null,p[0],z+2);
    d(x,y,s,null,l(x-s,y-s,x+s,y+s,p),z);
    d(x,y,s-z*.22,null,'#fffecf85',z*.12);
  }
  function coin(x,y,s,p=G) {
    d(x,y,s,l(x-s,y-s,x+s,y+s,p),dark,2);
    d(x,y,s*.89,null,p[0],s*.034);
    d(x,y,s*.86,null,p[2],s*.018);
  }

  c.save();
  try {
    c.translate(size/2,size/2); c.scale(size/512,size/512);
    c.lineJoin='round'; c.lineCap='round';
    // Keep the visual centre of asymmetric pieces on the selection handle.
    const fit = {
      o_halo:[0,0,.92],o_wing:[5,56,.91],o_knot:[0,0,.97],
      o_lock:[0,17,.99],o_ink:[0,-14,1.07],o_pansy:[0,2,1.08],
      o_thistle:[0,0,1.13],o_oak:[-4,1,1.07],o_nautilus:[-72,-43,1.41],
      o_jay:[21,8,1.11],o_swan:[2,-4,1.34],o_macaw:[-13,-6,1.15],
      o_magpie:[31,0,1.14],o_flock:[-15,-4,1.27]
    }[key];
    if (fit) { c.translate(fit[0],fit[1]); c.scale(fit[2],fit[2]); }
    switch(category) {
      case '矿石': raw(); break;
      case '宝石': jewel(); break;
      case '金工': jewellery(); break;
      case '织物': textiles(); break;
      case '邮票': stamp(); break;
      case '古物': antiques(); break;
      case '纸笺': paper(); break;
      case '星象': celestial(); break;
      case '花卉': bloom(i); break;
      case '枝叶': leaves(); break;
      case '海洋': marine(); break;
      case '羽翎': plume(); break;
    }
  } finally {c.restore()}

  // Cut stones have a crown of alternating triangular facets. The table
  // inherits a second, inverted pavilion visible through the upper cuts.
  function cut(points,colors,table=.58) {
    const shine=metal(185,colors);
    poly(points,shine,colors[0],4);
    inside(()=>{
      const inner=points.map(([x,y])=>[x*table-5,y*table-12]);
      const fan=(a,b)=>{
        for(let j=0;j<a.length;j++) {
          const k=(j+1)%a.length;
          poly([a[j],b[j],a[k]],choose(colors),'#feffe529',1.1);
          poly([b[j],b[k],a[k]],l(...b[j],...a[k],[choose(colors),colors[2],choose(colors)]),'#ffffe44f',1);
          if(j%3===0)poly([a[j],b[j],a[k]],'#fffff578');
        }
      };
      fan(points,inner);
      fan(inner,inner.map(([x,y])=>[x*.11+13,y*.11+18]));
      poly(inner,l(-78,-91,76,98,['#ffffffc5',colors[1]+'a3',colors[0]+'b3',colors[2]+'9e']),'#fff5d9ca',2.1);
      poly([[-270,-139],[105,-202],[-88,226],[-240,205]],'#ffffff1c');
      grain(1200,451,.33);
    });
    poly([...points,points[0]],null,'#fdfbe385',1.6);
    glint(...points[points.length-1],24);
  }
  function jewel() {
    if(i===0)cut([[0,-114],[49,-158],[110,-170],[171,-152],[211,-94],[210,-33],[190,18],[120,95],[0,202],[-120,95],[-190,18],[-210,-33],[-211,-94],[-171,-152],[-110,-170],[-49,-158]],ruby,.62);
    if(i===1)cut([[0,-219],[79,-105],[129,-26],[147,50],[138,115],[99,178],[50,201],[0,211],[-50,201],[-99,178],[-138,115],[-147,50],[-129,-26],[-79,-105]],['#06123a','#132d84','#79d5ff','#315bad','#061a5a'],.59);
    if(i===2) {
      const pts=[[-108,-214],[108,-214],[167,-155],[167,155],[108,214],[-108,214],[-167,155],[-167,-155]];
      cut(pts,['#062b1b','#008058','#a8ffd6','#14b77e','#003623'],.58);
      for(let j=0;j<6;j++) {
        const q=1-j*.073;
        poly(pts.map(([x,y])=>[x*q,y*q]),null,null);
        c.closePath();shape(null,j%2?'#01291cd2':'#c5ffded1',3.1);
      }
    }
    if(i===3 || i===8) {
      const opal=i===3, w=opal?158:209;
      o(0,0,w,212,r(-66,-94,302,opal?['#fff5db','#9fceb4','#f6d2bf','#83aeaa','#675854']:['#f3fcff','#add9ed','#2c629f','#18294e','#93b9c4']),'#5d5e5e',2);
      inside(()=>{
        for(let j=0;j<840;j++) {
          const x=rnd()*400-200,y=rnd()*432-216;
          const col=choose(opal?['#fd656c','#98ffd8','#ffdf7b','#fafafa','#43add8','#3663e5']:['#89dcff','#ffffff','#c7cceb']);
          poly([[x,y],[x+rnd()*23,y+rnd()*8],[x+rnd()*11,y+rnd()*23]],col+(opal?'7a':'27'));
        }
        o(-36,-65,w*.93,135,l(0,-190,0,20,['#ffffffdd','#ffffff00']));
        o(60,51,60,264,l(-53,0,147,10,['#fffff300','#efffff9c','#fffdf400']),null,1,.61);
        grain(1250,448,.37);
      });
      o(-73,-138,48,14,'#ffffffdc',null,1,-.65);glint(-79,-137,31);
    }
    if(i===4)cut(seq(12,k=>at(k%2?133:215,T*k/12-T/4)),['#500435','#b61e6b','#ffc4ed','#e459a9','#801659'],.49);
    if(i===5)cut([[0,-218],[69,-145],[133,-51],[190,54],[214,144],[124,169],[0,179],[-124,169],[-214,144],[-190,54],[-133,-51],[-69,-145]],['#643407','#bf6712','#fffeb5','#ebaf21','#743914'],.67);
    if(i===6)sub(0,0,.34,()=>cut(seq(16,k=>[144*Math.sin(T*k/16)*(.74+.26*Math.abs(Math.sin(T*k/16))),-227*Math.cos(T*k/16)*(.98-.29*Math.abs(Math.sin(T*k/16)))]),['#063b4a','#1791b6','#e3ffff','#7ce6f1','#307a9e']));
    if(i===7)cut(verts(16,1,-T/32).map(([x,y])=>[201*Math.sign(x)*Math.sqrt(Math.abs(x)),212*Math.sign(y)*Math.sqrt(Math.abs(y))]),['#263704','#66920b','#f7ff8e','#bcd650','#5a6600'],.74);
    if(i===9)cut(verts(12,213),['#2b0e0f','#651428','#fc8756','#a22229','#45111e'],.39);
  }
  function raw() {
    const irregular=seq(64,k=>at(192+Math.sin(k*.5)*10+Math.cos(k*.28)*16+rnd()*9,T*k/64));
    if([0,3,4].includes(i)) {
      const rocks=i===3?['#042f28','#12674a','#459258','#a3cc6d','#23643d','#004338']:i===4?['#7a4042','#be7e57','#ffdda6','#fff2d2','#e9ad7e','#b75c42']:['#2e2638','#9e869c','#ebd3bd','#ede2d4','#a781b9','#362143'];
      sub(0,0,-.27,()=>{
        poly(irregular,metal(202,rocks),rocks[0],6);
        inside(()=>{
          const bands=(x,y,s)=>{
            for(let n=60;n>0;n--){
              const q=n/60;
              const edge=irregular.map(([u,v])=>[x+u*s*q+13*Math.sin(q*12),y+v*s*q-9*Math.cos(q*21)]);
              poly(edge,rocks[Math.floor((60-n)*.54+Math.sin(n*.21)*2)%6],rnd()>.75?'#ffffd64a':'#20111234',.9+rnd()*2);
            }
          };
          bands(0,0,1);
          if(i===3){bands(107,-71,.61);bands(-90,-47,.42);bands(-67,151,.81)}
          if(i===0){
            poly(irregular.map(([x,y])=>[x*.80,y*.78]),'#27153b');
            for(let n=0;n<210;n++) {
              const a=n*2.39, rad=146*Math.sqrt(n/210);
              const s=.06+rnd()*.1;
              sub(...at(rad,a),a,()=>{
                for(let j=0;j<5;j++)poly([at(147,1.26*j),at(147,1.26*(j+1)),[-71,-20]],choose(['#391054','#693889','#9050ac','#b684da','#e4bdf1']),'#fbfcfe7a',3);
              },s);
            }
          }
          grain(2500);
        });
      },.91,1);
    }
    if(i===1||i===7) {
      const cols=i===1?['#516172','#a1b4c1','#fcfff9','#dbe3f0','#71697a']:['#122b57','#6483b6','#e8f6ff','#88bbd6','#506797'];
      const prism=(x,y,a,w,h)=>{
        sub(x,y,a,()=>{
          const pts=[[-w,0],[-w,-h*.7],[0,-h],[w,-h*.77],[w,-5],[w*.13,12]];
          poly(pts,l(-w,0,w,0,cols),cols[0],3);
          inside(()=>{
            poly([[0,-h],[-w,-h*.70],[w*.28,-h*.49]],cols[2]);
            poly([[0,-h],[w,-h*.77],[w*.28,-h*.49]],cols[1]);
            poly([[-w*1.5,-h*.33],[w,-h*.62],[w,-h*.4],[-w,-h*.19]],'#ffffff7a');
            line(w*.28,-h*.49,w*.24,0,'#fffefcdf',2.5);
            for(let j=0;j<49;j++){const z=rnd()*2*w-w;line(z,-h*.64,z+2,-rnd()*h*.43,'#ffffff4e',rnd()*2)}
          });
        });
      };
      if(i===1)prism(-65,192,.32,118,401);
      else for(const spec of [[-26,127,-.63,44,271],[11,139,.47,39,304],[0,165,-.07,49,373],[17,154,.95,58,207],[-45,173,-1.09,51,172],[-44,166,-.27,44,230],[12,176,.31,59,173],[73,178,.98,34,111],[-96,169,-.62,30,94],[8,193,-.32,31,89]])prism(...spec);
    }
    if(i===2||i===6){
      const cube=(x,y,a,s,cols)=>sub(x,y,a,()=>{
        const pts=verts(6,100);
        for(let k=0;k<3;k++){
          const face=[pts[2*k],pts[2*k+1],pts[(2*k+2)%6],[0,0]];
          poly(face,l(...pts[2*k+1],0,0,[cols[k+1],cols[k],cols[k+2]]),cols[0],2.4);
          inside(()=>{
            for(let j=0;j<23;j++)line(0,j*6-65,93,55+j*6-65,'#ffffff49',1.4);
            grain(285,204);
          });
        }
        for(let k=0;k<3;k++)line(0,0,...pts[k*2],cream,1.8);
      },s);
      const arrangement=i===2?[[-79,-82,.21,1.10],[76,-39,-.33,1.37],[-61,83,.16,1.21],[90,111,.22,.65]]:[[-73,-82,-.18,1.31],[107,-46,-.32,1.04],[24,52,.18,1.48],[139,98,.32,.73],[-127,90,.05,.95],[-48,144,-.44,.72]];
      for(const spec of arrangement)cube(...spec,i===6?G:['#193942','#34988c','#97ebd3','#5d70c3','#764b90']);
    }
    if(i===5){
      const pts=verts(9,210);
      for(let j=0;j<58;j++){
        const p=(j+1)/58, col=p<.18?'#195147':p<.27?'#9cc482':p<.35?'#f7eedd':p<.4?'#ffc89e':'#c4394f';
        poly(pts.map(([x,y])=>[x*(1-p)+rnd()*6,y*(1-p)+rnd()*6]),col,choose(['#ffffff38','#11101b1d']),2);
      }
      poly(pts,'#ffe3e21c','#302810',2);inside(()=>grain(3200));
    }
    if(i===8) {
      const pts=[[0,-219],...seq(14,k=>[k*10+23+rnd()*11,k*24-181]),[47,99],[65,200],[0,214],[-65,196],[-49,113],...seq(14,k=>[-155+10*k-rnd()*11,134-k*24])];
      poly(pts,'#11131e');
      for(let k=0;k<pts.length;k++)poly([pts[k],pts[(k+1)%pts.length],[rnd()*40-20,pts[k][1]*.56]],l(...pts[k],0,0,[choose(['#a6a1b0','#352b3e','#69667b','#0f0b1a']),'#110f17','#312b41']),'#090714',1.7);
    }
    if(i===9){
      sub(0,0,.19,()=>{
        poly(irregular,r(-39,-51,255,['#fff5a1','#f8ad28','#be530d','#491604','#ffa41c']),'#692806',4);
        inside(()=>{grain(1520);for(let j=0;j<115;j++)d(rnd()*400-200,rnd()*400-200,rnd()**3*7+1,'#ffda627d','#8b35067c',1.4)});
        for(const a of [-1,1])sub(0,0,0,()=>{
          o(51,-54,76,25,'#f6cb6096',dark,3,-.73);
          o(48,-13,59,18,'#ffe58075',dark,2,-.23);
          for(let n=0;n<3;n++)path([0,-15+n*18],[[35,-16+n*19],[63,-30+n*45]],null,dark,4);
          line(1,-17,102,-93,dark,1.3);
        },a,1);
        o(0,27,17,65,dark);d(0,-18,19,dark);d(0,-49,13,dark);
        o(-60,-137,69,22,'#fffdd9a4',null,1,-.51);
      },.83,1);
    }
  }


  function vine(w=170,p=G) {
    const shade=metal(w,p);
    for(const [col,v] of [[p[0],9],[shade,6.8],[p[2],1.5]])path([0,0],[[w*.52,0,w*.8,-26,w*.83,-87],[w*.83,-146,w*.32,-134,w*.45,-81],[w*.53,-54,w*.72,-82,w*.58,-95]],null,col,v);
    bead(w*.58,-95,9,p);
    for(let j=0;j<6;j++){
      const x=j*14+10, y=-j*j*.67-17; o(x,y,6,17,shade,p[0],1.4,-.74);
    }
  }
  function jewellery() {
    const g=metal(),silver=metal(185,S);
    if(i===0){
      torus(0,-190,23,10);coin(0,-159,21);
      o(0,22,149,191,g,dark,3);
      o(0,22,130,170,r(-46,-53,241,['#5e9d92','#014348','#01252a']),dark,5);
      for(let k=0;k<56;k++)bead(138*Math.cos(k*T/56),22+180*Math.sin(k*T/56),6.9);
      sub(0,23,-.08,()=>bloom(3),.45);
      for(let j=0;j<3;j++)for(const u of [-1,1])sub(u*14,j===1?161:-104,(j===1?1:-1)*(.25+j*.46)*u,()=>o(0,0,6,17,g));
      glint(-94,-115,38);
    }
    if(i===1){
      path([0,-217],[[110,-114,2,-70,0,72],[-3,-66,-99,-110,0,-217]],silver,'#292225',3);
      for(const k of [-1,1]) sub(0,0,0,()=>{
        path([2,55],[[40,-153,207,-97,210,-25],[214,76,74,46,119,-24],[126,64,205,-53,127,-49],[71,-45,48,8,24,39],[110,107,152,90,157,54],[164,139,111,162,10,78]],silver,'#352b34',3);
        path([0,56],[[64,-154,235,-25,162,13]],null,'#514343',3);
        for(let j=0;j<7;j++) pearl(70+14*j,109+8*Math.sin(j*.63),6);
      },k,1);
      path([0,30],[[34,144,77,114,0,211],[-83,113,-33,141,0,30]],silver,dark,3);
      o(0,54,75,20,silver,dark,3);pearl(0,54,32);
    }
    if(i===2) {
      for(const k of [-2,-1,0,1,2]){
        sub(k*82,69,k*.21,()=>{
          const h=191-32*Math.abs(k);
          poly([[-33,0],[0,-h],[33,0]],metal(119),dark,2);
          pearl(0,-h,21-3*Math.abs(k));
          for(let m=0;m<5;m++)bead(0,-h*.73+h*.13*m,6);
          for(const u of [-1,1])o(17*u,-48,18,56,null,metal(75),6,.35*u);
        });
      }
      path([-201,32],[[-59,84,201,32],[180,112],[0,149,-180,112]],g,dark,4);
      for(let j=-8;j<=8;j++)pearl(j*22,95-j*j*.34,9);
      sub(0,24,0,()=>cut(verts(8,94),ruby),.46,.67);glint(-13,-14,30);
    }
    if(i===3){
      for(const [n,h,w] of [[12,117,48],[10,88,42],[7,54,30]])radial(n,j=>{
        o(0,-h*.85,w,h,metal(h),dark,2,.34);
        o(-w*.39,-h*1.21,w*.40,h*.58,null,j%2?gold:'#8d501a',2,.34);
      },n);
      torus(0,0,36,11);bead(0,0,31);
    }
    if(i===4) {
      sub(-191,-191,0,()=>{
        for(const u of [0,1]){
          sub(0,0,u?-T/4:0,()=>{
            poly([[0,0],[411,0],[61,29],[0,76]],metal(208),dark,2);
            for(let j=0;j<15;j++)bead(16+j*24,10,6-j*.3);
            sub(65,14,0,()=>vine(263),1,-1);
            sub(226,12,0,()=>vine(171),.89,-.58);
          },u?-1:1,1);
        }
        sub(81,81,.78,()=>{poly([[0,-33],[214,0],[0,33]],g,dark,3);bead(173,0,13)});
        pearl(54,54,35);
      });
    }
    if(i===5)sub(0,39,-.4,()=>{
      o(0,20,149,140,null,dark,42);o(0,20,149,140,null,g,38);
      o(0,18,159,150,null,'#ffe793',4);o(0,20,135,126,null,'#a06a3d',6);
      for(let k=-6;k<=6;k++)bead(145*Math.sin(k*.209),20-139*Math.cos(k*.209),11,S);
      sub(0,-128,0,()=>cut(verts(10,89),sea));for(let j=0;j<6;j++)bead(...[78*Math.cos(j*T/6),-128+78*Math.sin(j*T/6)],10);
    });
    if(i===6){
      for(let k=-4;k<=4;k++){
        const x=k*43,y=k*k*10-84,theta=Math.atan(20*k/43);
        sub(x,y,theta,()=>{
          o(0,0,46,k%2?18:26,null,dark,18);
          o(0,0,46,k%2?18:26,null,metal(38),15);o(0,-3,46,k%2?18:26,null,'#fff1c8bd',2);
        });
      }
      torus(0,-27,24,11);coin(0,47,61);bead(0,47,42,sea);
      o(0,133,18,34,g,dark,1.5);pearl(0,159,31);
    }
    if(i===7) {
      torus(0,-185,24,10);
      sub(0,-80,.78,()=>cut(verts(4,115),ruby));
      for(const u of [-1,1])o(58*u,-57,24,95,null,g,8,u*.49);
      for(let j=-3;j<=3;j++) {
        const x=j*32,y=190-38*Math.abs(j);
        line(x,-37+12*Math.abs(j),x,y,dark,6);line(x,-37+12*Math.abs(j),x,y,g,4);
        for(let k=-26+15*Math.abs(j);k<y;k+=20)bead(x,k,7);
        pearl(x,y,18);
      }
    }
    if(i===8) {
      for(let j=0;j<4;j++)sub(0,-40,j*T/4,()=>{
        const h= j===2?241:j===0?152:164;
        poly([[-24,0],[-24,-h+57],[-54,-h+26],[0,-h],[54,-h+26],[24,-h+57],[24,0]],metal(170),dark,3);
        line(0,0,0,-h+37,dark,5);
        for(let k=44;k<h-36;k+=21)pearl(0,-k,7);
        bead(0,-h+29,17,ruby);
      });coin(0,-40,49);bead(0,-40,37,ruby);
    }
    if(i===9){
      for(let j=0;j<11;j++)sub(-153+j*13,78+j*7,.42+j*.073,()=>{
        const h=393-j*21;
        path([0,0],[[64,-54,42,-h*.7,0,-h],[-4,-h*.41,-75,-68,0,0]],metal(h,S),S[0],3);
        line(0,0,0,-h*.92,'#ffffff9c',3);
      });
      sub(-101,63,.4,()=>vine(201,S),.92);
      for(let j=0;j<5;j++)pearl(-119+21*j,92+13*j,22-j*2);
    }
  }
  function laceEdge(n,y=0) {
    for(let j=0;j<n;j++)sub((j-(n-1)/2)*54,y,0,()=>{
      o(0,0,27,42,null,'#816243',8);o(0,0,27,42,null,ivory,6);
      for(let k=-2;k<=2;k++){
        o(k*8,11,5,22,null,'#a18059',4,k*.29);o(k*8,11,5,22,null,cream,3,k*.29);
        d(22*Math.sin(k*.62),40*Math.cos(k*.62),5,cream,'#a48763');
      }
      pearl(0,-14,7);
    });
  }
  function textiles() {
    if(i===0) {
      radial(22,()=>{
        laceEdge(1,-173);
        for(let j=0;j<3;j++)o(0,-102,14+j*4,54-j*3,null,j===0?'#806445':ivory,5-j);
        line(0,-123,0,-25,'#c29e74',4);
      });
      for(const z of [39,47,81,135,144])torus(0,0,z,5,P);
      radial(12,()=>o(0,-25,10,23,cream,'#ac9262',1.7));pearl(0,0,16);
    }
    if(i===1) {
      for(const j of [1,-1])sub(0,0,0,()=>laceEdge(8,55),1,j);
      box(-215,-25,430,50,metal(180,P),'#715b3f',2);
      for(let j=-11;j<12;j++)o(j*18,0,10,19,'#e3cfb9',cream,3,.63);
      for(const y of [-29,29])for(let j=-16;j<=16;j++)pearl(j*13,y,5);
    }
    if(i===2){
      const velvet=['#320817','#681026','#de5e69','#9b1731','#53091b'];
      // A continuous strip with two folds, the silk reverses at each turn.
      const fold=[[-137,-9,82,37,121,151],[152,98],[147,-3,-75,-40,-119,-157],[-163,-157,-152,-98]];
      path([-152,-98],fold,l(-114,-85,105,95,velvet),ruby[0],2.2);
      inside(()=>{
        for(let n=0;n<31;n++)path([-153+n,-104-n],[
          [-115+n*1.2,-3-n*2,108+n*1.2,36-n*2,127+n,150-n]
        ],null,choose(['#ffd5b42c','#53031726']),1);
      });
      for(const s of [1,-1])sub(0,0,s===1?0:T/2,()=>{
        path([-152,-98],[[-174,-212,89,-37,211,-124],[176,-159],[203,-208],[62,-132,-218,-262,-152,-98]],l(-156,-157,214,-125,['#44071c','#bd2c4b','#ff9295','#9e1531','#710825','#be3c53','#5f1124']),ruby[0],2);
        inside(()=>{
          for(let j=0;j<35;j++)path([-144,-122-j*2],[[4,-115-j*2,135,-108-j*2,209,-146-j*2]],null,choose(['#fff5d33a','#54021726']),1);
        });
      });
    }
    if(i===3) {
      const silk=['#1b1b36','#535882','#bea9c7','#344171','#12152d'];
      o(0,-145,35,64,null,dark,17);o(0,-145,35,64,null,metal(110,silk),14);
      for(let j=0;j<180;j++){
        const x=rnd()*196-98;
        path([x*.19,-48],[[x*.54,83,x*.68,121,x,195+rnd()*20-17*Math.abs(x)/98]],null,choose(silk),1.4+rnd()*4);
      }
      o(0,-74,49,60,metal(61,silk),dark,2);
      for(const h of [-124,-116,-45,-36,-27,-18])o(0,h,h<-80?30:43,10,metal(39),dark,2);
    }
    if(i===4||i===8) {
      const heart=i===8;
      for(let a=-10;a<=10;a++) for(let b=-10;b<=10;b++) {
        const x=a/9,y=-b/9+.14;
        if(heart&&((x*x+y*y-1)**3>x*x*y**3))continue;
        const col=heart?choose(['#b64359','#751a32','#8c1436']):a%6===0||b%6===0?'#e4c68c':a%5===0||b%5===0?'#372138':(a%3===0||b%3===0?'#372d28':'#72443b');
        sub(a*20,b*20,0,()=>{
          if(!heart)box(-10,-10,20,20,col);
          for(let j=0;j<2;j++) {
            const h=heart?(j?9:-9):0;
            const spec=heart?[-8,h,8,-h]:j?[0,10,0,-10]:[-10,0,10,0];
            line(...spec,'#2b1020b9',heart?10:8);line(...spec,col,heart?8:6);line(...spec,'#ffd0a380',1.3);
          }
        });
      }
    }
    if(i===5){
      for(const j of [1,-1])sub(0,-28,0,()=>{
        poly([[0,0],[92,28],[151,232],[88,193],[55,233]],l(0,111,136,54,sea),dark,2);
        line(44,86,71,206,gold,3);
      },j,1);
      sub(0,-59,0,()=>{
        radial(36,()=>poly([[-17,-46],[0,-153],[26,-139],[19,-46]],l(-19,-88,11,-84,sea),'#2c331e',1));
        coin(0,0,98);d(0,0,82,'#314954');tooth(8,70,30,metal(52),dark,2);pearl(0,0,20);
      });
    }
    if(i===6) {
      sub(0,0,.25,()=>{
        for(const h of [174,-184])o(0,h,121,27,metal(135,P),dark,2);
        box(-96,-174,192,356,metal(124,sea));
        for(let j=0;j<252;j++){
          const y=rnd()*347-174;
          line(-95,y,95,y+rnd()*12-6,choose(['#1233438c','#4b909bc4','#accabc5a']),rnd()*4);
        }
        for(const h of [174,-184]){
          o(0,h,121,27,l(-119,0,119,0,P),dark,2);
          o(0,h-8,121,27,'#d9b675',dark,2);o(0,h-8,42,13,'#522912');
        }
        path([0,72],[[180,-79,162,148,208,87]],null,'#213a3d',6);
      });
    }
    if(i===7){
      sub(0,123,0,()=>{
        for(let j=-12;j<=12;j++)sub(0,0,j*.098,()=>{
          poly([[-4,-67],[-16,-233],[13,-240],[5,-67]],l(-15,-120,16,-120,j%2?P:ruby),dark,.85);
          line(0,11,0,-167,metal(80),4);line(-13,-210,12,-214,gold,4);
          o(0,-190,5,12,'#9c6928');
        });
        bead(0,0,18);
      },.93);
    }
    if(i===9){
      for(let k=0;k<2;k++)sub(0,0,k*T/4,()=>{
        for(let j=-2;j<=2;j++) {
          const x=j*47;
          for(const [w,col] of [[30,'#48171c'],[25,metal(142,ruby)],[6,'#ffb99285']])path([x,-141],[[x,-262,x+45,-200,x+45,-140],[x+45,137],[x+45,241,x,234,x,141],[x,-141]],null,col,w);
        }
      });
      for(let j=-2;j<=2;j++)for(let k=-2;k<=2;k++)if((j+k)%2===0)line(k*47,j*47-18,k*47,j*47+17,metal(128,ruby),25);
      bead(0,0,20);
    }
  }

  // Engraved images, perforations and cancellation bars, all hand drawn.
  function stamp(){
    const ink=['#1a5247','#244357','#994545','#334763','#665641','#42324e','#76493d','#8f472a','#74481d','#234037'][i];
    const edge=[];
    for(let k=0;k<4;k++)for(let n=-200;n<200;n+=20){
      for(const [x,y] of [[n,-210],[n+4,-210],[n+5,-205],[n+10,-202],[n+15,-205],[n+16,-210],[n+20,-210]])edge.push([[x,y],[-y,x],[-x,-y],[y,-x]][k]);
    }
    sub(0,0,0,()=>{
      poly(edge,metal(219,P),'#724d2d',2);
      box(-190,-190,380,380,ink,ink);box(-182,-182,364,364,null,cream,3);
      box(-160,-156,320,282,'#eddab3');
      inside(()=>{
        for(let j=0;j<60;j++)line(-160,-156+j*5,160,-156+j*5,ink,1.3);
        if([0,1,4,5,7].includes(i)) {
          d(i===7?-87:92,-91,39,ivory,ink,3);
          if(i===0||i===4) {
            for(const k of [-1,1,0])sub(k*137,k*35,0,()=>{
              poly([[-187,130],[0,-130],[190,127]],ink,cream,2);
              poly([[0,-130],[62,-49],[10,-85],[29,-29],[-23,-71],[-42,-40],[-37,-80]],ivory);
              for(let j=0;j<24;j++)line(-3,-100+j*8,-97,126,cream,.9);
            });
            if(i===0)for(const j of [-1,1,0])sub(80*j,122,0,()=>{
              for(let k=1;k<=7;k++)poly([[-9*k,-202+k*28],[0,-260+k*24],[9*k,-202+28*k]],ink,cream,1.5);
            },j===0?1:.73);
          } else {
            for(let j=0;j<13;j++)path([-169,j*9+19],[[0,-26+j*9,118,63+j*9,166,j*8+22]],null,ink,6);
            if(i===1){
              poly([[-122,11],[116,11],[73,47],[-96,47]],ink,cream,3);
              poly([[-9,-126],[-9,-3],[-107,-3]],ivory,ink,4);
              poly([[-3,-123],[89,-4],[-3,-5]],ink,cream,4);
            }
            if(i===7){
              poly([[-41,77],[-19,-74],[16,-74],[39,77]],ivory,ink,5);
              box(-27,-109,54,36,ink);box(-10,-106,20,27,ivory);
              for(let j=-3;j<=2;j++)line(-21,-4+j*19,20,-21+j*19,ink,9);
              poly([[-41,-111],[0,-141],[41,-111]],ink);
            }
            if(i===5){
              box(-164,-160,333,166,ink);d(-34,-73,65,cream);d(-60,-94,56,ink);
              for(let k=0;k<23;k++)d(rnd()*131+10,-rnd()*144,rnd()*3+1,cream);
              for(let j=0;j<10;j++)line(-45+j*8,22+j*8,55-j*7,24+j*8,cream,3);
            }
          }
        }
        if(i===2)sub(0,-12,0,()=>bloom(7),.70);
        if(i===3){
          poly([[-132,-134],[-40,-88],[4,-38],[131,-69],[54,-20],[23,-5],[98,112],[10,36],[5,9],[-105,67],[-20,0],[-128,-22],[-88,-42],[-121,-40],[-48,-54]],ink,ivory,5);
          for(let j=0;j<7;j++)line(-120+j*8,-122+j*4,-21,-38+j*4,cream,2);
        }
        if(i===6)sub(0,-18,0,scallop,.7);
        if(i===8){
          for(const u of [-1,1])sub(0,0,0,()=>{
            o(72,-50,82,36,cream,ink,6,-.74);
            o(72,4,63,35,cream,ink,6,.24);
            for(let k=0;k<8;k++)line(12,-21,120-k*5,-90+16*k,ink,1.2);
            line(0,-78,44,-132,ink,4);
          },u,1);
          o(0,13,39,92,'#da9c43',ink,4);inside(()=>{for(let j=0;j<5;j++)o(0,-36+j*33,52,12,ink)});
          d(0,-78,30,ink);
        }
        if(i===9)for(let j=-1;j<=1;j++) sub(0,114,j*.61,()=>{
          line(0,0,0,-258,ink,3);
          for(let k=0;k<13;k++)for(const u of [-1,1])o(19*u,-29-k*17,35-k*1.9,8,ink,cream,1,.7*-u);
        },j?.78:1);
      });
      for(const y of [-169,153])for(let j=-8;j<=8;j++)sub(j*19,y,0,()=>tooth(4,7,3,cream));
      for(let j=0;j<3;j++)path([38,88+19*j],[[76,38+19*j,137,101+19*j,198,66+19*j]],null,'#23171faf',5);
      d(71,78,70,null,'#23171f9a',4);d(71,78,57,null,'#23171f99',2);
      grain(2550,396);
    },i%3===0?.85:1,i%3===0?1:.82);
  }
  function ruled(x,y,w,n,space,ink='#64401b94') {
    for(let j=0;j<n;j++){
      const v=y+j*space;
      for(let u=x;u<x+w-10;u+=7){
        path([u,v],[[u+9,v-rnd()*space*.74,u+5,v+space*.5,u+12,v]],null,ink,1.9);
      }
    }
  }
  function paper(){
    const sepia='#6c4025', paper=metal(228,P), cream2='#f8edcf';
    if(i===0){
      poly([[-130,-90],[-82,-139],[75,-139],[130,-90],[130,207],[-130,207]],paper,sepia,3);
      inside(()=>grain(1600));
      torus(0,-96,18,12);path([0,-90],[[126,-224,-112,-291,0,-90]],null,sepia,8);
      box(-103,-25,206,190,null,sepia,2);ruled(-84,35,167,4,31);
    }
    if(i===1){
      const pts=[];
      for(const u of [1,-1])for(let j=-11;j<=11;j++)pts.push([u*(205+(j%2===0?7:0)),j*10*u]);
      poly(pts,l(0,-111,0,112,['#b9684f','#e8ba87','#c5835f']),sepia,2);
      inside(()=>grain(2300));box(-190,-94,380,188,null,sepia,4);box(-178,-81,356,162,null,sepia,1.6);
      for(let j=-5;j<=5;j++)line(84,j*15,84,j*15+6,sepia,4);
      for(let j=-4;j<=4;j++)line(109,j*13,162,j*13,sepia,1+rnd()*7);
      sub(-51,29,0,()=>{
        box(-86,-45,156,29,sepia);box(-64,-79,51,39,sepia);box(-54,-69,30,20,cream);
        box(32,-75,20,42,sepia);for(let j=0;j<4;j++)d(-65+j*36,-9,14,sepia,cream,2);
        line(-98,10,90,10,sepia,3);
      });
    }
    if(i===2)for(const u of [-1,1])sub(0,0,0,()=>{
      box(0,-138,214,302,'#6b2920',dark,4);
      for(let k=5;k>=0;k--)path([0,-136+k*4],[[66,-183,144,-173,201,-139+k*5],[201,102+k*7],[118,91+k*6,57,127+k*4,0,149]],l(0,0,197,0,['#996139','#dbc099',cream,'#e1cba5','#bb8b5a']),sepia,2);
      ruled(31,-101,135,13,15);line(22,-123,175,-132,sepia,3);
    },u,1);
    if(i===3){
      box(-158,-178,316,356,paper,sepia,3);ruled(-112,-109,222,11,22);
      for(const y of [-167,167])sub(0,y,0,()=>{
        box(-190,-42,380,84,l(0,-42,0,42,P),sepia,2);
        o(190,0,22,42,cream2,sepia,2);o(191,0,12,31,sepia);
        for(const u of [-150,150])box(u,-43,10,86,metal(60,ruby));
      });
    }
    if(i===4||i===6){
      const planes=i===4?[[[-219,-52],[212,-159],[-108,72]],[[-108,72],[212,-159],[-64,173]],[[-64,173],[212,-159],[-2,32]],[[-38,73],[212,-159],[101,167]]]:
        [[[-85,48],[-115,-208],[39,41]],[[-175,-44],[-182,28],[-222,38]],[[-175,-44],[-29,48],[-48,119],[-182,28]],[[39,79],[216,-66],[105,79],[-42,122]],[[-97,58],[135,-185],[82,101]],[[82,101],[-97,58],[-37,152]]];
      planes.forEach((p,k)=>poly(p,l(...p[0],...p[2],k%2?['#b38564',cream,'#dfc198']:['#936044','#e8cb99','#fff8de']),sepia,2));
    }
    if(i===5){
      box(-207,-137,414,274,paper,sepia,3);
      poly([[-207,137],[0,-29],[207,137]],l(0,-33,0,150,P),sepia,2);
      poly([[-207,-137],[0,52],[207,-137]],l(0,-136,0,47,[cream,'#e6c799']),sepia,2);
      poly(seq(66,k=>at(52+rnd()*7,T*k/66)),metal(53,ruby),dark,3);d(0,0,45,null,'#d69162',3);tooth(8,34,13,gold);
    }
    if(i===7||i===8){
      const w=i===7?208:164,h=i===7?166:210;
      box(-w,-h,2*w,2*h,paper,sepia,2);inside(()=>grain(2600));
      if(i===7) {
        for(let k=-7;k<=7;k++)line(k*26,-h,k*26,h,'#562f2244',1);
        for(let k=-6;k<=6;k++)line(-w,k*25,w,k*25,'#562f2244',1);
        for(let k=0;k<6;k++) sub(rnd()*241-101,rnd()*160-81,0,()=>{
          poly(seq(33,n=>at(31+rnd()*21,T*n/33)),'#957442','#3b2718',2);
        });
        sub(128,-94,0,()=>{tooth(8,56,13,sepia);tooth(4,43,8,cream);d(0,0,6,sepia)});
        for(let k=-15;k<15;k++)d(k*12,-k*6+Math.sin(k*.55)*32,3,'#78221a');
      } else {
        for(let k=-7;k<=7;k++)line(k*21,-h,k*21,h,'#5b7c8770',1.3);
        for(let k=-9;k<=9;k++)line(-w,k*21,w,k*21,'#5b7c8770',1.3);
        for(let k=-5;k<=5;k++)d(k*27,-189,7.4,'#5c4636');
        line(-119,-h,-119,h,'#b4654e',2);ruled(-107,-84,221,7,29);
        poly([[102,210],[164,155],[102,155]],cream2,sepia,1);
      }
    }
    if(i===9) {
      const red='#99272b';radial(12,()=>{
        o(0,-130,42,81,null,red,11);o(0,-130,19,59,null,red,5);
        poly([[0,-221],[26,-163],[0,-182],[-26,-163]],red);
        path([0,-41],[[90,-168,22,-107,0,-40]],red);
      });
      tooth(12,107,49,red);tooth(8,51,18,'#e1a967');
    }
  }

  function stars(n,z) {
    for(let k=0;k<n;k++){
      const [x,y]=at(Math.sqrt(rnd())*z,T*rnd());d(x,y,.8+rnd()**3*3,choose([cream,gold,ivory]));
    }
  }
  function dial(z,p) {
    coin(0,0,z,p);d(0,0,z*.84,cream,dark,2);
    radial(60,k=>line(0,-z*.81,0,-z*(k%5?.76:.69),dark,k%5?2:5));
  }
  function antiques(){
    const brass=metal(137),shade='#482517',silver=metal(177,S);
    if(i===0) {
      torus(0,-182,29,10,S);box(-21,-167,42,45,silver,dark,2);
      sub(0,34,0,()=>{
        dial(180,S);
        radial(12,()=>poly([[0,-119],[4,-103],[0,-88],[-4,-103]],dark));
        d(0,58,43,'#d6bb8e',shade,3);d(0,58,34,null,shade,1.8);line(0,58,14,30,shade,2);
        for(const a of [-.92,.45])sub(0,0,a,()=>poly([[0,-119],[8,-44],[0,22],[-8,-44]],'#20303b',dark,2),a<0?.74:1);
        bead(0,0,11);
      });
    }
    if(i===1)sub(-61,-65,-.72,()=>{
      box(-24,117,48,241,l(-24,0,24,0,['#190a05','#995334','#462515','#270f06']),dark,3);
      for(const h of [144,169,319,341])o(0,h,32,12,metal(63),shade,2);
      bead(0,350,28);torus(0,0,139,19);
      d(0,0,128,r(-59,-89,251,['#ffffffaa','#cbe3dc52','#78808733','#3847578c']));
      o(-71,-64,12,62,'#ffffff9c',null,1,.73);
    });
    if(i===2) {
      for(const x of [-124,124])box(x-9,-188,18,376,l(x-9,0,x+9,0,G),dark,2);
      for(const u of [-1,1])sub(0,0,0,()=>{
        path([0,-1],[[-2,-43,-131,-91,-88,-175],[87,-175],[130,-88,3,-47,0,-1]],l(-91,0,92,0,['#466167b2','#c5e6df71','#ffffff88','#38485378']),'#594333',3);
        if(u===1)path([-79,-99],[[-7,-46,0,-13],[16,-61,77,-103]],'#dba448',shade,1);
        else path([-93,-176],[[0,-77],[90,-176]],'#c99248',shade,2);
        box(-166,-208,332,38,l(0,-209,0,-163,G),shade,3);o(0,-209,164,12,brass,dark,2);
      },1,u);
      line(0,0,0,79,'#d79738',4);
    }
    if(i===3||i===7) {
      const ink=i===7;
      sub(0,ink?42:0,0,()=>{
        box(-63,-209,126,93,l(-62,0,70,0,P),shade,2);
        for(let k=0;k<155;k++)d(rnd()*117-58,rnd()*76-201,rnd()*2.1,'#61361973');
        const w=ink?196:141,y=ink?136:201;
        path([-73,-158],[[-73,-90],[-w,-65,-w,-28],[-w,y-12],[-w,y,-w+26,y],[w-26,y],[w,y,w,y-12],[w,-28],[w,-62,73,-90],[73,-158]],l(-w,0,w,0,ink?['#071224','#2f3a63','#18152c','#303857','#07142b']:['#254a46ba','#c8f2e2a0','#dabf7490','#466053de']),shade,3);
        if(ink) {
          box(-130,-12,260,113,metal(116,P),shade,3);
          sub(0,42,0,()=>{tooth(6,39,13,'#293955');d(0,0,10,cream)});
          for(const x of [-82,82])d(x,44,12,shade);
        } else {
          path([-71,170],[[-21,90,-6,60,51,-14]],null,'#354824',5);
          for(let j=0;j<6;j++)o(22-j*16,21+j*22,13,35,'#677242',shade,1,j%2?1:-1);
          sub(36,-8,0,()=>bloom(4),.25);
        }
        for(const yy of [-166,-139])o(0,yy,94,16,metal(103),shade,2);
        line(-w+16,-24,-w+16,y-19,'#fffce784',10);
      });
    }
    if(i===4){
      path([-95,12],[[-95,-142],[-95,-230,95,-230,95,-142],[95,10]],null,dark,54);
      path([-95,12],[[-95,-142],[-95,-230,95,-230,95,-142],[95,10]],null,silver,49);
      box(-164,-39,328,228,brass,dark,3);box(-148,-25,296,197,null,gold,3);coin(0,67,93);
      d(0,44,26,dark);poly([[0,31],[-28,118],[28,118]],dark);
      for(const x of [-126,126])for(const y of [0,151])bead(x,y,13);
    }
    if(i===5) {
      dial(211,G);tooth(16,142,39,'#725128');
      for(let j=0;j<4;j++)sub(0,0,j*T/4,()=>{
        poly([[0,-168],[-33,0],[0,0]],j?'#224352':'#9b2519',dark,2);
        poly([[0,-168],[33,0],[0,0]],ivory,dark,2);
      });
      torus(0,0,103,3);bead(0,0,22);
    }
    if(i===6){
      torus(0,-168,39,10);
      box(-123,-67,246,230,r(0,77,167,['#fff9bf','#ef963b','#562811']),dark,6);
      path([-18,119],[[ -46,83,14,45,9,-11],[64,125,27,142,-18,119]],ivory);
      poly([[-174,-67],[-68,-127],[-59,-150],[59,-150],[68,-127],[174,-67]],brass,dark,5);
      for(const x of [-124,124])line(x,-76,x,151,brass,22);
      for(const h of [-70,148,171,192])box(-153,h,306,21,l(-151,0,152,0,G),dark,3);
      for(const u of [1,-1])line(u*123,149,-u*120,-65,shade,9);
    }
    if(i===8) {
      torus(0,-179,31,13);
      bead(0,161,52);
      path([-173,143],[[-89,64,-155,-142,0,-157],[154,-143,91,69,173,143]],l(-140,0,130,0,G),shade,4);
      for(const h of [-101,-82,89,113,147])o(0,h,h<0?96:h+25,12,metal(116),shade,2);
      o(0,146,153,10,shade);
    }
    if(i===9) {
      for(const u of [1,-1])sub(0,0,u*.43,()=>{
        o(0,137,54,71,null,dark,26);o(0,137,54,71,null,brass,21);
        poly([[0,83],[-19,17],[9,-236],[17,13]],silver,dark,3);line(6,-193,0,9,ivory,2);
        torus(0,53,20,7);
      });bead(0,0,21);
    }
  }
  function celestial() {
    const g=metal(188),pale=metal(165,S),night='#0e1c32';
    if(i===0) {
      radial(16,()=>{
        path([0,-94],[[-37,-127,23,-164,0,-219],[57,-153,3,-146,15,-95]],metal(139),dark,1.6);
        line(0,-114,0,-174,gold,2);
      });
      coin(0,0,120);d(0,0,94,r(-42,-51,144,[ivory,'#fdda36','#ca6714','#6b2414']));
      radial(18,()=>bead(0,-106,6));glint(-53,-52,39);
    }
    if(i===1){
      sub(0,0,-.42,()=>{
        d(0,0,144,l(0,-151,0,153,['#995835','#fbd299','#ecaf6c','#643b1b']));
        inside(()=>{for(let k=0;k<56;k++){const y=rnd()*262-131;path([-168,y],[[0,y+22,165,y]],null,choose(['#5e281b65','#ffedad7e']),rnd()*7)}grain(1234)});
        for(let j=0;j<8;j++){
          c.beginPath();c.ellipse(0,0,224-j*8,67-j*4,0,0,Math.PI);shape(null,choose(G),5);
          for(const u of [-1,1])line(u*(224-j*8),0,u*139,-37+2*j,G[j%7],5);
        }
      });
    }
    if(i===2){
      dial(213,G);d(0,0,147,night);
      for(const n of [33,72,103,133])d(0,0,n,null,'#e8bc7066',1.8);
      radial(12,()=>line(0,-7,0,-150,'#e8bc7077',1.8));stars(163,143);
      const pathA=[[-100,-62],[-75,-32],[-67,15],[-20,64],[4,21],[51,43],[112,-57]];
      poly(pathA,null,gold,2.3);for(const p of pathA)glint(...p,14);
    }
    if(i===3) {
      sub(-110,111,.73,()=>{
        for(let j=0;j<72;j++){
          const x=rnd()*115-39,h=rnd()*193+203;
          path([0,0],[[x+38,-95,x,-h*.75,x*.48,-h]],null,l(0,0,0,-h,['#fdfabea8','#67d4e4a5','#6f8bd300']),rnd()*9);
        }
        tooth(8,96,20,metal(75),dark,1.7);pearl(0,0,19);glint(0,0,56);
      });
    }
    if(i===4){
      for(let j=0;j<200;j++)sub(0,0,T*rnd(),()=>line(0,-120,0,-rnd()*72-143,choose(G),rnd()*5));
      d(0,0,149,r(39,-88,222,['#322d4b','#191933','#050512']),gold,6);
      glint(-108,-102,63);
    }
    if(i===5){
      path([-209,-57],[[0,133,209,-57]],null,g,6);
      for(let j=-2;j<=2;j++){
        const x=85*j,y=36-19*j*j;
        torus(x,y,40,5);d(x,y,36,pale);
        if(j){
          d(x,y,36,null,night,.9);
          inside(()=>d(x+18/j,y,36,night));
        }
        if(j===0){line(0,77,0,121,g,6);pearl(0,133,21)}
      }
    }
    if(i===6){
      tooth(8,221,57,g,dark,3);
      radial(8,()=>poly([[0,-214],[0,0],[51,-26]],'#5b240a83'));
      torus(0,0,103,8);coin(0,0,56);bead(0,0,42,sea);glint(-15,-11,30);
    }
    if(i===7){
      line(0,0,0,188,g,20);o(0,186,112,26,g,dark,2);o(0,174,93,17,g);
      sub(0,-45,-.48,()=>{
        torus(0,0,154,19);
        for(const a of [0,.48,1.4,2.4])o(0,0,163,63,null,g,10,a);
        bead(0,0,46);line(0,-185,0,181,g,6);
      });
    }
    if(i===8){
      const pts=[[-183,-95],[-101,-121],[-30,-80],[19,-9],[28,78],[139,117],[194,24],[19,-9]];
      poly(pts,null,dark,10);poly(pts,null,g,7);
      for(const a of pts.slice(0,-1))sub(...a,0,()=>{tooth(6,35,15,metal(35),dark,1.6);pearl(0,0,10)});
    }
    if(i===9) {
      d(0,0,206,r(-84,-118,368,['#fffdeb','#eee5ca','#c5b8a0','#8e8274','#342e37']));
      inside(()=>{
        for(let k=0;k<180;k++){
          const x=rnd()*405-202,y=rnd()*407-201,z=rnd()**3*34+3;
          d(x,y,z,r(x,y,z,['#63514657','#72665046','#4b433956','#ecdfcdb6']));
        }
        grain(4500);
      });
    }
  }

  // Petal curvature, ray counts and stamens are independent botanical studies.
  function bloom(kind) {
    const [count,len,w,shape,tones]=[
      [5,205,109,0,['#661223','#c62527','#ff6146','#851421']],
      [5,195,98,1,['#210b3e','#5b1b7b','#b478cb','#432072']],
      [28,210,36,2,['#873311','#da6e08','#fddb38','#d56808']],
      [5,210,103,3,['#7d2847','#dd7382','#ffe1dc','#efa9b4']],
      [6,222,64,4,['#897432','#e3d794','#fffbe2','#ffeed3']],
      [51,188,16,5,['#23294e','#416295','#97c9ed','#323f6f']],
      [14,217,51,6,['#932769','#db6499','#f5cbd9','#ff9bbb']],
      [5,209,112,7,['#852138','#c22f55','#f96c83','#b12035']],
      [9,211,53,8,['#63543b','#cac9b2','#fdfbf0','#c0bca1']],
      [8,213,68,9,['#631047','#be2368','#fa83b1','#b03773']]
    ][kind];
    for(let layer=0;layer<([2,6,8].includes(shape)?3:shape===5?4:1);layer++){
      radial(count,j=>{
        const h=(len-rnd()*9)*(1-layer*.19), b=w*(1-rnd()*.17);
        const split=shape===3?28:shape===9?9:0;
        const broad=[0,1,3,7,9].includes(shape);
        const colors=shape===1&&j<2?['#140620','#2d134c','#5f3062','#4c2663']:tones;
        const petal=l(0,-h,0,0,[colors[3],colors[2],colors[1],colors[0]]);
        const edge=broad
          ?[[-b*.66,-h*.33,-b*1.28,-h*.84,-b*.72,-h*.92],[-b*.29,-h*1.05,0,-h+split],[b*.4,-h*1.06,b*.73,-h*.91],[b*1.26,-h*.8,b*.87,-h*.36,0,2]]
          :[[-b*.99,-h*.36,-b,-h*.61,0,-h],[b*.84,-h*.76,b,-h*.39,0,2]];
        path([0,2],edge,petal,tones[0]+'a8',1.3);
        inside(()=>{
          for(let n=-6;n<=6;n++){
            const x=n*b/6;
            path([0,0],[[x*.94,-h*.48,x*.68,-h*.66,x*1.27,-h*(.80+rnd()*.23)]],null,n%2?'#fff7d442':'#41122930',.69+rnd()*1.65);
          }
          if(shape===0||shape===1)poly(seq(22,k=>at(62+rnd()*19,T*k/22)),'#230d25');
        });
      },layer*.35+.13);
    }
    if(shape===2||shape===5){
      d(0,0,98,shape===2?'#432413':'#31355b');
      for(let j=0;j<396;j++)d(...at(Math.sqrt(j)*4.82,j*2.39996),3.6,choose(shape===2?['#8c461a','#dd9231','#613210','#452715']:tones),'#201226',.7);
    }else{
      const n=shape===4?6:shape===8?7:32;
      radial(n,()=>{
        const y=shape===4?-104:-45-rnd()*31;
        line(0,0,9,y,shape===0?'#211222':cream,shape===4?6:1.9);
        o(9,y,shape===4?8:5,shape===4?21:8,shape===4?'#963d14':gold,dark,1,.4);
      });
      d(0,0,33,r(-2,0,39,[gold,'#d88a12','#72341c']));
      for(let j=0;j<44;j++)d(...at(Math.sqrt(rnd())*29,rnd()*T),3,choose(['#873f1c',gold,'#cf8b27']));
      if(shape===0||shape===8)radial(10,()=>o(0,-16,6,18,'#99993c',dark,1));
      if(shape===7) {
        path([0,0],[[98,-32,51,-108]],null,'#982435',12);
        for(let j=0;j<29;j++)d(64+rnd()*32-21,-65-rnd()*47,5,choose(['#ffc95c',cream,'#f3913d']));
      }
    }
  }
  function leaf(h,w,colors,style=0){
    const verts=[[0,0]];
    for(let k=0;k<2;k++)for(let j=0;j<=38;j++){
      const f=k===0?j/38:1-j/38,v=f*Math.PI;
      const width=Math.sin(v)**(.48+style*.06);
      const sin=style===1?1+.23*Math.cos(11*v):style===2?1+(j%8===0?.33:-.1):1;
      verts.push([width*w*sin*(k?1:-1)+Math.sin(v)*9,-h*f]);
    }
    poly(verts,l(-w,-h*.55,w,-h*.84,colors),colors[0],1.7);
    inside(()=>{
      for(let j=1;j<=14;j++)for(const u of [-1,1]){
        const y=-h*j/16;
        path([Math.sin(Math.PI*j/16)*9,y],[[w*.68*u,y-7,w*u,y-38]],null,j%2?'#fff3be8d':'#241c175c',1.2);
      }
      for(let k=0;k<85;k++)d(rnd()*w*2-w,-h*rnd(),.54+rnd()*1.5,'#fffbd740');
    });
    path([0,0],[[16,-h*.49,0,-h]],null,'#e0bc73',2.5);
  }
  function leaves() {
    const green=['#2d3822','#53623a','#99a255','#4a542a','#263012'];
    const red=['#641814','#c7431b','#f28331','#c14e27','#6a1a12'];
    if(i===0){
      line(0,215,0,40,'#87632d',9);
      for(const u of [-1,1])sub(0,55,0,()=>{
        for(let k=0;k<68;k++){
          const a=k*.018+.025,h=239+12*Math.cos(k*.30)+rnd()*11-Math.max(0,9-k)*4;
          poly([[0,0],at(h,a-T/4),at(h,.024+a-T/4)],choose(['#c99225','#eab938','#f2cd52','#ffde71','#d29921']));
        }
      },.92*u,1);
    }
    if(i===1){
      line(0,206,0,44,'#742610',8);
      for(let j=-3;j<=3;j++)sub(0,44,j*.73,()=>leaf(252-Math.abs(j)*42,59,red,2));
    }
    if(i===2||i===4||i===5){
      path([-82,209],[[-25,87,6,-98,74,-171]],null,'#58441d',7);
      for(let j=0;j<8;j++){
        const x=-67+j*15,y=160-j*40;
        sub(x,y,(j%2?1.27:-1.03)+j*.013,()=>{
          if(i===2){
            o(0,-84,64-j*3,74-j*3,l(-50,-76,76,-38,['#223f38','#809d84','#a8b09a','#3b584f']),'#344d39',2);
            line(0,0,0,-148+j*4,'#eedcb38e',3);
            for(let k=0;k<7;k++)line(0,-25-12*k,(k%2?-1:1)*(43-j*3),-42-k*12,'#ffe8b064',2);
          }else leaf(154-j*4,i===4?49:24,green,i===4?2:0);
        });
        if(i===4)for(let k=0;k<3;k++)bead(x+30*Math.sin(k*T/3),y+30*Math.cos(k*T/3),21,ruby);
        if(i===5&&j%3===0)o(x-32,y,23,34,metal(35,green),dark,1.6,.55);
      }
    }
    if(i===3){
      sub(-50,126,.32,()=>leaf(338,109,green,1));
      sub(81,95,-.53,()=>{
        o(0,0,72,113,metal(133,['#3b2517','#97582d','#c4904d','#513722']),dark,2);
        o(0,-58,87,54,'#5b3319',dark,3);
        inside(()=>{for(let a=-5;a<=5;a++)for(let b=-6;b<=6;b++)o(22*a+b%2*9,-61+b*13,11,13,metal(65,P),dark,1.8)});
        line(0,-109,8,-138,dark,9);
      });
    }
    if(i===6){
      for(let j=0;j<12;j++) {
        const h=-205+j*33,w=145*Math.sin(Math.PI*(j+1)/13)**.5;
        for(let k=-3;k<=3;k++)sub((k+j%2*.4)*w/3,h,-k*.2,()=>{
          const a=26+w*.11;
          path([0,-7],[[-a,0],[-a*.76,59,0,62],[a*.86,58,a,0]],l(0,2,0,62,['#281507','#6f3e1b','#af7743','#542815']),dark,2);
          poly([[-a*.49,33],[0,20],[a*.51,34],[0,52]],'#cea572','#633716',2);
        });
      }
    }
    if(i===7) {
      path([192,201],[[124,148,10,40,0,0]],null,'#53622b',7);
      radial(4,()=>{
        path([0,0],[[-176,-143,-48,-256,0,-172],[63,-247,165,-113,0,0]],l(-82,0,73,-211,green),'#273410',3);
        inside(()=>{for(let a=-7;a<=7;a++)line(0,0,a*17,-195,'#d1da8455',2)});
        path([-79,-105],[[0,-53,73,-102]],null,'#e2ec9075',13);
      },.08);
    }
    if(i===8) {
      path([0,209],[[-196,94,-216,-95,-140,-162],[-83,-213,-35,-188,0,-140],[132,-298,308,-103,0,209]],metal(171,green),green[0],3);
      inside(()=>{
        for(let k=-4;k<=4;k++)for(const u of [-1,1]){
          line(0,k*34,210*u,k*35-92,'#c5c86b91',3);
          o(125*u,k*36-49,83,8,'#141c0c',null,1,-.44*u);
          o(40*u,k*35-23,15,6,'#0f1d0d',null,1,-.56*u);
        }
        grain(1209);
      });
      line(0,-144,0,204,'#c6b678',6);
    }
    if(i===9){
      line(-55,180,0,-58,'#986735',3.5);
      o(-53,163,15,53,metal(110,P),'#684021',2,.24);
      for(let k=0;k<116;k++){
        const a=-1.72+rnd()*3.44,h=155+rnd()*55;
        const x=h*Math.sin(a),y=-56-h*.7*Math.cos(a);
        path([0,-54],[[x*.52,y*.47,x,y]],null,choose(['#fffdf0','#dbc69e','#806649']),1+rnd()*2);
        o(x,y,2,12,ivory,'#927656',.75,a);
      }
    }
  }
  function scallop(){
    for(let k=-9;k<=9;k++)sub(0,160,k*.108,()=>{
      const h=359-1.66*k*k;
      path([0,0],[[-24,-h*.74,-33,-h+7],[-13,-h-34,18,-h-29,26,-h+5],[16,-h*.38,0,0]],l(-26,-h*.56,26,-h*.64,['#8b3e31','#d67864','#ffdfaa','#fff6da','#c46b52']),'#73372a',1.4);
      for(let j=1;j<10;j++)line(-j*2.4,-h*j/10,j*2.3,-h*j/10,'#ad462a6b',1.9);
    });
    poly([[-83,179],[0,108],[82,179]],metal(99,P),'#aa6d41',2);
  }

  function marine(){
    if(i===0)scallop();
    if(i===1){
      const p=t=>at(215*Math.exp((t-1)*.24),t);
      const pts=seq(344,k=>p(1-k*.049));
      poly(pts,metal(215,P),'#593017',3);
      inside(()=>{
        for(let j=0;j<66;j++){
          const a=1-j*.25,q=p(a);
          path(q,[p(a-.93).concat(p(a+.3-T))],null,'#a54a26',Math.max(1,13*Math.exp((a-1)*.25)));
        }
        grain(1370);
      });
      poly(pts,null,'#743819',3);
      o(89,63,104,58,metal(80,P),'#894626',4,-.29);
    }
    if(i===2){
      radial(5,()=>{
        path([-57,-24],[[-28,-98,-43,-176,0,-216],[42,-157,21,-128,58,-34]],l(-64,0,49,0,['#862511','#ee7531','#fea962','#c94e2a']),'#963d2a',2);
        for(let n=0;n<16;n++)bead(Math.sin(n*.33)*6,-201+n*10,5+n*.25,P);
        for(let k=0;k<92;k++)d((rnd()-.5)*38,-rnd()*133-38,1+rnd()*1.9,'#fcce9b');
      });
      d(0,0,57,metal(62,['#bc411e','#ffab6b','#d86825']));tooth(5,54,21,gold);
    }
    if(i===3){
      const branch=(n,h,a)=>{
        const w=n*4+3;
        path([0,0],[[a*.49,-h*.33,a,-h]],null,'#74231d',w+4);
        path([0,0],[[a*.49,-h*.33,a,-h]],null,metal(h*.8,ruby),w);
        line(-2,0,a-2,-h,'#ffd09f73',1+n*.55);
        if(n>0)for(const u of [-1,1])sub(a,-h,u*(.2+rnd()*.46),()=>branch(n-1,h*.73,rnd()*h*.34-h*.17));
      };
      sub(0,204,0,()=>branch(5,126,-13),.8,1);
    }
    if(i===4) {
      for(const u of [1,-1])sub(0,0,0,()=>{
        const pts=seq(80,j=>[Math.cos(T*j/80)*(156+rnd()*12),-103+Math.sin(T*j/80)*102]);
        poly(pts,metal(147,['#523951','#a3b8a8','#fdddbf','#b3939e','#443245']),dark,4);
        o(0,-101,137,84,r(-24,-53,158,[ivory,'#f0c5c3','#ad90b3','#7b9b9b','#fff1d8']),'#e7d2b1',6);
        for(let k=-4;k<=4;k++)path([0,-7],[[k*24,-67,k*30,-130]],null,'#fff4cfb7',3);
      },1,u);
      pearl(0,44,73);glint(-26,22,31);
    }
    if(i===5){
      for(let j=0;j<17;j++){
        const x=rnd()*262-131;
        path([x,-71],[[x-102,-4,x+78,52,x,97],[x-34,157,x+42,149,x-4,rnd()*101+109]],null,choose(['#f8e0c1','#466d88','#88c7d6','#c8adc8']),rnd()*9+2);
      }
      path([-178,-45],[[-152,-269,131,-278,178,-45],[97,7,-59,12,-178,-45]],r(-40,-149,197,['#f4fcf4','#93c0ceef','#917ca7d9','#403463']),'#52425a',3);
      for(let j=-5;j<=5;j++)path([0,-190],[[j*19,-168,j*31,-38]],null,'#fbf6ff9c',4);
      for(let k=-6;k<=6;k++)o(k*26,-26-k*k*.56,18,11,'#e7d3ee97','#765586',1.8);
    }
    if(i===6){
      d(0,0,208,r(-81,-109,331,['#c1d5bf','#96ad8e','#6c897a','#3f5147','#142323']),dark,2);
      radial(10,k=>{
        o(0,-111,k%2?36:23,92,null,'#f8f8cf90',2.3);
        for(let n=0;n<22;n++){
          const w=Math.sin(n*Math.PI/21)*29;
          for(const x of [-w,w])d(x,-29-n*8,3.7,cream,dark,.75);
          if(n%2===1)pearl(0,-31-n*8,6);
        }
      });
      d(0,0,23,'#2c3120',cream,3);
    }
    if(i===7)sub(-30,204,0,()=>{
      for(let j=-4;j<=4;j++){
        const x=j*41,h=397-40*Math.abs(j),a=(j%2?35:-46);
        path([0,0],[[x+a,-83,x-a,-h*.6,x,-h],[x-13-a,-h*.55,x-102,-55,0,0]],l(-122,0,179,-302,['#1e3726','#6b7d2c','#26463b','#a8a34d']),dark,1.6);
        path([0,0],[[x+a,-83,x-a,-h*.6,x,-h]],null,'#b6a14b',3);
      }
    });
    if(i===8) {
      const silver=metal(187,S);torus(0,-166,36,17,S);
      path([-15,-133],[[-18,111],[-77,151,-136,88],[-98,79],[-210,12],[-196,127],[-163,105],[-116,189,-44,177,0,215],[51,171,126,186,164,99],[192,126],[207,7],[99,76],[138,90],[71,146,18,111],[14,-131]],silver,dark,4);
      box(-124,-99,248,33,metal(108),dark,4);
      for(const x of [-114,114])bead(x,-84,23,S);
    }
    if(i===9){
      const p=['#6b3922','#dc8246','#ffdda0','#b96829','#76421f'];
      path([-151,-81],[[-117,-134],[-73,-233,32,-213,69,-141],[174,-24,24,32,6,114],[-7,171,64,219,104,155],[114,134,86,111,76,140],[65,101,136,94,132,149],[99,253,-69,229,-71,92],[-72,4,51,-43,-27,-92],[-97,-73],[-145,-55]],metal(161,p),dark,4);
      for(let j=0;j<14;j++){
        const x=51+Math.sin(j*.29+.78)*39;
        line(x-49,-112+j*15,x+6,-120+j*15,'#885531',3);
        bead(x,-119+15*j,8,P);
      }
      for(let j=0;j<15;j++)line(-60+2*j,56+j*6,-3-j*1.5,62+j*6,'#5428178c',2);
      path([7,-79],[[91,-65,58,-3,9,3],[43,-42,7,-79]],metal(53,P),'#692d16',2);
      for(let n=0;n<6;n++)line(14,-73+n*11,33+n*3,-65+n*10,'#674428',1);
      d(-61,-136,18,dark,cream,4);d(-65,-140,5,cream);
      poly([[-91,-169],[-101,-210],[-53,-184],[-9,-214],[-1,-167]],metal(94),dark,2);
    }
  }
  function plume() {
    const tones=[sea,['#17182d','#2856a8','#82b9da','#23325a'],['#514638','#a88359','#d5b694','#695038'],['#908986','#fffaec','#f0e2cc','#acaaa4'],['#3c2818','#935f36','#e3b773','#6b2e14'],['#671d2c','#ab2939','#fea537','#2859ac'],P,['#171320','#343549','#1f313f','#19222d'],['#141216','#50464b','#30232b','#171419'],P];
    const draw=(k,b,t,s)=>{
      const cols=tones[k],bend=y=>Math.sin((y+200)*Math.PI/415)*b;
      const fill=l(-81,-169,79,136,cols);
      for(const u of [1,-1])for(let j=0;j<186;j++) {
        const v=j/185,y=-200+348*v,w=Math.sin(Math.PI*(v**s))**.54*t*(u>0?1:.81);
        const x=bend(y),dx=u*w*(.89+.16*rnd()),dy=-(113-k*3)*Math.sin(v*2+.24)*Math.pow(v,.33);
        const spread=(k===6||j>165)?rnd()*27:rnd()*5;
        const a=y+dy-spread;
        const color=k===1&&j%21<9?'#181623':k===2&&j%34<8?'#5e412d':k===4&&j%39<11?'#422616':k===7&&j>67&&j<133?'#eee7d5':fill;
        path([x,y],[[x+dx*.71,y+dy*.11,x+dx,a]],null,color,k===6?2.1:4.4);
        path([x,y],[[x+dx*.71,y+dy*.11,x+dx,a]],null,rnd()<.5?'#fff8da6e':'#23182a45',.83);
        if(k===8&&j%24===0)for(const q of [.46,.72])o(x+dx*q,y+dy*q*.5,7,9,ivory);
      }
      const spine=seq(72,n=>{const y=215-n*415/71;return [bend(y),y]});
      poly(spine,null,'#584329',6);
      poly(spine,null,'#fff0c8',3.7);
      if(k===0){
        o(20,-116,91,95,metal(99,sea),dark,2);
        o(20,-122,72,78,metal(125),dark,2);
        o(20,-112,58,64,metal(58,sea));
          o(20,-121,39,41,'#15143d');
          o(43,-94,22,19,'#3a91be');
          sub(20,-116,0,()=>radial(84,j=>{
            line(0,-57-rnd()*5,3,-91-rnd()*4,j%2?'#fbe9aa82':'#32251f58',1.7);
          }));
      }
    };
    if(i===9)for(const u of [-1,1])sub(u*37,11,u*.68,()=>draw(u<0?3:7,26,77,.72),.82);
    else sub(-22,0,[.25,-.58,.05,.71,.12,.47,-.14,-.38,.06,0][i],()=>draw(i,[30,48,43,65,24,35,60,47,35][i],[108,81,120,67,46,82,142,72,97][i],[.71,.84,.73,.91,1.07,.87,.78,.84,.63][i]),.95);
  }
}
