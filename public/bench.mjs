import {detailFrame,openingFrame,mountBench} from './bench-scene.mjs'
import {button,layout} from './bench-layout.mjs'
import {species,stickers,stickerInfo,materials,normalize} from './model.mjs'
import {drawParts,loadPart,preparePiece,repairGuide,thumbnail} from './paint.mjs'
import {bindPatchGestures} from './patch-gesture.mjs'
import {checked,clamp,hit,setAmount} from './placement.mjs'
import {PATCH_LIMIT} from './patch.mjs'

const gems={'@ice':'白钻','@blush':'粉钻','@tide':'蓝钻','@dusk':'黑钻','@jade':'翠钻','@violet':'紫钻','@honey':'金钻','@amber':'琥珀钻','@ruby':'红钻'}
const cloth=['rose','leaf','crystal','paper','sky','gold','wood','lace','water'].map(id=>'~'+id)
const name=id=>stickers[id]||gems[id]||materials[id.slice(1)]
const bins={'银丝花翼':[],'花冠':[],'单叶':[],'碎钻':Object.keys(gems),'切片':cloth}
for(const [id,[,group]] of Object.entries(stickerInfo))(bins[group]??=[]).push(id)
const groupFor=id=>stickerInfo[id]?.[1]||(id.startsWith('@')?'碎钻':'切片')
const defaults={flowers:'p_florets_5',leaves:'p_foliage_6',garden:'p_florets_9',pave:'@ice',crystal:'@ice'}
const radiusFor=k=>k==='wire_fore'?223:k==='wire_aft'?210:k==='wire_leaf'?77:k.startsWith('@')?16:k.startsWith('~')?99:44
const modes={put:'点放',paint:'画笔',move:'移动',pan:'平移'}
const bitmap=()=>{const c=document.createElement('canvas');c.width=c.height=960;return c}
const round=x=>Math.round(x*10)/10
const newVariant=()=>Math.floor(Math.random()*1000)
const angle=a=>round(((a%360+540)%360)-180)

