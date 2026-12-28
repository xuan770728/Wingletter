import {reading} from './meanings.mjs'
import {normalize,species,frames,damage,materials,stickers,paper,ink} from './model.mjs'
const entries=o=>Object.entries(o).map(([k,v])=>k+'='+v).join('、')
const template={v:1,title:'作品名',species:'lilac',damage:'lt',repair:'leaf',paper:'mist',frame:'auto',scale:0.9,items:[{kind:'fern',x:0.22,y:0.68,size:0.32,angle:-30,under:true}],note:'想写给我的话',signature:'你的署名',ink:'coffee'}
export function invite(wish=''){
 return [
 '给我做一件只属于我的蝴蝶标本吧。你是这件礼物的设计者，请以你平时和我说话的口吻来写。想想我们共享的一件很小的事，决定为什么挑这只、要不要补翅、放什么在旁边。没有共同记忆就用意象，不要编造经历。请不要带入敏感隐私。'+(wish?'我的心愿是「'+wish.slice(0,220)+'」。':''),
 '这份作品会在蝶笺 Wingletter 上被实际绘制。请只回复一份合法的 JSON 对象，所有键和值用英文双引号、数字或布尔值，别加注释或另外解释。请自由选择，别照抄示例。可以朴素到只装裱一只完整或残缺的蝶。',
 '按蝶笺原创寓意选材，参考你真正知道的小事或写现在的祝福。没有共同经历就不编造。只在背面的 note 里，用自己的语气写一两处选材的缘由。',
 '格式示例 '+JSON.stringify(template),
 'species 蝶种 '+entries(Object.fromEntries(Object.entries(species).map(([k,v])=>[k,v[0]+'（'+reading('species',k).split(' · ')[0]+'）']))),
 'damage 残缺部位 '+entries(damage)+'。repair 填补 '+entries(materials)+'。完整时 repair 填 none。',
 '用许多小花或单叶拼出翅膀，repair 选 flowers 繁花、leaves 叠叶或 garden 花叶混拼。botanyStyle 为 full 满铺或 veins 沿脉。botanySize 取 fine、medium 或 bold。botanyPalette 取 spring 春野、moon 月白、iris 雾蓝、amber 秋色、velvet 酒红、echo 随原蝶色。botanySeed 为 0 到 999999 的整数。也可按下方 p_florets_ 和 p_foliage_ 的尾号自选花叶，例如 botanyFlowers 写 [5,9]、botanyLeaves 写 [6]，每项为不重复的 1 至 16 整数。空数组跟随配色。自动拼翅不占饰物名额。',
 '逐件摆放用 repair="manual"，patch 为从下至上的拼片数组。每件是 [材料ID,x,y,半径,角度,光泽码]，如 ["p_florets_5",635,310,34,15,510]。坐标相对蝶身整张正方形底稿 0..960，蝶心约 480,450。半径 2..640，角度 -360..360，光泽码 0..999 整数。可选任意 kind、@ice 等钻色或 ~paper 等切片。必须有缺口。手工拼片独立于 items。',
 '银丝花翼可用 frame="minuit"、paper="night"。冰绡闪蝶 m_frost 配右半边缺口 right 时，手工拼片可从 ["wire_fore",716,290,223,0] 和 ["wire_aft",699,671,210,0] 起笔，再铺 wire_leaf 透叶、p_fleures_1 至 p_fleures_9 花材和少量 @ice 白钻。',
 '碎钻补翅用 repair="pave"，有主钻和细镶爪的群镶用 repair="crystal"。paveStyle 为 full 满镶或 veins 镂空翅脉。paveTone 可选 ice 白、blush 粉、tide 蓝、dusk 黑、echo 随原翅取色。paveSize 为 fine 细碎、medium 适中或 bold 大颗。paveSeed 为 0 到 999999 的整数。碎钻不占饰物名额。',
 'frame 可交给系统自动配框，'+entries(frames)+'。paper 底纸 '+entries(paper)+'。scale 蝴蝶缩放 0.52 到 1.12，通常 0.90。',
 'items 拼贴数组，可为空，最多16件。kind '+entries(Object.fromEntries(Object.entries(stickers).map(([k,v])=>[k,v+'（'+reading('stickers',k)+'）'])))+'。x,y 是饰物中心相对整幅画的坐标，左上 0,0 右下 1,1，蝶心 0.50,0.46，边框占各边 0.065，底部 0.87 是题名。size 宽度 0.04 到 0.72，angle 顺时针度数 -180 到 180，under=true 置于蝶下方，否则在上面。',
 'title 不超过28个字。note 是背面真正想写给我的一句或几句私语，可藏进选材缘由，限120字。signature 你的署名限18字。ink 墨色 '+entries(ink)+'。'
 ].join('\n')
}
export function decode(input){
 const s=String(input).trim()
 if(!s||s.length>131072)throw Error('请粘贴小机的完整回信，或选择不超过 128 KB 的配方。')
 const a=s.indexOf('{'),b=s.lastIndexOf('}')
 let raw
 try{raw=JSON.parse(s.slice(a,b+1))}catch{throw Error('没找到完整配方。请小机只返回花括号内的 JSON，保留英文双引号。')}
 return normalize(raw)
}
export const examples=[
 {title:'借一扇窗',species:'raven',damage:'rb',repair:'rose',note:'把窗子安在翅膀上。这样，不管飞到哪里，你都能在地上找到一小块彩色的光。',signature:'造窗人'},
 {title:'雨停在第七页',species:'monarch',paper:'tea',damage:'right',repair:'paper',scale:.83,items:[{kind:'fern',x:.26,y:.64,size:.36,angle:-55,under:true},{kind:'blue',x:.76,y:.68,size:.26,angle:32}],note:'把那天下午夹在书里。翻到这一页的时候，雨刚好停。',signature:'晚春'},
 {title:'一小片潮汐',species:'kite',paper:'night',damage:'lt',repair:'water',scale:.84,items:[{kind:'pearl',x:.69,y:.78,size:.09},{kind:'pearl',x:.76,y:.74,size:.045}],note:'昨天你说想听海。我托一只蝴蝶，捎来一朵浪花。',ink:'blue',signature:'岛屿'},
 {title:'此刻的蓝',species:'morpho',paper:'ivory',frame:'brass',scale:.94,note:'今天遇见的蓝，和你上次形容的那种好像。什么也没添。',signature:'收集蓝色的人'},
 {title:'月亮的另一面',species:'lilac',paper:'mist',frame:'silver',damage:'right',repair:'sky',scale:.82,items:[{kind:'moon',x:.22,y:.71,size:.16,angle:28},{kind:'spray',x:.74,y:.65,size:.39,angle:58,under:true}],note:'今晚抬头看。缺的那半边月亮，被我借来给你补翅膀了。',signature:'守夜人'},
 {title:'在五月发芽',species:'emerald',paper:'ivory',damage:'left',repair:'wood',items:[{kind:'lavender',x:.8,y:.67,size:.36,angle:0,under:true}],note:'等你路过的那天，恰好开花。',signature:'南风'}
].map(normalize)

