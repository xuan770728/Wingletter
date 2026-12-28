import {designTips,readings,reading} from './meanings.mjs'
// Include the whole short recipe in the copied text for chat clients that
// cannot load web pages or run tools. No chat or clipboard reads are needed.
export function codeInvitation(){
 return [
  '请用蝶笺送我一只蝴蝶。你来选蝶、花和主石，取一个名字，用你的名字落款，给我写一封藏在背面的短信。无需联网。',
  designTips(),
  '请只回复一个纯文本代码块，里面仅放一行实填的蝶笺码。用下方格式，保留开头的“蝶笺/”和分隔符，替换所有占位词。不要生成网址、搜索链接、附件或预览。',
  '蝶笺/蝶形-花色-主石/作品名/落款/背面的信',
  '例如材料可写 ice-snow-opal。作品名最多28字，落款18字，信120字。直接写中文，使用全角标点，正文避开半角斜杠、井号和百分号。码含未加密的信，不写敏感信息，不公开送展。'
 ].join('\n')
}

export function invitation(origin){
 return [
  '请送我一只蝶笺。你来选蝶、花和主石，取一个名字，落款用你的名字，在背面写几句你想对我说的话。请直接发给我进入蝶笺原站观赏台的可点击网页链接，每件作品一个。我要能旋转、翻面、继续制作，自己选择是否添加进展厅。不要只发 HTML 附件、图片、ZIP 或制作台首页，别提前说信里写了什么。制作说明 '+origin+'/gift',
  designTips(),
  '能打开网页时，可先读 '+origin+'/meanings.txt 选用全部 300 款的蝶形 ID，替换下面的蝶形。',
  '即使你不能联网，也能直接按下面的规则做。请在私聊里用 Markdown 回赠一个名为「拆开你的蝶笺」的可点击链接。网址格式如下，替换所有占位词，保留 #gift/ 和分隔符。',
  origin+'/#gift/蝶形-花色-主石/作品名/落款/背面的信',
  '比如 sea-snow-opal。作品名最多28字、落款18字、信120字。链接写成一行，中文用全角标点，避免空格和英文符号或将各段按 URL 组件编码。链接内含信件全文，请勿包含敏感信息或公开送展。能运行本仓库时，也可用 node wingletter.mjs link piece.json 生成完整配方的原站链接。',
  '如果无法发链接，请单独给我一行实填的 蝶笺/蝶形-花色-主石/作品名/落款/背面的信 。'
 ].join('\n')
}

export function bindCopy({copy,status,manual},text,write){
 copy.onclick=async()=>{
  try{
   await write(text)
   copy.querySelector('span').textContent='已复制邀请'
   status.textContent='去私聊里粘贴邀请。收到蝶笺码后，回来点「打开回信」。'
   manual.hidden=true
  }catch{
   manual.value=text;manual.hidden=false
   manual.focus();manual.select();manual.setSelectionRange(0,text.length)
   status.textContent='当前浏览器限制了复制。请长按下方文字，全选并复制。'
  }
 }
}

function init(){
 const el=id=>document.getElementById(id)
 const link=el('use-link')
 const copy=el('invite'),status=el('status'),manual=el('manual')
 function setMode(){
  const direct=link.checked
  manual.hidden=true;manual.value=''
  copy.querySelector('span').textContent=direct?'复制链接邀请':'复制无网址邀请'
  status.textContent=direct?'直达链接会显示站点账号名。部分聊天工具可能把整封信当作搜索词。':'邀请和蝶笺码都不带网址。收到后，复制整行到「打开回信」。'
  bindCopy({copy,status,manual},direct?invitation(location.origin):codeInvitation(),t=>navigator.clipboard.writeText(t))
 }
 link.checked=false
 link.onchange=setMode
 setMode()

 // After selection, show the thumbnail first. Replace it with the studio's
 // full-resolution canvas only after all material sheets have arrived.
 const buttons=[...document.querySelectorAll('[data-art]')]
 const art=el('art'),print=el('print')
 let revision=0
 async function choose(button){
  const ticket=++revision,key=button.dataset.art,title=button.textContent
  for(const b of buttons)b.setAttribute('aria-pressed',String(b===button))
  const href='/#'+key
  const code={filigree:'ice',petal:'rose',tidal:'sea'}[key]
  const [name,id]=readings[code]
  el('sample-voice').textContent=name+'  ·  '+reading('species',id)
  art.href=el('preview').href=href
  el('preview').textContent='翻看样本 ↗'
  art.querySelector('em').hidden=false
  print.hidden=false
  art.setAttribute('aria-label','翻看馆藏'+title)
  art.querySelector('canvas')?.remove()
  print.src='/art/hang/'+({filigree:26,petal:27,tidal:28})[key]+'.webp'
  print.alt=title+'银丝花翼'
  try{
   const [{studies},painter]=await Promise.all([import('./letters.mjs'),import('./paint.mjs')])
   if(ticket!==revision)return
   const p=studies[key]
   await painter.preparePiece(p)
   if(ticket!==revision)return
   const canvas=document.createElement('canvas')
   canvas.width=canvas.height=1080
   canvas.setAttribute('aria-hidden','true')
   painter.render(canvas,p)
   art.append(canvas)
  }catch{
   // Keep the same clickable, pre-rendered print on slow networks.
  }
 }
 for(const b of buttons)b.onclick=()=>choose(b)
}
if(typeof document!=='undefined')init()