let opening=false
export async function openBench(input,material,save){
 if(opening||document.querySelector('dialog.repair-room[open]'))return
 opening=true
 try{await createBench(input,material,save)}finally{opening=false}
}
async function createBench(input,material,save){
 const piece=normalize({...input,damage:input.damage==='none'?'right':input.damage})
 const first=material?(defaults[material]||'~'+material):null
 await preparePiece(piece)
 const guide=repairGuide(piece)
 const {base,mask,points}=guide
 let rows=checked(guide.parts),selected=-1,mode=rows.length&&!first?'move':'put'
 const openwork=rows.some(([k])=>k.startsWith('wire_'))
 let brush=first||(openwork?'p_fleures_1':rows.at(-1)?.[0])||defaults.flowers,radius=radiusFor(brush),degrees=0
 let group=groupFor(brush),dirty=true,showGuide=!openwork
 let w=1,h=1,fit=1,z=1,tx=0,ty=0,raf=0,drag=null,loading=0,requestId=0,rangeStart=null
 const undo=[],redo=[],original=JSON.stringify(rows)
 const shadow=bitmap(),g=shadow.getContext('2d')
 g.drawImage(mask,0,0);g.globalCompositeOperation='source-in'
 g.fillStyle='#e7dabc';g.fillRect(0,0,960,960)
 g.globalCompositeOperation='source-over'
 g.globalAlpha=.31;g.drawImage(mask,0,0)
 await loadPart(brush)
 const dialog=document.createElement('dialog')
 dialog.className='repair-room'
 dialog.setAttribute('aria-label','手工补翅台')
 dialog.innerHTML=layout(modes,bins,species[piece.species][0])
 const $=s=>dialog.querySelector(s),op=id=>$('[data-op="'+id+'"]')
 const canvas=$('.rr-viewport'),renderScene=mountBench(canvas,base,mask,shadow)
 const [size,turn]=dialog.querySelectorAll('input[type=range]')
 const qty=$('.rr-count input')
 const [sz,deg]=dialog.querySelectorAll('.rr-number')
 for(const [key,label] of Object.entries({out:'缩小画布',in:'放大画布',fit:'恢复全蝶视图',less:'减少一枚',more:'增加一枚'})){
   op(key).setAttribute('aria-label',label);op(key).title=label
 }
 function values(){
   if(+sz.value!==round(radius)||!sz.value)sz.value=round(radius)
   if(+deg.value!==round(degrees)||!deg.value)deg.value=round(degrees)
 }
 const drawer=$('.rr-drawer')
 const count=()=>rows.reduce((n,a)=>n+(a[0]===brush),0)
 const world=(x,y)=>[(x-tx)/(fit*z),(y-ty)/(fit*z)]
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let anim=0,closeUp=false,trayMode='shelf'
 function panel(id){
   trayMode=id;dialog.dataset.tab=id
   for(const k of ['shelf','adjust'])op(k).setAttribute('aria-pressed',k===id)
 }
 function stopCamera(){
   cancelAnimationFrame(anim);anim=0
 }
 function position(scale,x,y,animate){
   stopCamera()
   const side=960*fit*scale
   const endX=clamp(x,54-side,w-54),endY=clamp(y,66-side,h-56)
   if(!animate||reduced.matches){z=scale;tx=endX;ty=endY;paint();return}
   const start=performance.now(),a=tx,b=ty,c=z
   function tween(now){
     const t=clamp((now-start)/260,0,1),v=1-(1-t)**3
     z=c+(scale-c)*v;tx=a+(endX-a)*v;ty=b+(endY-b)*v
     if(raf){cancelAnimationFrame(raf);raf=0}
     present()
     anim=t<1?requestAnimationFrame(tween):0
   }
   anim=requestAnimationFrame(tween)
 }
 function zoom(factor,fx=w/2,fy=h/2,toX=fx,toY=fy,animate=false){
   const [u,v]=world(fx,fy),scale=clamp(z*factor,.55,10)
   position(scale,toX-u*fit*scale,toY-v*fit*scale,animate)
 }
 function frame(detail,animate=true){
   closeUp=detail
   const {scale,cx,cy}=detail?detailFrame({w,h,fit},guide,rows[selected]):{scale:1,cx:480,cy:480}
   op('closeup').lastChild.textContent=detail?'全蝶':'局部'
   position(scale,w/2-fit*scale*cx,h/2+7-fit*scale*cy,animate)
 }
 function resize(animate=false){
   const rect=canvas.getBoundingClientRect()
   if(!rect.width||!rect.height||rect.width===w&&rect.height===h)return
   const [cx,cy]=world(w*.5,h*.5+7),preserve=w>1&&(closeUp||Math.abs(z-1)>.02||Math.abs(cx-480)>2||Math.abs(cy-480)>2)
   const first=w===1,endZ=z,old=fit
   w=rect.width;h=rect.height
   fit=Math.max(.05,Math.min((w-28)/960,(h-97)/960))
   if(animate)z*=old/fit
   if(first){
     const start=openingFrame({w,h,fit},guide)
     position(start.scale,w/2-fit*start.scale*start.cx,h/2+7-fit*start.scale*start.cy,false)
   }else if(preserve)position(endZ,w*.5-fit*endZ*cx,h*.5+7-fit*endZ*cy,animate)
   else frame(false,animate)
 }
 function fold(collapse){
   const bar=$('.rr-bar'),tools=$('.rr-controls')
   const top=bar.getBoundingClientRect().top
   dialog.classList.toggle('rr-fold',collapse)
   resize(true)
   if(reduced.matches||!bar.animate)return
   const delta=top-bar.getBoundingClientRect().top
   const easing={duration:260,easing:'cubic-bezier(.22,.75,.23,1)'}
   if(delta)bar.animate([{transform:'translateY('+delta+'px)'},{transform:'translateY(0)'}],easing)
   if(!collapse)tools.animate([{opacity:0,transform:delta?'translateY(18px)':'translateX(18px)'},{opacity:1,transform:'none'}],easing)
 }
 function present(){
   raf=0
   if(!dialog.open)return
   const percent=Math.round(z*100)+'%'
   if(op('fit').textContent!==percent)op('fit').textContent=percent
   if(drag?.handle){size.max=Math.max(radius,+size.max);size.value=radius;turn.value=degrees;values()}
   if(drag?.added&&lastCount!==rows.length)summary()
   renderScene({rows,selected,dirty,s:fit*z,x:tx,y:ty,showGuide,mode,w,h,dpr:window.devicePixelRatio||1})
   dirty=false
 }
 function paint(){
   if(!raf)raf=requestAnimationFrame(present)
 }
 let lastCount=-1
 function summary(){
   lastCount=rows.length
   $('small').textContent=lastCount+' 枚'
   const total=count()
   qty.max=PATCH_LIMIT-rows.length+total
   if(+qty.value!==total||qty.value==='')qty.value=total
   op('less').disabled=!total;op('more').disabled=rows.length>=PATCH_LIMIT
   $('.rr-name').textContent=name(brush)+(rows[selected]?' · 第 '+(selected+1)+' 枚':'')
 }

 const bundles=new Map()
 function tray(){
   for(const el of dialog.querySelectorAll('.rr-groups button'))el.setAttribute('aria-pressed',el.dataset.op==='group:'+group)
   if(bundles.has(group)){
     drawer.replaceChildren(...bundles.get(group))
     drawer.scrollTop=drawer.scrollLeft=0
     for(const el of drawer.children)el.setAttribute('aria-pressed',el.dataset.op==='pick:'+brush)
     return
   }
   const edge=window.devicePixelRatio>1?144:104
   drawer.innerHTML=bins[group].map(id=>button('pick:'+id,'<canvas aria-hidden="true" width="'+edge+'" height="'+edge+'"></canvas><span>'+name(id)+'</span>')).join('')
   drawer.scrollTop=drawer.scrollLeft=0
   bundles.set(group,[...drawer.children])
   for(const el of drawer.children){
     const id=el.dataset.op.slice(5),tile=el.querySelector('canvas')
     el.setAttribute('aria-pressed',id===brush)
     if(id.startsWith('@')||id.startsWith('~'))drawParts(tile.getContext('2d'),[[id,edge/2,edge/2,edge*.428,0,713]])
     else thumbnail(tile,'sticker',id).catch(()=>{el.disabled=true})
   }
 }
 function see(el){
   if(!el)return
   const p=el.parentElement
   const a=el.getBoundingClientRect(),b=p.getBoundingClientRect()
   if(a.left<b.left||a.right>b.right)p.scrollLeft+=a.left-b.left-(b.width-a.width)/2
   if(a.top<b.top||a.bottom>b.bottom)p.scrollTop+=a.top-b.top-(b.height-a.height)/2
 }
 function focusIndex(i,force=true){
   if(force||selected!==i)dirty=true
   selected=i
   if(!rows[i])return
   const [id,,,r,a]=rows[i]
   brush=id;radius=r;degrees=angle(a)
   if(group!==groupFor(brush)){group=groupFor(brush);tray()}
   if(trayMode==='shelf'||matchMedia('(min-width:840px), (min-width:560px) and (orientation:landscape)').matches)requestAnimationFrame(()=>{if(dialog.open){see(op('group:'+group));see(op('pick:'+brush))}})
 }
 const prompt=msg=>{$('.rr-tip').textContent=msg}
 function sync(message=''){
   const active=rows[selected]
   summary()
   for(const id of Object.keys(modes))op('mode:'+id).setAttribute('aria-pressed',id===mode)
   op('guide').setAttribute('aria-pressed',showGuide)
   op('undo').disabled=!undo.length;op('redo').disabled=!redo.length
   op('prev').disabled=op('next').disabled=!rows.length
   op('copy').disabled=!active||rows.length>=PATCH_LIMIT
   op('remove').disabled=!active
   op('up').disabled=!active||selected===rows.length-1
   op('down').disabled=!active||selected<=0
   size.max=brush.startsWith('~')?640:Math.max(radius,180)
   size.value=radius;turn.value=degrees
   values()
   for(const el of drawer.querySelectorAll('button'))el.setAttribute('aria-pressed',el.dataset.op==='pick:'+brush)

   prompt(message||({
     put:name(brush)+' · 轻点放置，按住可拖动',
     paint:name(brush)+' · 沿翅面滑动，连续铺放',
     move:active?name(brush)+' · 拖动金点旋转和缩放':'点选一枚移动，双指缩放',
     pan:'拖动平移，双指缩放'
   })[mode])
   paint()
 }
 const capture=()=>({rows:rows.slice(),selected})
 function record(before){
   if(undo.length>=36)undo.shift()
   undo.push(before);redo.length=0
 }
 function restore(state){
   rows=state.rows;focusIndex(state.selected);sync()
 }
 function commit(next,i){
   const copy=checked(next)
   record(capture());rows=copy;focusIndex(i);sync()
 }
 function gestureStart(x,y){
   stopCamera()
   const [u,v]=world(x,y)
   drag={before:capture(),x,y,added:false,brush,group,radius,degrees,trayMode}
   if(mode==='pan')return
   if(mode==='move'){
     const a=rows[selected]
     if(a){
       const dx=u-a[1],dy=v-a[2],s=fit*z,rad=a[4]*Math.PI/180,rr=Math.max(27/s,a[3]+4/s)
       if(Math.hypot(dx-Math.sin(rad)*rr,dy+Math.cos(rad)*rr)*s<=17){
         drag.handle={d:Math.hypot(dx,dy),rad:Math.atan2(dy,dx),a};return
       }
     }
     const idx=hit(rows,u,v,17/(fit*z))
     if(idx>=0)panel('adjust')
     focusIndex(idx,false)
     if(selected>=0)drag.offset=[rows[selected][1]-u,rows[selected][2]-v]
   }else{
     if(rows.length>=PATCH_LIMIT){drag=null;prompt('最多可放 '+PATCH_LIMIT+' 枚，仍可移动、替换或删除。');return}
     if(loading||u<0||u>960||v<0||v>960){drag=null;prompt(loading?'正在取材料…':'请在蝶翼附近落笔');return}
     place(u,v)
     drag.offset=[0,0]
   }
   sync()
 }
 function place(x,y){
   if(rows.length>=PATCH_LIMIT||x<0||x>960||y<0||y>960)return
   const a=[brush,round(x),round(y),radius,degrees,newVariant()]
   rows.push(a);selected=rows.length-1
   drag.added=true;drag.prev=[x,y]
 }
 function gestureMove(x,y){
   if(!drag)return
   if(mode==='pan'){zoom(1,drag.x,drag.y,x,y);drag.x=x;drag.y=y;return}
   const [u,v]=world(x,y)
   if(drag.handle){
     const {a,d,rad}=drag.handle,dx=u-a[1],dy=v-a[2]
     radius=round(clamp(a[3]*Math.hypot(dx,dy)/d,2,640))
     degrees=round(angle(a[4]+(Math.atan2(dy,dx)-rad)*180/Math.PI))
     rows[selected]=[a[0],a[1],a[2],radius,degrees,a[5]]

   }else if(mode==='paint'&&drag.prev){
     const [a,b]=drag.prev,dist=Math.hypot(u-a,v-b)
     const interval=Math.max(4,radius*1.73)
     for(let d=interval;d<=dist&&rows.length<PATCH_LIMIT;d+=interval)place(a+(u-a)*d/dist,b+(v-b)*d/dist)

   }else if(drag.offset&&rows[selected]){
     const copy=rows[selected].slice()
     copy[1]=round(clamp(u+drag.offset[0],0,960));copy[2]=round(clamp(v+drag.offset[1],0,960))
     rows[selected]=copy
   }
   paint()
 }
 function gestureEnd(cancelled){
   if(!drag)return
   const d=drag;drag=null
   if(cancelled){
     // A second finger changes the gesture into a pinch. Restore both
     // the stack and the exact tool the user was holding before it began.
     rows=d.before.rows;selected=d.before.selected;dirty=true
     brush=d.brush;radius=d.radius;degrees=d.degrees
     if(group!==d.group){group=d.group;tray()}
     if(trayMode!==d.trayMode)panel(d.trayMode)
     sync();return
   }
   if(d.added||(selected>=0&&rows[selected]!==d.before.rows[selected])){
     try{rows=checked(rows);record(d.before)}
     catch(err){restore(d.before);prompt(err.message);return}
   }
   sync()
 }
 for(const el of [size,turn]){
   el.oninput=()=>{
     if(el===size)radius=+el.value
     else degrees=+el.value
     if(rows[selected]){
       rangeStart??=capture()
       const a=rows[selected].slice();a[3]=radius;a[4]=degrees;rows[selected]=a
     }
     values()
     paint()
   }
   el.onchange=()=>{
     if(!rangeStart)return
     const before=rangeStart;rangeStart=null
     try{rows=checked(rows);record(before);sync()}catch(e){restore(before);prompt(e.message)}
   }
 }
 for(const [input,slider] of [[sz,size],[deg,turn]]){
   input.onfocus=()=>input.select()
   input.onkeydown=e=>{if(e.key==='Enter')input.blur()}
   input.onchange=()=>{
     let n=input.valueAsNumber
     if(!Number.isFinite(n)||n<+input.min||n>+input.max){
       values();prompt('请输入 '+input.min+' 到 '+input.max+' 之间的数字');return
     }
     if(input===sz)slider.max=Math.max(+slider.max,n)
     else n=angle(n)
     slider.value=round(n);slider.oninput();slider.onchange()
   }
 }
 function amount(n,distribute=false){
   const next=setAmount(rows,[brush,0,0,radius,degrees],n,points,distribute)
   commit(next,next.findLastIndex(a=>a[0]===brush))
 }
 qty.onchange=()=>{
   const n=qty.valueAsNumber
   try{if(n!==count())amount(n)}catch(e){sync(e.message)}
 }
 qty.onkeydown=e=>{if(e.key==='Enter')qty.blur()}
 dialog.onclick=async e=>{
   const el=e.target.closest('[data-op]')
   if(!el||el.disabled||drag)return
   const [cmd,id]=el.dataset.op.split(':')
   const a=rows[selected]
   try{
     switch(cmd){
       case 'dismiss':dialog.close();return
       case 'save':{
         if(JSON.stringify(rows)===original){dialog.close();return}
         const next=normalize({...piece,patch:rows,repair:rows.length?'manual':'none'})
         if(new Blob([JSON.stringify(next)]).size>131072)throw Error('配方超过 128 KB，请减少拼片或笔迹。')
         save(next);dialog.close();return
       }
       case 'fit':frame(false);return
       case 'closeup':frame(!closeUp);return
       case 'shelf':case 'adjust':panel(cmd)
         if(cmd==='shelf'&&group===groupFor(brush))requestAnimationFrame(()=>{see(op('group:'+group));see(op('pick:'+brush))})
         return
       case 'collapse':case 'expand':fold(cmd==='collapse');return
       case 'in':case 'out':{
         const x=a?tx+a[1]*fit*z:w/2,y=a?ty+a[2]*fit*z:h/2
         zoom(cmd==='in'?1.5:1/1.5,x,y,x,y,true)
       }return
       case 'guide':showGuide=!showGuide;break
       case 'mode':mode=id
         if(['put','paint'].includes(id)){focusIndex(-1,false);panel('shelf')}
         else if(id==='move'&&selected>=0)panel('adjust')
         break
       case 'undo':if(undo.length){redo.push(capture());restore(undo.pop())}return
       case 'redo':if(redo.length){undo.push(capture());restore(redo.pop())}return
       case 'group':group=id;tray();see(el);return
       case 'pick':{
         const request=loading=++requestId
         try{await loadPart(id)}catch(error){if(request!==loading)return;throw error}
         if(loading!==request||!dialog.open)return
         loading=0
         if(group!==groupFor(id))return
         if(id!==brush){radius=radiusFor(id);degrees=0}
         brush=id;focusIndex(-1);if(mode!=='paint')mode='put'
         break
       }
       case 'prev':case 'next':if(rows.length){
         mode='move';panel('adjust')
         const i=selected<0?(cmd==='prev'?rows.length-1:0):(selected+(cmd==='next'?1:-1)+rows.length)%rows.length
         focusIndex(i)
         const x=rows[i][1]*fit*z+tx,y=rows[i][2]*fit*z+ty
         if(x<26||x>w-26||y<54||y>h-40)zoom(1,x,y,w/2,h/2,true)
       }break
       case 'copy':if(a){
         const copy=a.slice()
         copy[1]=clamp(a[1]+Math.min(a[3],35),0,960)
         copy[2]=clamp(a[2]+Math.min(a[3],35),0,960)
         mode='move';commit([...rows,copy],rows.length)
       }return
       case 'remove':if(a)commit(rows.filter((_,i)=>i!==selected),-1);return
       case 'up':case 'down':if(a){
         const i=selected+(cmd==='up'?1:-1),next=rows.slice()
         ;[next[i],next[selected]]=[next[selected],next[i]]
         commit(next,i)
       }return
       case 'less':case 'more':amount(count()+(cmd==='less'?-1:1));return
       case 'lay':if(!count()){prompt('输入同款数量，或用 ＋ 添加第一枚');return}
         amount(count(),true);return
     }
     sync()
   }catch(error){loading=0;sync(error.message)}
 }
 document.body.append(dialog);dialog.showModal()
 const cleanup=bindPatchGestures(canvas,{start:gestureStart,move:gestureMove,finish:gestureEnd,zoom})
 const observer=new ResizeObserver(()=>resize());observer.observe(canvas)
 dialog.onclose=()=>{cleanup();stopCamera();observer.disconnect();cancelAnimationFrame(raf);renderScene.dispose();dialog.remove()}
 panel('shelf');tray();see(op('group:'+group));see(op('pick:'+brush));resize();sync()
}
