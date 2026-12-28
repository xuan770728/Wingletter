import {matchesReading,reading,designTips,readings} from '../public/meanings.mjs'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import * as model from '../public/model.mjs'
import {studies,examples} from '../public/letters.mjs'
import {openViewer,viewerHash,giftCode,readDelivery} from '../public/giving.mjs'
import * as works from '../public/my-works.mjs'
import {freshPiece,savedDraft} from '../public/starting.mjs'

const read=name=>readFileSync(new URL('../public/'+name,import.meta.url),'utf8')

// Use the studio's routing, selection tray, handlers, dialog and storage.
// Stop at the rendering boundary. No network, image loads or live gallery.
function desk(saved){
 const state=new Map(saved?[['wl.draft',JSON.stringify(saved)]]:[])
 const content={querySelectorAll:()=>[]},tiles={querySelectorAll:()=>[]},dialog={showModal(){this.open=true},close(){this.open=false}}
 const nodes={'#content':content,'#drawer':tiles,'#wing':{dataset:{}},'#dialog':dialog,'.filters':{querySelector:()=>null},'#lookup':{}}
 const cards=[],uploads=[],copies=[]
 nodes['#grid']={append:b=>cards.push(b),set innerHTML(v){this.html=v;cards.length=0}}
 nodes['#toast']={classList:{add(){},remove(){}}}
 nodes['#author']={value:'Sender'}
 nodes['#both']={checked:false}
 nodes['[data-action="post"]']={}
 const document={
  createElement:()=>({dataset:{}}),
  addEventListener(){},querySelectorAll:()=>[],
  querySelector(sel){
   if(sel==='.editor.choosing'){
    const match=content.innerHTML.match(/class="editor choosing" data-bench="(.*?)"/)
    return match?{dataset:{bench:match[1]}}:null
   }
   return nodes[sel]||null
  }
 }
 const localStorage={getItem:k=>state.get(k),setItem:(k,v)=>state.set(k,v)}
 const location={hash:'',pathname:'/',search:'',origin:'https://example.org'}
 const history={replaceState(a,b,url){location.hash=new URL(url,location.origin).hash}}
 const fetch=async(path,options)=>{
  const body=JSON.parse(options.body)
  uploads.push({path,body})
  return {ok:true,json:async()=>({entry:{...body,id:'external-id'},token:'gallery-key'})}
 }
 const source=read('studio.mjs').replace(/^import .*$/gm,'').replace(/\nstart\(\)\s*$/,'')
 const ui=runInNewContext(source+`
 bindPlate=draw=options=()=>{}
 ;({handle,route,piece:()=>piece,section:()=>section})
 `,{document,window:{scrollTo(){},addEventListener(){}},location,history,localStorage,
     cancelAnimationFrame(){},openBench(){},...model,matchesReading,reading,studies,examples,openViewer,viewerHash,giftCode,readDelivery,...works,
     crypto,fetch,navigator:{clipboard:{writeText:v=>copies.push(v)}},setTimeout(){},clearTimeout(){},IntersectionObserver:class {observe(){} disconnect(){}},freshPiece,savedDraft})
 return {...ui,content,tiles,dialog,location,state,cards,uploads,copies,nodes}
}

test('every species starts intact without borrowed decorations, handwriting or a note',()=>{
 for(const k of Object.keys(model.species)){
  const p=freshPiece(k)
  assert.equal(p.species,k)
  assert.equal(p.damage,'none')
  assert.equal(p.repair,'none')
  assert.ok(!p.patch?.length)
  assert.deepEqual(p.items,[])
  assert.deepEqual(p.strokes,[])
  assert.equal(p.note,'')
  assert.equal(p.signature,'')
 }
 assert.throws(()=>freshPiece(''))
 assert.equal(savedDraft({piece:{species:'missing'}}),null)
})

