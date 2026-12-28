// Artistic readings, independent of specimen taxonomy and saved recipes.
import {lexicon} from './lexicon.mjs'
export const readings = {
  ice:['冰绡闪蝶','m_frost'], rose:['蔷薇燕尾','m_blush'], sea:['极光蓝闪蝶','m_azure'],
  m_10_0:['月白闪蝶','m_10_0'], m_6_1:['霜紫闪蝶','m_6_1'], m_4_0:['琥珀透翅','m_4_0'],
  p_abyss_10:['极夜星团','p_abyss_10'], m_mint:['月神蛾','m_mint']
}
export const colors={
 mist:['雾蓝','想念与记得',9,'iris'],snow:['月白','安心陪伴',2,'moon'],
 pink:['淡樱','初见的心动',5,'spring'],iris:['鸢尾紫','盼望重逢',11,'iris']
}
export const jewels={
 blue:['蓝宝石','长久守约','o_sapphire'],ruby:['红宝石','热烈告白','o_ruby'],
 opal:['欧泊','珍爱每一面','o_opal'],jade:['祖母绿','一起生长','o_emerald']
}
export const finishes={whole:'完整，欣赏本来的你',gold:'金缮，珍惜修复的痕迹',garden:'花叶补翅，陪伴成长',space:'留白，给彼此时间'}
const synonyms={
 相遇:'初遇 初见 缘分 邂逅',心动:'暗恋 喜欢 悸动',告白:'表白 热恋 爱意 爱情',温柔:'安慰 安抚 拥抱 柔软',
 重逢:'重聚 再见 归来 团圆',守护:'保护 安心 安全感',陪伴:'日常 陪你 相伴 长情 晚安',想念:'思念 异地 远方 牵挂',
 纪念:'周年 纪念日 回忆 时光',约定:'承诺 永恒 未来 守约',珍惜:'珍爱 珍藏',新生:'开始 成长 重生 蜕变',
 修复:'治愈 疗愈 和好 和解 修补',勇气:'勇敢 坚强 加油',自由:'远行 自在 放手 告别',祝福:'生日 快乐 好运 祝愿',分享:'共享'
}
export function reading(kind,id){
 const table=lexicon[kind]
 if(!table||!Object.hasOwn(table,id))return ''
 const value=table[id]
 return Array.isArray(value)?value.join(' · '):value
}
export function matchesReading(kind,id,info,terms){
 let text=[id,...(Array.isArray(info)?info:[info]),reading(kind,id)].join(' ').normalize('NFKC').toLowerCase()
 for(const [word,other] of Object.entries(synonyms))if(text.includes(word))text+=' '+other
 return terms.every(term=>text.includes(term))
}
export function designTips(){
 const row=(dict,format)=>Object.entries(dict).map(([key,entry])=>key+' '+format(entry)).join('、')
 return [
  '蝶笺原创蝶语，供创作参考。先想一件你确实知道的小事，或一句此刻想说的话。没有共同经历就写眼前的祝愿，不编造回忆。选一种心意贯穿蝶、花、宝石和翅面。',
  '蝶形可选 '+row(readings,([name,id])=>name+'（'+reading('species',id)+'）')+'。月神蛾是蛾类，仅在接受蛾类时选。',
  '花色 '+row(colors,([name,meaning])=>name+'·'+meaning)+'。主石 '+row(jewels,([name,meaning])=>name+'·'+meaning)+'。',
  '可在主石后追加一项翅面，如 sea-snow-opal-whole。'+row(finishes,v=>v)+'。未追加时，ice、rose、sea 默认用银丝花翼，其他蝶形默认完整。',
  '在背面的信里用自己的口吻写出一两处选材缘由，联系真实细节，别照抄图鉴或逐项解释。只写成品中确有的材料，不替对方设定伤痛。正面题名和回复都别剧透。'
 ].join('\n')
}