examples.unshift(normalize({"v":1,"title":"月下青鳞","species":"m_1_0","frame":"auto","paper":"chalk","damage":"none","repair":"none","ink":"blue","note":"有些蓝色要等你侧过身才看得见。\n你动一动手，今晚的潮水就从翅尖漫过来。","signature":"观潮者","scale":0.84,"items":[],"strokes":[]}))
export const jewelStudy=normalize({title:'落在翅上的雪',species:'m_1_0',paper:'night',damage:'right',repair:'pave',paveStyle:'full',paveSize:'medium',paveTone:'ice',paveSeed:27,scale:.96,ink:'blue',note:'有一片雪落下来的时候，我正好抬头。\n\n现在，你稍微转一转画框，就能看见那一瞬间。',signature:'冬日来信'})
examples.unshift(jewelStudy)

export const studies={
 rose:normalize({title:'一瞬蔷薇',species:'m_blush',scale:.69,paper:'night',frame:'noir',note:'我把手轻轻挪了一下，\n它就从一片银，变成了玫瑰色。\n\n你也试试。',ink:'berry',signature:'拾光人'}),
 ice:normalize({title:'雪落无声',species:'m_frost',paper:'chalk',frame:'alba',scale:.72,ink:'blue',note:'有那么一会儿，窗外的雪落在了翅膀上。',signature:'冬至'}),
 midnight:normalize({title:'夜航',species:'m_azure',paper:'night',frame:'noir',scale:.73,ink:'blue',note:'光藏在深蓝里。\n换个角度，才看得见它。',signature:'夜航人'}),
 moon:normalize({title:'月亮来信',species:'m_mint',scale:.75,paper:'chalk',frame:'alba',ink:'coffee',note:'那天窗上停了一只蛾。\n和月亮一样安静。',signature:'留灯人'}),
 herbarium:normalize({title:'春日标本',species:'m_blush',scale:.56,paper:'ivory',frame:'noir',items:[{kind:'teaRose',x:.34,y:.464,size:.633,angle:12,under:true},{kind:'teaRose',x:.267,y:.553,size:.5,angle:-9,under:true}],note:'那两枝花晒干以后，我把它们收在了一起。',signature:'花房'}),
 frost:normalize({"v":1,"title":"霜降以前","species":"m_1_0","scale":0.92,"frame":"salon2","paper":"night","damage":"right","repair":"manual","patch":[["p_foliage_12",867,90,88,49,565],["p_foliage_11",892,199,78,22,565],["p_foliage_9",805,147,85,16,565],["p_foliage_12",687,198,91,46,565],["p_foliage_11",612,279,80,18,565],["p_foliage_12",557,381,68,-12,565],["p_foliage_9",758,280,90,40,565],["p_foliage_11",828,350,87,60,565],["p_foliage_12",699,388,73,85,565],["p_foliage_12",861,273,68,16,565],["p_foliage_9",612,506,103,125,565],["p_foliage_12",563,596,90,167,565],["p_foliage_11",744,500,105,89,565],["p_foliage_12",798,553,87,134,565],["p_foliage_9",808,659,82,151,565],["p_foliage_12",720,650,109,191,565],["p_foliage_11",619,709,91,-167,565],["p_foliage_12",763,749,78,154,565],["p_foliage_11",823,817,52,148,565],["p_foliage_12",865,895,62,142,565],["p_florets_4",855,117,58,25,521],["p_florets_3",732,199,78,65,521],["p_florets_9",812,180,46,-16,521],["p_florets_2",881,222,45,-23,521],["p_florets_9",621,274,48,-79,521],["p_florets_4",778,291,89,76,521],["p_florets_2",597,386,76,-40,521],["p_florets_3",639,318,61,-3,521],["p_florets_9",833,358,55,67,521],["p_florets_10",690,377,38,-3,521],["p_florets_2",746,399,39,43,521],["p_florets_10",914,58,29,21,521],["p_florets_2",537,458,34,16,521],["p_florets_10",564,529,51,45,521],["p_florets_4",690,521,82,48,521],["p_florets_9",775,509,38,22,521],["p_florets_2",816,585,46,15,521],["p_florets_3",631,605,85,30,521],["p_florets_9",738,625,61,-30,521],["p_florets_4",606,702,41,0,521],["p_florets_2",685,726,56,75,521],["p_florets_10",794,710,47,0,521],["p_florets_3",776,771,35,0,521],["p_florets_9",839,845,27,0,521],["p_florets_2",856,904,18,0,521],["@ice",855,117,13,0,398],["@ice",811,180,9,51,398],["@ice",881,222,9,102,398],["@ice",621,274,11,153,398],["@ice",778,291,16,29,398],["@ice",597,386,12,80,398],["@ice",833,358,11,131,398],["@ice",690,377,7,7,398],["@ice",746,399,10,58,398],["@ice",914,58,7,109,398],["@ice",537,458,8,160,398],["@ice",564,529,10,36,398],["@ice",690,521,14,87,398],["@ice",775,509,8,138,398],["@ice",816,585,9,14,398],["@ice",738,625,12,65,398],["@ice",606,702,9,116,398],["@ice",685,726,11,167,398],["@ice",794,710,10,43,398],["@ice",839,845,6,94,398]],"ink":"blue","note":"有一颗露水，留在白梨花的花心里。\n我把它换成了一颗不会干的。","signature":"拾花人"}),
 garden:normalize({title:'半边春天',species:'m_1_0',paper:'night',damage:'right',repair:'garden',botanySeed:10,scale:.95,note:'春天来的那天，窗台上只落了一片花瓣。\n到傍晚，我已经把整座花园拼给了你。',signature:'种花的人'}),
 flowers:normalize({title:'迟来的玫瑰',species:'m_5_2',paper:'night',damage:'right',repair:'flowers',botanySeed:10,botanyPalette:'velvet',scale:.95,note:'赶在最后一朵玫瑰合拢前，留住了整个黄昏。',signature:'暮色'}),
 leaves:normalize({title:'林间手札',species:'m_1_0',paper:'chalk',damage:'left',repair:'leaves',botanySeed:16,botanyPalette:'spring',scale:.95,note:'我路过一片树林，风正好从你那边吹过来。\n你看，每一片小叶子都记着它的方向。',signature:'林间来信'})
}
examples.unshift(...Object.values(studies))