test('opening the desk selects nothing and persists nothing until a choice',async()=>{
 const ui=desk()
 await ui.route()
 assert.match(ui.content.innerHTML,/class="vacant"/)
 assert.doesNotMatch(ui.content.innerHTML,/obverse|继续草稿/)
 assert.match(ui.tiles.innerHTML,/set:species:m_frost/)
 assert.doesNotMatch(ui.tiles.innerHTML,/aria-pressed="true"/)
 assert.equal(ui.piece(),null)
 assert.equal(ui.state.size,0)
 await ui.handle('set:species:m_frost')
 assert.match(ui.content.innerHTML,/class="obverse"/)
 assert.deepEqual(structuredClone(ui.piece()),freshPiece('m_frost'))
 assert.equal(JSON.parse(ui.state.get('wl.draft')).piece.species,'m_frost')
})

test('a private draft stays hidden and survives selection, cancel and resume until explicit replacement',async()=>{
 const old={piece:{...studies.filigree,note:'private draft'},editId:'local-1',v2:true}
 const ui=desk(old)
 await ui.route()
 assert.equal(ui.piece(),null)
 assert.match(ui.content.innerHTML,/继续草稿/)
 assert.doesNotMatch(ui.content.innerHTML,/private draft|obverse/)
 await ui.handle('set:species:m_blush')
 assert.match(ui.dialog.innerHTML,/begin:m_blush/)
 await ui.handle('close')
 assert.equal(ui.piece(),null)
 assert.equal(ui.state.get('wl.draft'),JSON.stringify(old))
 await ui.handle('resume')
 assert.deepEqual(structuredClone(ui.piece()),model.normalize(old.piece))
 await ui.handle('new')
 assert.equal(ui.piece(),null)
 await ui.handle('set:species:m_blush')
 assert.equal(ui.state.get('wl.draft'),JSON.stringify(old))
 await ui.handle('begin:m_blush')
 assert.deepEqual(structuredClone(ui.piece()),freshPiece('m_blush'))
 assert.equal(JSON.parse(ui.state.get('wl.draft')).editId,null)
})

test('workbench waits for a choice, while direct gifts and samples still open without replacing the draft',async()=>{
 const ui=desk()
 ui.location.hash='#workbench'
 await ui.route()
 assert.equal(ui.piece(),null)
 await ui.handle('random')
 assert.ok(ui.piece().species in model.species)
 assert.equal(ui.section(),1)
 const before=ui.state.get('wl.draft')
 ui.location.hash='#gift/sea-snow-opal/蓝/落款/一封回信'
 await ui.route()
 assert.equal(ui.piece().note,'一封回信')
 assert.match(ui.content.innerHTML,/小机的回信/)
 ui.location.hash='#filigree'
 await ui.route()
 assert.equal(ui.piece().title,studies.filigree.title)
 assert.equal(ui.state.get('wl.draft'),before)
})

