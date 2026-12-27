export const artWings={},artStickers={},index={}
function group(sheet,hue,names,keywords=''){
 const wing=!!hue
 const rows=names.split(' ')
 if(rows.length!==16)throw Error('Incorrect number of tiles '+sheet)
 rows.forEach((name,i)=>{
  const key='p_'+sheet+'_'+(i+1)
  if(wing)artWings[key]=[name,'艺术蝶',hue,'',keywords+' '+name]
  else artStickers[key]=[name,keywords.split(' ')[i],sheet]
  index[key]=[sheet,i]
 })
}
group('abyss','深海','碧海长尾 蓝釉 白瓷燕尾 火铜夜蝶 蔚蓝 月光石 紫电 松石薄纱 碎金航线 极夜星团 蓝孔雀 雷雨 潮汐 琉璃斑 绿松浪花 海盐','蓝 青 黑 金属 虹彩')
group('silk','月白','绢雪 银霜玻璃 雪松网脉 红印 棕糖玻璃 黑蕾丝 远山青 梨花落 银丝 斑驳 奶油杏 雾斑眼 月晕 晨纱 乳白流苏 雀斑','白 透明 珍珠 薄纱')
group('velvet','红幕','黑樱桃 朱缎 暮红 绯色尾 夜玫瑰 赤线 霜尖 红珊瑚 橙豹 柑橘 赭石 琥珀斜阳 火眼 红丝带 花火 红纹','红 橙 黑 琥珀')
group('spring','森林','翡翠弧 薄荷网 绿斑 孔雀石 嫩芽 青叶 森林 大溪地 青柠 蕉叶 翠尾 苍玉 碧落 青金 松林 藤纹','绿 青 玉')
group('bloom','花雾','紫罗兰 月白绶带 金紫 紫绸 桃花尾 樱色 蔷薇影 烟霞 豆沙 晚樱 玫瑰石 粉霞 李子 薰衣草 覆盆子 鸢尾','粉 紫 玫瑰')
group('amber','落日','金虎 琥珀豹 赤日 猫头鹰 柠檬 黄水仙 黄玉 含羞草 树皮 榛果 赭叶 焦糖 蜜糖 奶茶 小麦 锦秋','黄 橙 琥珀 棕')
group('garden','','飞燕草 蓝花束 三色堇 风信子 铃兰 白雏菊 雪花 满玉兰 虞美人 野蔷薇 荷包牡丹 樱花枝 细蕨 尤加利 铁线蕨 枫叶','花卉 花卉 花卉 花卉 花卉 花卉 花卉 花卉 花卉 花卉 花卉 花卉 枝叶 枝叶 枝叶 枝叶')
group('relic','','洛可可 金鸟笼 蓝宝坠 珍珠坠 银剪 怀表 银钥匙 紫晶戒 珠宝结 珍珠链 浮雕像 祖母绿 短剑 金蛾 银月 太阳','金工 金工 宝石 宝石 古物 古物 古物 宝石 金工 金工 古物 宝石 古物 金工 星象 星象')
group('tide','','扇贝 鹦鹉螺 螺塔 珍珠 白珊瑚 红珊瑚 海星 海马 银羽 孔雀羽 粉绒羽 鸦羽 白晶簇 烟晶 青金石 绿萤石','海洋 海洋 海洋 海洋 海洋 海洋 海洋 海洋 羽翎 羽翎 羽翎 羽翎 矿石 矿石 矿石 矿石')
group('diary','','蜡封信 卷轴 纸鹤 旧稿 酒红绒 黑丝绸 象牙蕾丝 纱结 羽毛笔 星图 花瓶 放大镜 茶杯 皮面书 红蜡 火柴盒','纸笺 纸笺 纸笺 纸笺 织物 织物 织物 织物 古物 星象 古物 古物 古物 古物 纸笺 古物')
group('wood','','橡果 松果 枯木 橄榄枝 酸浆 银扇 蒲公英 银杏 百合 蓟花 冬青 三叶草 红伞菇 野菌 蕨芽 根茎','枝叶 枝叶 枝叶 枝叶 枝叶 枝叶 花卉 枝叶 花卉 花卉 枝叶 枝叶 枝叶 枝叶 枝叶 枝叶')
function macro(sheet,names,hues){
 names.split(' ').forEach((name,i)=>{
  const id='m_'+sheet+'_'+i
  artWings[id]=[name,'微距拟真','微距','',hues.split('/')[i]+' '+name]
  index[id]=['macro'+sheet,i,sheet<3?1:2]
 })
}
macro(0,'蓝缎闪蝶','蓝 白 虹彩')
macro(1,'青鳞凤蝶','绿 蓝 黑 虹彩')
macro(2,'燕尾凤蝶','黄 白 黑 红')
macro(3,'绿绒鸟翼 碧环凤蝶 孔雀斑蝶 墨绿尾蝶','鸟翼 黑 绿/绿 蓝 黑/绿 斑/绿 黑')
macro(4,'琥珀透翅 树纹白蝶 珠光闪蝶 雪山绢蝶','透明 棕/黑白 斑/透明 银白/白 红')
macro(5,'红带蛱蝶 斑纹君主 绯红凤蝶 长翅邮差','红 黑 白/橙 黑/红 黑/红 黑')
macro(6,'紫帝蝶 霜紫闪蝶 琉璃凤蝶 高山蓝蝶','紫 白/淡紫 银/蓝 黑/蓝 银')
macro(7,'橙翅长蝶 柠黄粉蝶 枯叶蝶 霜纹眼蝶','橙/黄/褐 枯叶/白 黑')
macro(8,'蓝盐斑蝶 斑马燕尾 乳带凤蝶 银点蓝蝶','黑 蓝/白 黑 绿/黑 白 红/蓝 白')
macro(9,'银斑豹蝶 蓝眼蛱蝶 枭眼蝶 欧孔雀蝶','铜 橙/褐 蓝/褐/红')
macro(10,'月白闪蝶 灰尾蝶 桃脉白蝶 金褐绢蝶','白/银 灰/白 粉/金 棕')