// Individual studies, under glass. Keep the order stable for the wall prints.
export const prismStudy=normalize({title:'掬一捧碎光',species:'m_6_2',frame:'noir',paper:'night',scale:.78,damage:'right',repair:'crystal',items:[{kind:'diamond',x:.219,y:.680,size:.083,angle:-13},{kind:'diamond',x:.18,y:.749,size:.043,angle:31}],note:'把它向窗边转一点点。\n看见了吗，刚才亮的是另一颗。',signature:'拾光人'})
examples.push(prismStudy,...[
 ['m_5_1','十月迁徙','还记得秋天第一次穿毛衣的日子吗？'],
 ['m_8_1','黑白琴键','窗帘被风吹动，光落在你手背上。'],
 ['m_4_0','琥珀色的风','茶还温着，来窗边坐一会儿。'],
 ['m_3_0','南方的雨','每一滴水顺着叶尖落下，天又亮一些。'],
 ['m_9_3','日落之前','把今天的晚霞装进一只小匣子。'],
 ['m_2_0','回航','你推门那阵风，也吹到这里了。']
].map(([species,title,note],i)=>normalize({species,title,note,signature:'蝶笺',scale:.76,frame:i%2?'noir':'alba',paper:i%2?'night':'chalk'})))

// Two individually placed keepsakes, editable in the same repair tray.
studies.atelier=normalize({"species":"m_frost","title":"雾里蓝","scale":0.77,"paper":"chalk","frame":"alba","damage":"right","repair":"manual","signature":"花房值夜人","ink":"blue","note":"那晚你说，天快亮的时候，蓝色最浅。\n我等到四点五十七分，把那一小片天留在了这里。","patch":[["p_foliage_11",820,209,122,29,993],["p_foliage_12",731,279,118,18,322],["p_foliage_12",855,301,107,14,165],["p_foliage_11",640,365,101,9,246],["p_foliage_12",698,377,141,46,873],["p_foliage_9",809,405,120,67,272],["p_foliage_11",603,458,109,116,952],["p_foliage_11",597,601,103,160,968],["p_foliage_12",743,565,158,123,376],["p_foliage_11",815,662,114,139,800],["p_foliage_11",668,726,144,165,880],["p_foliage_12",728,748,111,154,824],["p_florets_4",827,175,56,2,96],["p_florets_2",784,221,67,79,48],["p_florets_9",873,247,51,19,680],["p_florets_9",706,253,50,-63,928],["p_florets_10",868,346,80,124,392],["p_florets_12",836,432,55,30,400],["p_florets_4",781,385,92,-10,920],["p_florets_10",668,348,82,-8,896],["p_florets_9",626,426,56,39,688],["p_florets_2",552,422,55,-19,800],["p_florets_9",576,531,67,-25,864],["p_florets_10",675,609,93,72,296],["p_florets_4",625,684,56,-15,944],["p_florets_9",836,614,65,17,872],["p_florets_2",809,737,59,-30,936],["p_florets_10",746,789,78,39,456],["p_florets_2",751,522,58,-35,872],["p_florets_10",752,298,58,-8,152],["p_florets_2",751,694,69,-50,16],["p_florets_4",835,562,45,33,568],["p_florets_9",791,581,44,-15,464],["p_florets_2",702,416,42,-27,856],["p_florets_9",730,467,52,3,304],["p_florets_10",611,345,40,-37,968],["p_florets_2",661,773,45,25,432],["p_florets_10",655,508,41,-70,336],["p_florets_9",882,139,28,-19,368],["p_florets_2",629,580,37,63,504],["@ice",535,475,24,-24,928],["@tide",560,465,14,18,368],["@ice",593,462,18,15,688],["@ice",616,460,9,25,976],["@ice",649,457,12,4,304],["@ice",685,473,27,6,848],["@ice",797,461,26,5,440],["@tide",711,733,15,22,280],["@ice",713,751,9,60,744],["@ice",738,614,34,17,712],["@ice",757,643,14,111,584],["@ice",820,278,27,-1,288],["@ice",858,203,14,-16,72],["@ice",708,311,16,-2,248],["@tide",773,349,20,13,584],["@ice",752,352,12,66,0],["@ice",891,190,9,-11,440],["@ice",687,236,14,28,808],["@ice",598,630,21,-24,472],["@ice",672,671,15,-65,128],["@ice",787,413,13,32,592],["@ice",865,681,16,-10,272],["@tide",723,823,11,-2,968],["@ice",638,281,15,16,568]]})
studies.ember=normalize({"species":"m_blush","title":"蔷薇余烬","scale":0.77,"paper":"night","frame":"noir","damage":"right","repair":"manual","signature":"花房值夜人","ink":"blue","note":"花房要关灯了。\n我把最后一朵玫瑰摘下来，放在你伸手就能碰到的地方。","patch":[["p_foliage_15",820,179,122,29,993],["p_foliage_16",731,245,118,18,322],["p_foliage_16",855,266,107,14,165],["p_foliage_15",640,327,101,9,246],["p_foliage_16",698,338,141,46,873],["p_foliage_9",809,365,120,67,272],["p_foliage_15",603,415,109,116,952],["p_foliage_15",597,551,103,160,968],["p_foliage_16",743,517,158,123,376],["p_foliage_15",815,609,114,139,800],["p_foliage_15",668,670,144,165,880],["p_foliage_16",728,691,111,154,824],["p_florets_16",827,147,56,2,96],["p_florets_5",784,190,67,79,48],["p_florets_6",873,215,51,19,680],["p_florets_6",706,221,50,-63,928],["p_florets_7",868,309,80,124,392],["p_florets_8",836,391,55,30,400],["p_florets_16",781,346,92,-10,920],["p_florets_7",668,311,82,-8,896],["p_florets_6",626,385,56,39,688],["p_florets_5",552,381,55,-19,800],["p_florets_6",576,485,67,-25,864],["p_florets_7",675,559,93,72,296],["p_florets_16",625,630,56,-15,944],["p_florets_6",836,564,65,17,872],["p_florets_5",809,680,59,-30,936],["p_florets_7",746,730,78,39,456],["p_florets_5",751,476,58,-35,872],["p_florets_7",752,263,58,-8,152],["p_florets_5",751,640,69,-50,16],["p_florets_16",835,514,45,33,568],["p_florets_6",791,532,44,-15,464],["p_florets_5",702,375,42,-27,856],["p_florets_6",730,424,52,3,304],["p_florets_7",611,308,40,-37,968],["p_florets_5",661,715,45,25,432],["p_florets_7",655,463,41,-70,336],["p_florets_6",882,112,28,-19,368],["p_florets_5",629,531,37,63,504],["@ice",535,432,24,-24,928],["@ruby",560,422,14,18,368],["@blush",593,419,18,15,688],["@ice",616,417,9,25,976],["@ice",649,414,12,4,304],["@ice",685,430,27,6,848],["@ice",797,418,26,5,440],["@ruby",711,677,15,22,280],["@ice",713,694,9,60,744],["@ice",738,564,34,17,712],["@ice",757,591,14,111,584],["@ice",820,244,27,-1,288],["@blush",858,173,14,-16,72],["@ice",708,276,16,-2,248],["@ruby",773,312,20,13,584],["@ice",752,315,12,66,0],["@ice",891,161,9,-11,440],["@blush",687,204,14,28,808],["@ice",598,579,21,-24,472],["@ice",672,618,15,-65,128],["@ice",787,373,13,32,592],["@ice",865,627,16,-10,272],["@ruby",723,762,11,-2,968],["@ice",638,247,15,16,568],["p_foliage_16",801,769,75,24,808],["@ruby",823,800,21,12,360],["@ice",839,831,15,30,230],["@ice",850,851,10,-2,440],["@ice",858,867,8,8,240],["p_florets_5",880,896,40,81,230],["@blush",880,896,14,13,919]],"items":[]})
examples.push(studies.atelier,studies.ember)

