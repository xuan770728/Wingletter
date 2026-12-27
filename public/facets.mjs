// This function is also embedded, as source, in portable gifts. Coordinates
// are relative to the 1200-unit mounting board. The carrier handles depth of
// the board; the crown of each gem has its own smaller parallax here.
export function facetLamp(canvas,stones){
  if(!canvas||!stones?.length)return ()=>{}
  const c=canvas.getContext('2d'),scale=canvas.width/1200
  if(!c)return ()=>{}
  const faces=[],domes=[],sparks=[],palette=[],batches=[]
  // Measured culet, radius and table corners, in a 900 px contact print
  // of solitaires.webp. Kept inside the portable function so the offline
  // gift can turn without loading the full texture library.
  const tables=[
    [232,208,176,230,205,[333,198,303,268,234,298,166,268,134,201,165,133,231,102,298,132]],
    [670,208,178,670,211,[776,188,739,267,674,287,614,267,567,205,590,133,638,102,693,96,745,120]],
    [230,670,179,230,678,[346,633,327,713,283,771,186,772,132,714,124,635,146,589,223,553,302,574]],
    [674,672,180,674,681,[765,632,765,710,717,759,638,758,585,708,586,632,633,585,716,585]]
  ]
  // A user can stack hundreds of large overlapping stones on the same
  // patch. Reduce the tessellation of the small ones before building it.
  let cost=0
  for(const g of stones){
    const r=scale*Math.max(g.r,g.ry||0)
    cost+=g.dome?0:r<4.8?1:r<9?2:r<15?24:48
  }
  const economy=cost>14000
  for(const rgb of ['21,22,31','241,247,255','255,240,191','184,225,255']){
    for(let i=1;i<=8;i++){
      palette.push('rgba('+rgb+','+(i*.108)+')')
      batches.push([])
    }
  }
  let x0=canvas.width,y0=canvas.height,x1=0,y1=0
  const border=106*scale,end=canvas.width-border
  const tau=2*Math.PI
  for(const stone of stones){
    const x=stone.x*scale,y=stone.y*scale,rx=stone.r*scale,ry=(stone.ry||stone.r)*scale
    const radius=Math.max(rx,ry)
    if(!Number.isFinite(x+y+radius)||radius<.77||rx<=0||ry<=0)continue
    const a=stone.rotation||0,cs=Math.cos(a),sn=Math.sin(a)
    const seed=(stone.fire??.46)*tau+((stone.x+stone.y)*.053)%tau
    const tiltX=.22*Math.sin(seed),tiltY=.17*Math.cos(1.57*seed)
    const gain=stone.tone==='dusk' ? .55 : stone.tone==='ice'||!stone.tone?1:.78
    const shape=stone.shape?.length>=3?stone.shape:null
    if(stone.dome){
      domes.push({x,y,rx,ry,cs,sn,tiltX,tiltY})
      x0=Math.min(x0,x-radius);x1=Math.max(x1,x+radius)
      y0=Math.min(y0,y-radius);y1=Math.max(y1,y+radius)
      continue
    }
    const n=shape?shape.length:radius<4.8?3:radius<9||economy&&radius<70?5:radius<15?8:16
    const solitaire=!shape&&(!stone.ry||stone.tone==='ice')
    const depth=Math.min(rx,ry)*(solitaire?.086:.19)
    const center=[x,y,depth]
    // Each setting has its own tiny brilliant return. Camera motion can
    // bring it through one narrow strip of the studio window. Use the
    // translated facet point, never a wandering screen-space sparkle.
    if(solitaire&&radius>2.4&&(!economy||radius>60)){
      const k=Math.round(8*(stone.fire??.3)),phi=a+k*tau/8
      const nx=Math.cos(phi),ny=Math.sin(phi)
      sparks.push({x:x+nx*rx*.57,y:y+ny*ry*.57,depth:depth*.86,
        r:Math.min(radius*.405,2.4+radius*.235),u:nx,v:ny,
        phase:.52*Math.sin(seed+.81*k),gain})
    }
    const ring=[],inner=[]
    const outerSize=shape ? .944 : .92
    for(let i=0;i<n;i++){
      const px=(shape?shape[i][0]:Math.cos(tau*i/n))*rx
      const py=(shape?shape[i][1]:Math.sin(tau*i/n))*ry
      const dx=px*cs-py*sn,dy=px*sn+py*cs
      ring.push([x+dx*outerSize,y+dy*outerSize,0])
      const q=i%2 ? .64 : .48
      inner.push([x+dx*q,y+dy*q,depth*(i%2 ? .73 : 1)])
      x0=Math.min(x0,x+dx);x1=Math.max(x1,x+dx)
      y0=Math.min(y0,y+dy);y1=Math.max(y1,y+dy)
    }
    function face(p,q,r,k,phase,steepness,amount=1,angle){
      // The silvered pavilion returns light from the opposite bank. The
      // polished crown shows a longer white source and a shorter warm edge.
      const azimuth=angle??(tau*(k+phase)/n+a)
      const u=Math.cos(azimuth),v=Math.sin(azimuth)
      const incidence=steepness*(.79+.18*Math.sin(seed+3*k))
      const nx=u*incidence+tiltX,ny=v*incidence+tiltY
      faces.push({p,q,r,nx,ny,gain,veil:amount*(.83+.16*Math.cos(seed+k)),
        cold:Math.sin(seed+azimuth)>.1,crown:steepness>0})
    }
    if(solitaire&&n===16){
      // Same saved hundredths as brilliantCut in brilliant.mjs.
      const source=stone.ry?3:Math.round(100*Math.min(1,Math.max(0,stone.fire??.5)))%4
      const [cx,cy,unit,cu,cv,vertices]=tables[source]
      const at=(u,v,z)=>[x+rx*(u*cs-v*sn),y+ry*(u*sn+v*cs),depth*z]
      const tip=at((cu-cx)/unit,(cv-cy)/unit,1)
      for(let i=0;i<vertices.length;i+=2){
        const j=(i+2)%vertices.length
        const u=(vertices[i]-cx)/unit,v=(vertices[i+1]-cy)/unit
        const w=(vertices[j]-cx)/unit,h=(vertices[j+1]-cy)/unit
        const phi=Math.atan2(v,u),beta=Math.atan2(v+h,u+w)
        const corner=at(u,v,.84),next=at(w,h,.84)
        const rim=at(.89*Math.cos(beta),.89*Math.sin(beta),0)
        const edge=at(.8*Math.cos(phi),.8*Math.sin(phi),.38)
        const split=at(.58*u+.42*w,.58*v+.42*h,.84)
        // Alternating crown and pavilion strips avoid a single flat
        // triangular highlight hiding all the detail in a large stone.
        face(tip,corner,split,i,0,-.48,.36,phi+a)
        face(tip,split,next,i+1,0,-.56,.26,beta+a)
        face(corner,split,rim,i,0,.78,.56,beta+a)
        face(split,next,rim,i+1,0,.69,.35,beta+a+.17)
        face(corner,rim,edge,i,0,.94,.43,phi+a)
      }
      continue
    }
    for(let i=0;i<n;i++){
      const j=(i+1)%n
      if(n<=5||economy&&shape&&radius<70){
        // A small diamond occupies only a few device pixels. Latch one
        // moving highlight to a cut, not a full-disc flash.
        if(i===0||i===1&&n===5||i===Math.floor(n/2)&&n>5)face(ring[i],ring[j],center,i,.5,.66)
      }else{
        face(ring[i],ring[j],inner[i],i,.45,.89)
        face(inner[i],ring[j],inner[j],i,.69,.62)
        face(inner[i],inner[j],center,i,.5,-.43)
      }
    }
  }
  x0=Math.max(border,Math.floor(x0-1));y0=Math.max(border,Math.floor(y0-1))
  x1=Math.min(end,Math.ceil(x1+1));y1=Math.min(end,Math.ceil(y1+1))
  if(x1<=x0||y1<=y0)return ()=>{}
  // Cabochons return a softened reflection of the window instead of
  // the discrete internal returns of faceted minerals.
  let gloss,pin
  if(domes.length||sparks.length){
    const lobe=n=>{
      const tile=canvas.ownerDocument?.createElement?.('canvas')||(
        typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(n,n):new canvas.constructor(n,n))
      tile.width=tile.height=n
      const pad=tile.getContext('2d')
      const r=n*.5,soft=pad.createRadialGradient(r,r,0,r,r,r)
      soft.addColorStop(0,'#fffef8')
      soft.addColorStop(.29,'#fffdf5ed')
      soft.addColorStop(.4,'#fffdf476')
      soft.addColorStop(1,'#fffeef00')
      pad.fillStyle=soft
      pad.fillRect(0,0,n,n)
      return tile
    }
    gloss=lobe(96)
    if(sparks.length)pin=lobe(16)
  }
  let lastX=Infinity,lastY=Infinity
  return function relight(light=0,rise=0){
    // Quantise at sub-facet precision so stationary hands cost no work.
    const x=Math.round(light*400)/400,y=-Math.round(rise*400)/400
    if(x===lastX&&y===lastY)return
    lastX=x;lastY=y
    c.clearRect(x0,y0,x1-x0,y1-y0)
    const gain=Math.min(1,Math.hypot(x,y)*4.2)
    if(!gain)return
    for(const f of faces){
      const u=f.nx+(f.crown ? .83 : -1.18)*x,v=f.ny+(f.crown ? .83 : -1.18)*y
      const major=1-Math.abs(.9*u+.39*v+.48)*6.9-Math.abs(v)*.27
      const strip=1-Math.abs(.32*u-.89*v-.39)*13.2-Math.abs(u)*.30
      const shadow=1-Math.abs(u-.37*v+.13)*3.15
      const power=Math.max(major,strip)
      if(power<.16&&shadow<.48)continue
      let bin=0,opacity
      if(power>=.16){
        bin=power>.76?(f.cold?24:16):8
        opacity=(power-.16)*f.gain*14
      }else{
        opacity=(shadow-.48)*10.6
      }
      const level=Math.min(8,Math.round(opacity*gain*f.veil))
      if(level)batches[bin+level-1].push(f)
    }
    c.save()
    c.beginPath();c.rect(x0,y0,x1-x0,y1-y0);c.clip()
    for(let i=0;i<batches.length;i++){
      const list=batches[i]
      if(!list.length)continue
      c.fillStyle=palette[i]
      c.beginPath()
      // Bound path complexity for software rasterisers. The cost of a
      // single non-zero-winding fill grows rapidly on a big cluster.
      let count=0
      for(const {p,q,r} of list){
        c.moveTo(p[0]+x*p[2],p[1]+y*p[2])
        c.lineTo(q[0]+x*q[2],q[1]+y*q[2])
        c.lineTo(r[0]+x*r[2],r[1]+y*r[2])
        c.closePath()
        if(++count===32){c.fill();c.beginPath();count=0}
      }
      c.fill()
      list.length=0
    }
    if(gloss){
      for(const s of sparks){
        const angle=s.u*x+s.v*y-s.phase
        const edge=s.v*x-s.u*y
        const flash=1-Math.abs(angle)*11.6-Math.abs(edge)*.86
        if(flash<=.045)continue
        const r=s.r*(.82+.36*flash)
        c.globalAlpha=gain*s.gain*flash
        c.drawImage(r>9?gloss:pin,s.x+x*s.depth-r,s.y+y*s.depth-r,r*2,r*2)
      }
      c.globalAlpha=.81*gain
      for(const d of domes){
        const u=-.21+.35*x+d.tiltX*.37,v=-.37+.32*y+d.tiltY*.3
        const px=d.x+d.rx*d.cs*u-d.ry*d.sn*v
        const py=d.y+d.ry*d.cs*v+d.rx*d.sn*u
        const r=Math.min(d.rx,d.ry)
        c.drawImage(gloss,px-.21*r,py-.125*r,.42*r,.25*r)
      }
    }
    c.restore()
  }
}
