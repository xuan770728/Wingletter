const paths={
 dismiss:'M6 6l12 12M6 18 18 6',
 undo:'M8 4 3 9l5 5M3 9h11a6 6 0 0 1 0 12h-4',
 redo:'M16 4l5 5-5 5m5-5H10a6 6 0 0 0 0 12h4',
 'mode:move':'M4 3l16 8-7 2 5 6-3 2-5-6-4 6Z',
 'mode:put':'M15 3l6 6-3 1-5 6-2-1-7 6 5-8-1-2 6-5Z M9 12l3 3',
 'mode:paint':'M9 14C11 10 17 4 21 3c-1 5-6 10-10 13ZM9 14c-5-1-3 5-7 6 5 2 11 0 9-4',
 'mode:pan':'M7 11V6a1.5 1.5 0 0 1 3 0v5-7a1.5 1.5 0 0 1 3 0v7-6a1.5 1.5 0 0 1 3 0v6-4a1.5 1.5 0 0 1 3 0v7Q19 22 13 22h-2q-3 0-5-4L2 12q0-3 3-1l2 2Z',
 guide:'M1.5 12Q12-3 22.5 12 12 27 1.5 12ZM16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
 focus:'M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5',
 closeup:'M17 10A7 7 0 1 1 3 10a7 7 0 0 1 14 0zm-2 5 6 6M7 10h6M10 7v6',
 prev:'M6 6v12m13-12L10 12l9 6Z',
 next:'M18 6v12M5 6l9 6-9 6Z',
 remove:'M4 6h16m-12 0 1-3h6l1 3M6 6l1 15h10l1-15m-8 4v7m4-7v7',
 copy:'M9 9h12v12H9zM15 6V3H3v12h3',
 up:'M3 9l9-6 9 6-9 5zM3 13l9 5 9-5M3 17l9 5 9-5',
 down:'M3 7l9-5 9 5M3 11l9-5 9 5m0 4-9 6-9-6 9-5z',
 lay:'M11 19C8 12 11 6 21 3c-1 12-4 17-10 16Zm-2 2 8-12M7 15C4 14 3 12 3 7q5 1 6 4',
 collapse:'M3 9V4h5M16 4h5v5M21 15v5h-5M8 20H3v-5',
 expand:'M8 4v5H3M16 4v5h5M3 15h5v5M21 15h-5v5',
}
export const button=(id,label,cls='',iconOnly=false)=>{
 const glyph=paths[id]||''
 const symbol=glyph?'<svg viewBox="0 0 24 24" width="20" height="20" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" stroke="currentColor" fill="none" aria-hidden="true"><path d="'+glyph+'"/></svg>':''
 return '<button type="button" class="'+cls+'" data-op="'+id+'"'+(iconOnly?' aria-label="'+label+'" title="'+label+'"':'')+'>'+symbol+(iconOnly?'':label)+'</button>'
}
export function layout(modes,bins,species){
 const icon=(id,title)=>button(id,title,'rr-icon',true)
 return '<header class="rr-header">'+icon('dismiss','取消')+
 '<h2 tabindex="-1" autofocus>手工补翅 <small aria-live="polite"></small></h2><i>Wingletter</i>'+
 icon('undo','撤销')+icon('redo','重做')+button('save','完成','rr-done')+'</header>'+
 '<div class="rr-stage"><div class="rr-viewport" role="img" aria-label="手工补翅区，可点放、拖动或双指缩放" tabindex="0"></div>'+
 '<div class="rr-corner">'+button('guide','底稿')+button('closeup','局部')+'</div>'+
 '<div class="rr-zoom">'+button('out','−')+button('fit','100%')+button('in','＋')+'</div>'+
 '<div class="rr-tip" role="status"></div></div>'+
 '<div class="rr-bar">'+Object.entries(modes).map(([id,l])=>button('mode:'+id,l)).join('')+
 '<span></span>'+icon('collapse','收起工具')+icon('expand','展开工具')+'</div>'+
 '<section class="rr-controls"><div class="rr-caption"><i>Atelier</i><h3>'+species+'</h3></div>'+
 '<div class="rr-tabs">'+button('shelf','材料匣')+button('adjust','微调')+
 '<div class="rr-count"><span>同款</span>'+button('less','−')+'<input type="number" min="0" step="1" inputmode="numeric" aria-label="当前材料数量">'+button('more','＋')+'</div></div>'+
 '<div class="rr-shelf"><div class="rr-groups">'+Object.keys(bins).map(k=>button('group:'+k,k)).join('')+'</div><div class="rr-drawer"></div></div>'+
 '<div class="rr-tuning"><div class="rr-sliders">'+
 '<div>大小<input type="range" min="2" max="180" step="0.1" aria-label="拼片大小"><input class="rr-number" type="number" inputmode="decimal" min="2" max="640" step="0.1" aria-label="输入大小"></div>'+
 '<div>角度<input type="range" min="-180" max="180" step="0.1" aria-label="拼片角度"><input class="rr-number" type="number" min="-360" max="360" step="0.1" aria-label="输入角度"></div></div>'+
 '<div class="rr-edit">'+icon('prev','上一枚')+button('copy','复制')+button('up','上移')+button('down','下移')+button('remove','删除')+icon('next','下一枚')+'</div></div>'+
 '<div class="rr-foot"><span class="rr-name"></span>'+button('lay','沿翅排布','rr-lay')+'</div></section>'
}