// The silver wing is a v1 recipe. Nothing here is baked onto a photograph.
// Coordinates refer to the same board used by the hand repair bench.
const silverWing=[
 ['wire_fore',716,290,223,0],['wire_aft',699,671,210,0],
 ['wire_leaf',822,187,89,-30],['wire_leaf',728,272,78,-12],['wire_leaf',609,381,95,-26],
 ['wire_leaf',774,526,87,38],['wire_leaf',620,642,81,51],['wire_leaf',611,730,84,-117],
 ['wire_leaf',706,805,55,-15],
 ['p_fleures_7',594,313,30,-12],['p_fleures_7',641,258,20,-62],
 ['p_fleures_7',879,97,24,28],['p_fleures_7',894,219,32,12],
 ['p_fleures_7',817,552,23,36],['p_fleures_7',624,794,28,-52],
 ['p_fleures_1',852,106,26,14],['p_fleures_3',895,127,22,-34],
 ['p_fleures_2',688,218,38,22],['p_fleures_1',745,261,31,-9],
 ['p_fleures_8',842,278,73,16],['p_fleures_3',875,331,29,-28],
 ['p_fleures_1',628,421,30,-54],['p_fleures_6',774,342,75,-24,319],
 ['p_fleures_2',837,410,34,14],['p_fleures_5',708,412,67,24,610],
 ['p_fleures_2',657,382,22,46],['p_fleures_3',644,432,33,25,266],
 ['p_fleures_1',562,397,43,-8,888],['p_fleures_3',576,423,23,19],
 ['p_fleures_8',617,552,57,29],['p_fleures_4',681,548,69,-19],
 ['p_fleures_3',555,576,35,-21,818],['p_fleures_2',605,606,29,3],
 ['p_fleures_3',830,631,33,-31],['p_fleures_1',791,647,37,18],
 ['p_fleures_2',813,686,32,53,402],['p_fleures_6',607,722,60,32,267],
 ['p_fleures_5',719,697,80,-36,520],['p_fleures_2',652,754,31,57],
 ['p_fleures_1',604,799,19,18],['p_fleures_3',691,834,43,-8],
 ['@ice',748,186,14,27,998],['@ice',899,175,10,51,801],
 ['@ice',667,283,17,12,931],['@ice',607,304,8,15,827],['@ice',629,464,15,38,818],
 ['@ice',731,474,10,19,771],['@ice',769,564,18,33,846],['@ice',546,673,10,8,783],
 ['@ice',792,749,9,25,727],['@ice',747,816,11,49,852],['o_sapphire',529,515,25,-7,734]
]
studies.filigree=normalize({
 title:'雾里蓝 · 银翼',species:'m_frost',frame:'minuit',paper:'night',scale:1.065,
 damage:'right',repair:'manual',patch:silverWing,ink:'blue',
 note:'雾散之前，窗上有一朵蓝色的花。\n\n我去拿纸，回来时，它已经飞到窗外了。',signature:'蝶笺'
})
examples.push(studies.filigree)

