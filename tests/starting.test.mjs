import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import * as model from '../public/model.mjs'
import {studies,examples} from '../public/letters.mjs'
import {openGift} from '../public/giving.mjs'
import {freshPiece,savedDraft} from '../public/starting.mjs'

const read=name=>readFileSync(new URL('../public/'+name,import.meta.url),'utf8')

// Use the studio's routing, selection tray, handlers, dialog and storage.
// Stop at the rendering boundary. No network, image loads or live gallery.
function desk(saved){
 const state=new Map(saved?[['wl.draft',JSON.stringify(saved)]]:[])
 const content={querySelectorAll:()=>[]},tiles={querySelectorAll:()=>[]},dialog={showModal(){this.open=true},close(){this.open=false}}
 const nodes={'#content':content,'#drawer':tiles,'#wing':{dataset:{}},'#dialog':dialog,'.filters':{querySelector:()=>null},'#lookup':{}}
 const document={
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
 const location={hash:'',pathname:'/',search:''}
 const history={replaceState(){location.hash=''}}
 const source=read('studio.mjs').replace(/^import .*$/gm,'').replace(/\nstart\(\)\s*$/,'')
 const ui=runInNewContext(source+`
 bindPlate=draw=options=()=>{}
 ;({handle,route,piece:()=>piece,section:()=>section})
 `,{document,window:{scrollTo(){},addEventListener(){}},location,history,localStorage,
     cancelAnimationFrame(){},openBench(){},...model,studies,examples,openGift,freshPiece,savedDraft})
 return {...ui,content,tiles,dialog,location,state}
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
 const nodes={art:{setAttribute(){},querySelector:k=>k==='em'?{}:null},invite:{},print:{hidden:true},preview:{}}
 const document={getElementById:k=>nodes[k],querySelectorAll:()=>buttons}
 runInNewContext(read('invitation.mjs').replace(/^export /gm,''),{document,location:{origin:'https://example.org'}})
 assert.equal(nodes.print.src,undefined)
 assert.equal(nodes.art.href,undefined)
 await buttons[2].onclick()
 assert.equal(nodes.print.hidden,false)
 assert.equal(nodes.print.src,'/art/hang/28.webp')
 assert.equal(nodes.preview.href,'/#tidal')
 assert.deepEqual(buttons.map(b=>b['aria-pressed']),['false','false','true'])
})