test('invitation starts with no thumbnail request or preview target, then reveals just the selected sample',async()=>{
 const html=read('gift.html')
 assert.match(html,/<img id="print"[^>]* hidden/)
 assert.doesNotMatch(html,/<img id="print"[^>]* src=|id="(?:art|preview)"[^>]*href=|aria-pressed="true"/)
 const buttons=['filigree','petal','tidal'].map(art=>({dataset:{art},setAttribute(k,v){this[k]=v}}))
 const nodes={'sample-voice':{},art:{setAttribute(){},querySelector:k=>k==='em'?{}:null},invite:{querySelector:()=>({})},'use-link':{},status:{},manual:{},print:{hidden:true},preview:{}}
 const document={getElementById:k=>nodes[k],querySelectorAll:()=>buttons}
 const sent=[]
 runInNewContext(read('invitation.mjs').replace(/^import .*$/gm,'').replace(/^export /gm,''),{document,designTips,readings,reading,navigator:{clipboard:{writeText:s=>sent.push(s)}},location:{origin:'https://example.org'}})
 await nodes.invite.onclick()
 assert.match(sent[0],/蝶笺\//)
 assert.doesNotMatch(sent[0],/https?:|#gift|xuan770728/)
 nodes['use-link'].checked=true;nodes['use-link'].onchange()
 assert.match(nodes.status.textContent,/账号名/)
 await nodes.invite.onclick()
 assert.ok(sent[1].includes('https://example.org/#gift/'))
 nodes['use-link'].checked=false;nodes['use-link'].onchange()
 await nodes.invite.onclick()
 assert.equal(sent[0],sent[2])
 assert.equal(nodes.print.src,undefined)
 assert.equal(nodes.art.href,undefined)
 await buttons[2].onclick()
 assert.match(nodes['sample-voice'].textContent,/极光蓝闪蝶.*勇气/)
 assert.equal(nodes.print.hidden,false)
 assert.equal(nodes.print.src,'/art/hang/28.webp')
 assert.equal(nodes.preview.href,'/#tidal')
 assert.deepEqual(buttons.map(b=>b['aria-pressed']),['false','false','true'])
})

test('finishing a butterfly and opening a gift go to the same private viewer and folder',async()=>{
 const ui=desk()
 await ui.route()
 await ui.handle('set:species:m_frost')
 await ui.handle('seal')
 assert.match(ui.dialog.innerHTML,/保存并观赏/)
 ui.nodes['#finalTitle']={value:'手作'}
 await ui.handle('keep')
 assert.match(ui.content.innerHTML,/观赏台/)
 assert.match(ui.content.innerHTML,/添加进展厅/)
 assert.equal(ui.state.get('wl.draft'),'null')
 const workURL=ui.location.hash
 assert.match(workURL,/^#mine\//)
 ui.location.hash=await viewerHash(studies.filigree)
 await ui.route()
 await ui.route()
 assert.match(ui.content.innerHTML,/我的作品/)
 for(const action of ['flip','straighten','worklink','send','edit','vault'])assert.ok(ui.content.innerHTML.includes('data-action="'+action+'"'))
 assert.equal(ui.uploads.length,0)
 const rows=JSON.parse(ui.state.get('wl.vault'))
 assert.deepEqual(rows.map(e=>e.origin),['gift','made'])
 await ui.handle('worklink')
 const [code]=ui.dialog.innerHTML.match(/蝶笺\/z1\/[\w-]+/)
 assert.ok(ui.dialog.innerHTML.indexOf(code)<ui.dialog.innerHTML.indexOf('<details'))
 ui.nodes['#work-code']={value:code}
 await ui.handle('copycode')
 assert.deepEqual(ui.copies,[code])
 assert.deepEqual(await readDelivery(code,openViewer),studies.filigree)
 const [hash]=ui.dialog.innerHTML.match(/#gift\/z1\/[\w-]+/)
 assert.deepEqual(await openViewer(hash),studies.filigree)
 await ui.handle('vault')
 assert.equal(ui.location.hash,'#mine')
 assert.equal(ui.cards.length,2)
 await ui.handle('shelf:gift')
 assert.equal(ui.cards.length,1)
 await ui.handle('show:0')
 assert.deepEqual(structuredClone(ui.piece()),studies.filigree)
 await ui.handle('edit')
 ui.nodes['#finalTitle'].value='新作'
 await ui.handle('keep')
 assert.deepEqual(JSON.parse(ui.state.get('wl.vault')).map(e=>e.piece.title),['新作',studies.filigree.title,'手作'])
 ui.location.hash=workURL;await ui.route()
 assert.equal(ui.piece().title,'手作')
 await ui.handle('vault');await ui.handle('shelf:made')
 assert.equal(ui.cards.length,2)
 await ui.handle('show:0');await ui.handle('delete');await ui.handle('destroy')
 assert.equal(ui.cards.length,2)
 assert.ok(!ui.uploads.length)
})

test('old JSON and pasted links also open the viewer. Publishing needs a separate confirmation and redacts the back',async()=>{
 const ui=desk()
 ui.location.hash='#open';await ui.route()
 const p={...studies.petal,note:'Do not post',signature:'private'}
 ui.nodes['#reply']={value:JSON.stringify(p)}
 await ui.handle('read')
 assert.equal(ui.piece().note,p.note)
 assert.match(ui.content.innerHTML,/添加进展厅/)
 assert.doesNotMatch(ui.content.innerHTML,/Do not post/)
 ui.nodes['#reply'].value='https://example.org/'+await viewerHash(p)
 await ui.handle('read')
 assert.equal(JSON.parse(ui.state.get('wl.vault')).length,1)
 await ui.handle('send')
 assert.equal(ui.uploads.length,0)
 assert.match(ui.dialog.innerHTML,/确认送展/)
 assert.match(ui.dialog.innerHTML,/id="both" type="checkbox">/)
 await ui.handle('post')
 assert.equal(ui.uploads.length,1)
 const {path,body}=ui.uploads[0]
 assert.equal(path,'/api/gallery')
 assert.equal(body.showBack,false)
 for(const field of ['note','signature','strokes'])assert.ok(!(field in body.piece))
 assert.equal(JSON.parse(ui.state.get('wl.vault'))[0].piece.note,p.note)
 assert.equal(ui.location.hash,'#exhibit/external-id')
})

test('bad links, gallery samples and the bare studio never enter My Works automatically',async()=>{
 const ui=desk()
 for(const hash of ['','#filigree','#gift/z1/bad','#gift/nope']){
  ui.location.hash=hash;await ui.route()
  assert.equal(ui.state.has('wl.vault'),false)
 }
 ui.location.hash='#mine';await ui.route()
 assert.equal(ui.cards.length,0)
 assert.match(ui.nodes['#grid'].html,/还没有作品/)
})

test('reading, searching and filtering meanings keep the case empty and leave drafts alone',async()=>{
 const ui=desk()
 await ui.route()
 await ui.handle('poetry')
 assert.match(ui.tiles.innerHTML,/我把最柔软的自己交给了你/)
 await ui.handle('feeling:重逢')
 assert.match(ui.tiles.innerHTML,/voice-list/)
 assert.equal(ui.nodes['#lookup'].value,'重逢')
 ui.nodes['#lookup'].value='重逢 霜紫'
 ui.nodes['#lookup'].oninput({target:ui.nodes['#lookup']})
 assert.match(ui.tiles.innerHTML,/set:species:m_6_1/)
 assert.doesNotMatch(ui.tiles.innerHTML,/set:species:m_frost/)
 assert.equal(ui.piece(),null)
 assert.equal(ui.state.size,0)
 await ui.handle('random')
 assert.equal(ui.piece().species,'m_6_1')
 assert.equal(ui.piece().note,'')
})

test('the illustrated meanings link opens the whole catalogue without making a gift',async()=>{
 const ui=desk()
 ui.location.hash='#meanings'
 await ui.route()
 assert.match(ui.tiles.innerHTML,/300 款蝶形/)
 assert.match(ui.tiles.innerHTML,/我把最柔软的自己交给了你/)
 assert.equal(ui.piece(),null)
 assert.equal(ui.state.size,0)
 assert.deepEqual(ui.uploads,[])
})

test('a recovered search page and the same code open one private work without contacting the gallery',async()=>{
 const ui=desk()
 const data='ice-snow-opal/试作/旅人/测试信'
 const page=new URL('https://www.google.com/search')
 page.searchParams.set('q','https://example.org/#gift/'+data)
 for(const value of [page.href,'```\n蝶笺/'+data+'\n```']){
  ui.location.hash='#open'
  await ui.route()
  assert.match(ui.dialog.innerHTML,/Google/)
  ui.nodes['#reply']={value}
  await ui.handle('read')
  assert.equal(ui.piece().note,'测试信')
  assert.match(ui.location.hash,/^#mine\//)
  assert.doesNotMatch(ui.content.innerHTML,/测试信|google\.com/)
 }
 assert.deepEqual(ui.uploads,[])
 assert.equal(JSON.parse(ui.state.get('wl.vault')).length,1)
 assert.doesNotMatch(ui.state.get('wl.vault'),/google\.com/)
})
