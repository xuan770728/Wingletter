// Run after extending the public collections. Keep the API validation lists synchronized.
import * as tables from './public/inventory.mjs'
import {writeFileSync,copyFileSync} from 'node:fs'
writeFileSync(new URL('./core/inventory.mjs',import.meta.url),Object.entries(tables).map(([key,value])=>'export const '+key+'='+JSON.stringify(value)).join('\n')+'\n')
copyFileSync(new URL('./public/model.mjs',import.meta.url),new URL('./core/model.mjs',import.meta.url))
copyFileSync(new URL('./public/patch.mjs',import.meta.url),new URL('./core/patch.mjs',import.meta.url))
console.log(Object.keys(tables.butterflyCatalog).length,'species studies,',Object.keys(tables.ornamentCatalog).length,'ornaments')

// Keep the web-readable catalogue in sync with the browser and CLI.
import {existsSync} from 'node:fs'
import * as model from './public/model.mjs'
import {invite} from './public/letters.mjs'
import {lexicon} from './public/lexicon.mjs'
import {reading,designTips} from './public/meanings.mjs'
const lines=[
 '蝶笺 · 蝶语图鉴','',
 '每句都是蝶笺的原创诠释。可以借用，也可以按你们的故事另作解释。蝶名含艺术命名，物种插画不作自然鉴定。','',
 designTips(),'',
 '回到 https://wingletter-atelier.xuan770728.chatgpt.site/gift 复制邀请。给 AI 的完整做法见 https://wingletter-atelier.xuan770728.chatgpt.site/llms.txt 。',
 '回礼网址 https://wingletter-atelier.xuan770728.chatgpt.site/#gift/蝶形-花色-主石/作品名/落款/背面的信',
 '用下方任一蝶形 ID 加上花色、主石代号。例 m_6_1-iris-opal-garden。翅面后缀可省略。题名 28 字、落款 18 字、信 120 字以内，三段分别用 encodeURIComponent 编码。',
 '请私下发送可点击的观赏链接。网址内含未加密的信件，不写敏感信息。下表饰物和其他字段的 ID 仅用于完整配方。'
]
const sections={species:'蝶形',stickers:'饰物',damage:'翅面',materials:'修补方式',paper:'衬底',frames:'装裱',botanyPalette:'花叶配色',paveTone:'碎钻颜色',ink:'墨水'}
for(const [kind,label] of Object.entries(sections)){
 const entries=kind==='materials'?{...model.materials,manual:'手工补翅'}:model[kind]
 lines.push('','【'+label+' · '+Object.keys(entries).length+'】','')
 if(Object.keys(entries).length!==Object.keys(lexicon[kind]).length)throw Error('检查图鉴 '+kind)
 for(const [id,item] of Object.entries(entries)){
  const text=reading(kind,id)
  if(!text)throw Error('缺少寓意 '+kind+' '+id)
  lines.push(id+'　'+(Array.isArray(item)?item[0]:item)+'　'+text)
 }
}
writeFileSync(new URL('./public/meanings.txt',import.meta.url),lines.join('\n')+'\n')
const example=existsSync(new URL('./opensource/examples/',import.meta.url))?'./opensource/examples/':'./examples/'
writeFileSync(new URL(example+'invite.txt',import.meta.url),invite()+'\n')