group('florets','','洋甘菊 白梨花 奶油蔷薇 白矢车菊 淡樱 粉庭玫瑰 绛红蔷薇 桃色福禄考 勿忘草 蓝绣球 紫堇菜 蓝矢车菊 金凤花 杏色金盏 橙秋英 酒红虞美人',Array(16).fill('花冠').join(' '))
group('foliage','','青柠叶 嫩芽 黄杨叶 梨绿叶 深木兰 玫瑰叶 山毛榉 油茶叶 斑银叶 薄荷叶 霜银叶 雾蓝桉 金秋叶 琥珀叶 朱红叶 暮紫叶',Array(16).fill('单叶').join(' '))

// Individually scanned-style studies are single plates, not cells in a contact sheet.
for (const [id,sheet,name,colors] of [
 ['m_blush','blush','蔷薇燕尾','粉 玫瑰 黑 珠光 尾突'],
 ['m_azure','blue','极光蓝闪蝶','蓝 虹彩 靛蓝 青'],
 ['m_frost','white','冰绡闪蝶','白 冰蓝 珠光 斑'],
 ['m_mint','mint','月神蛾','青 绿 月蛾 尾 伴藏']
]){
 artWings[id]=[name,'微距拟真','微距','',colors+' '+name]
 index[id]=[sheet,0,1]
}
artStickers.teaRose=['干燥茶玫瑰','花卉','压花']
index.teaRose=['teaRose',0,1]

// The settings are drawn at the requested size. Flowers use a separate
// 3 × 3 tray and never change the cell numbers in the classic atlases.
for(const [id,label] of Object.entries({wire_fore:'银丝前翅',wire_aft:'银丝后翅',wire_leaf:'银脉透叶'})){
 artStickers[id]=[label,'银丝花翼','银工']
}
;['雾蓝勿忘草','星蓝勿忘草','初开勿忘草','霜蓝绣球','月白绣球','藤紫绣球','双生花苞','侧开白绣球','白雪花'].forEach((name,i)=>{
 const id='p_fleures_'+(i+1)
 artStickers[id]=[name,'银丝花翼','压花']
 index[id]=['porcelain',i,3]
})