studies.petal=normalize({
 title:'薄暮樱',species:'m_blush',frame:'minuit',paper:'night',scale:1,
 damage:'right',repair:'manual',ink:'berry',signature:'蝶笺',
 note:'回家的时候，口袋里多了一片花瓣。\n想起你曾经把一整条街的春天，都叫作那棵树。',
 patch:[
  ['wire_fore',721,229,223,0],['wire_aft',704,610,210,0],
  ['wire_leaf',821,137,98,-35],['wire_leaf',696,250,101,-19],
  ['wire_leaf',607,322,96,-45],['wire_leaf',824,284,78,-24],
  ['wire_leaf',734,473,106,35],['wire_leaf',623,553,109,62],
  ['wire_leaf',777,674,76,133],['wire_leaf',687,757,60,45],
  ['wire_leaf',751,830,79,58],
  ['p_florets_5',878,48,32,-16],['p_florets_2',900,145,45,25],
  ['p_fleures_9',673,176,36,11],['p_florets_5',747,185,63,31],
  ['p_florets_6',805,259,84,34],['p_fleures_8',687,296,69,32],
  ['p_florets_5',615,339,53,-10],['p_fleures_9',571,355,28,37],
  ['p_florets_5',895,259,34,24],['p_florets_2',859,333,29,-13],
  ['p_florets_5',576,485,28,17],['p_fleures_9',721,449,46,27],
  ['p_florets_5',820,540,56,45],['p_florets_2',781,597,49,55],
  ['p_florets_6',681,570,72,-11],['p_florets_5',622,661,66,20],
  ['p_florets_5',710,715,55,-19],['p_fleures_9',638,770,34,36],
  ['@blush',806,61,17,23,801],['@ice',781,116,10,1,680],['@ice',674,233,14,40,984],
  ['@ice',914,211,13,13,898],['@ice',579,282,11,17,781],['@blush',731,363,22,18,929],
  ['@ice',618,406,11,7,820],['@ice',572,576,15,35,618],['@ice',863,556,9,29,801],
  ['@ice',762,742,14,32,819],['o_ruby',545,437,22,-4,733],['o_ruby',798,904,31,-27,548]
 ]
})
studies.tidal=normalize({
 title:'潮汐之心',species:'m_azure',frame:'minuit',paper:'night',scale:1.035,
 damage:'right',repair:'manual',ink:'blue',signature:'蝶笺',
 note:'今天的海很安静。\n连最小的一朵浪花，也能听见它落在岸上的声音。',
 patch:[
  ['wire_fore',716,300,223,0],['wire_aft',699,681,210,0],
  ['wire_leaf',840,185,90,-32],['wire_leaf',765,269,88,-28],['wire_leaf',649,372,114,-32],
  ['wire_leaf',815,394,87,-17],['wire_leaf',727,473,71,10],['wire_leaf',625,602,105,59],
  ['wire_leaf',768,575,120,38],['wire_leaf',735,688,110,64],['wire_leaf',651,773,85,52],
  ['p_fleures_7',905,140,35,123],['p_fleures_9',857,110,23,-7],
  ['p_fleures_5',683,285,44,33],['p_florets_12',782,330,90,-16],
  ['p_fleures_8',866,288,61,29],['p_fleures_3',836,341,32,41],
  ['p_fleures_1',892,221,27,40],['p_fleures_2',608,351,25,0],
  ['p_fleures_9',565,394,23,6],['p_fleures_4',664,429,51,37],
  ['p_fleures_9',716,405,29,23],['p_fleures_5',612,534,48,-24],
  ['p_fleures_3',568,566,30,-3],['p_fleures_8',802,650,62,24],
  ['p_florets_12',677,643,78,-54],['p_fleures_1',726,690,39,-26],
  ['p_fleures_4',583,721,55,10],['p_fleures_5',697,830,56,-45],
  ['p_fleures_1',625,815,26,52],['p_fleures_9',752,799,26,33],
  ['@ice',912,128,11,29,825],['@ice',751,204,16,23,931],['@tide',823,205,11,31,901],
  ['@ice',632,277,10,25,986],['@ice',853,404,15,27,718],['@ice',750,477,10,13,891],
  ['@ice',601,471,14,22,821],['@ice',833,548,12,17,883],['@ice',737,553,18,31,898],
  ['@tide',560,626,10,35,909],['@ice',638,726,11,4,611],['@ice',790,763,12,17,720],
  ['o_opal',536,524,23,-21,660]
 ]
})
examples.push(studies.petal,studies.tidal)
