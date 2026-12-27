// An additive layer over the conservatory's stone floor. Only the shallow
// strip below the horizon is painted, never the glass cases or the sky.
const clamp=(n,l,h)=>Math.max(l,Math.min(h,n))
const still={set(){},ripple(){},pause(){},destroy(){}}
const cycle=new Float32Array(2048),foam=new Float32Array(8192)
for(let i=0,seed=72;i<foam.length;i++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  foam[i]=seed/2147483648-1
  if(i<cycle.length)cycle[i]=Math.sin(i*Math.PI/1024)
}
function hex(s){
  if(typeof s!=='string'||s[0]!=='#')return 0xb4d9ff
  const n=Number.parseInt(s.slice(1,7),16)
  if(!Number.isFinite(n))return 0xb4d9ff
  return s.length===4?((n&3840)*256+(n&240)*16+(n&15))*17:n
}
export function moonwater(canvas){
  const ctx=canvas?.getContext('2d',{alpha:true})
  if(!ctx)return still
  const quiet=matchMedia('(prefers-reduced-motion: reduce)')
  // The projected reflections can be collapsed into a horizontal profile
  // before the water surface bends and breaks it into narrow bright bands.
  let w=0,h=0,W=0,H=0,rows=0,profile,image,points=[],dirty=false
  let dead=false,paused=false,raf=0,last=-Infinity,slot=0,hasLight=false
  const impulses=new Float32Array(3*3).fill(-1)
  function source(x,r,energy,d,rgb){
    const left=Math.max(0,Math.floor(x-r)),right=Math.min(w-1,Math.ceil(x+r))
    const red=rgb>>16,green=(rgb>>8)&255,blue=rgb&255
    for(let u=left;u<=right;u++){
      const z=(u-x)/r,t=1-z*z,a=energy*t*t*t
      if(t<=0)continue
      const j=(u+24)*5
      profile[j]+=red*a;profile[j+1]+=green*a;profile[j+2]+=blue*a
      profile[j+3]+=a;profile[j+4]+=d*a
    }
  }
  function prepare(){
    dirty=false;hasLight=false
    profile.fill(0)
    for(let i=0;i<points.length;i++){
      const p=points[i]
      if(!p||!Number.isFinite(p.x+p.y+p.size)||p.size<=0)continue
      const size=p.size*w/W,x=p.x*w/W
      if(x+size*.7<0||x-size*.7>w)continue
      const d=clamp(p.depth??.5,0,1)
      const f=(.36+d*.64)*clamp((p.y+p.size*.3)/H*1.6,.32,1)
      const r=Math.max(4,Math.min(size,.52*w))
      const z=d*.54+.24+.24*(.55-p.y/H)
      hasLight=true
      source(x,r*.52,.076*f,z,0xaccded)
      source(x,r*.30,.33*f,z,hex(p.color))
      source(x,r*.103,.24*f,z,0xffe2af)
      source(x-r*.31,r*.047+1,.32*f,z,0xffc978)
      source(x+r*.31,r*.052+1,.27*f,z,0xffdb9b)
    }
    for(let j=120;j<w*5+120;j+=5){
      const a=profile[j+3]
      if(!a)continue
      profile[j]/=a;profile[j+1]/=a;profile[j+2]/=a
      profile[j+3]=245*a/(a+.71)
      profile[j+4]/=a
    }
  }
  function reflect(t){
    const px=image.data
    const slow=t*.33,fast=t*.76
    const spread=clamp(w/W,.5,1.25)
    for(let y=0,o=0;y<rows;y++){
      const v=y/rows
      const fade=Math.min(1,v*5.8)*(1-.57*v*v)
      const n=y*43,skew=3200*v/(.48+v)
      const choppy=(1.5+v*4.5)*spread
      const shift=choppy*(.55*cycle[(skew-slow)&2047]+foam[n&8191]*.52)
      const band=cycle[(skew*2.43+fast)&2047]*.28+foam[(n+127)&8191]*.4
      let step=0,wave=0
      for(let x=0;x<w;x++,o+=4){
        if(!(x&15)){
          // Adjacent wavelets share an orientation but don't move in lockstep.
          const k=n+(x>>4)
          const next=cycle[(x*10+skew+slow+foam[k&8191]*490)&2047]*.6+
                     cycle[(x*18-skew*1.6+fast+foam[(k+823)&8191]*1080)&2047]*.4
          if(!x)wave=next
          step=(next-wave)*.0625
        }
        wave+=step
        const grain=foam[(n*83+x)&8191]
        const sample=(x+24.5+shift+choppy*(wave*1.4+grain*.44))|0
        const i=sample*5,a=profile[i+3]
        if(!a){px[o+3]=0;continue}
        const distance=v-profile[i+4]
        const glint=Math.max(0,.22+band+wave*.93+grain*.24)
        const caustic=glint*glint
        px[o]=profile[i]+caustic*19
        px[o+1]=profile[i+1]+caustic*17
        px[o+2]=profile[i+2]+caustic*14
        px[o+3]=a*fade*(.09+caustic*1.25)/(1+distance*distance*9)
      }
    }
  }
  // Project small expanding ripples onto a receding plane. The second,
  // fainter crest follows the first and both break up along their rims.
  function wake(start,u,v,now){
    const age=(now-start)/1650
    const cx=u*w,cy=v*rows
    const radius=(.025+age*(.96-age*.34))*Math.min(w*.47,rows*2.6)
    const tilt=.12+.14*v
    const limit=(radius+2)*tilt
    const peak=155*(1-age)*(1-age)
    const px=image.data
    const from=Math.max(0,Math.floor(cx-radius-2)),to=Math.min(w,Math.ceil(cx+radius+2))
    const bottom=Math.min(rows,Math.ceil(cy+limit+1))
    for(let y=Math.max(0,Math.floor(cy-limit-1));y<bottom;y++){
      const yy=(y-cy)/tilt,fade=peak*Math.min(1,y/rows*7)
      for(let x=from;x<to;x++){
        const dx=x-cx,rr=dx*dx+yy*yy
        if(rr>(radius+4)**2||rr<Math.max(0,radius-24)**2)continue
        const g=foam[(y*727+x)&8191]
        const z=radius-Math.sqrt(rr)+g
        const f=Math.max(0,1-Math.abs(z)/4)+.44*Math.max(0,1-Math.abs(z-14)/4.3)
        if(f<=0)continue
        const j=(y*w+x)*4
        const a=fade*f*(.78+g*.27+cycle[(x*19+now*.48)&2047]*.24)
        if(a<px[j+3])continue
        px[j]=184;px[j+1]=219;px[j+2]=245;px[j+3]=a
      }
    }
  }
  function request(){
    if(!dead&&!paused&&!document.hidden&&W&&H&&!raf)raf=requestAnimationFrame(frame)
  }
  function frame(t){
    raf=0
    if(dead||!W||!H||document.hidden)return
    if(t-last<41){request();return}
    last=t
    if(dirty)prepare()
    let live=false
    if(hasLight)reflect(quiet.matches?0:t)
    else image.data.fill(0)
    if(!quiet.matches)for(let k=0;k<9;k+=3){
      const start=impulses[k]
      if(start<0||t-start>=1650)continue
      wake(start,impulses[k+1],impulses[k+2],Math.max(t,start));live=true
    }
    ctx.putImageData(image,0,0)
    if(!quiet.matches&&(hasLight||live))request()
  }
  function resize(){
    if(dead)return
    W=canvas.clientWidth;H=canvas.parentElement.clientHeight
    if(!W||!H)return
    const width=Math.min(840,Math.ceil(W*1.05)),height=Math.min(150,Math.ceil(H*.176*1.1))
    if(w===width&&h===height)return
    w=canvas.width=width
    rows=h=canvas.height=height
    image=ctx.createImageData(w,rows)
    profile=new Float32Array((w+48)*5)
    dirty=true;request()
  }
  function reset(){
    cancelAnimationFrame(raf);raf=0;impulses.fill(-1);request()
  }
  const watcher=new ResizeObserver(resize)
  watcher.observe(canvas)
  document.addEventListener('visibilitychange',reset)
  quiet.addEventListener('change',reset)
  resize()
  return {
    set(next){if(!dead){points=next;dirty=true;request()}},
    ripple(x,y){
      if(dead||quiet.matches||!W||!H||!Number.isFinite(x+y))return
      impulses[slot]=performance.now()
      impulses[slot+1]=clamp(x/W,0,1)
      impulses[slot+2]=clamp((y/H-.824)/.176,.18,.92)
      slot=(slot+3)%9;request()
    },
    pause(on){paused=on;reset()},
    destroy(){
      dead=true;reset();watcher.disconnect()
      document.removeEventListener('visibilitychange',reset)
      quiet.removeEventListener('change',reset)
      points=profile=image=null
      canvas.width=canvas.height=1
    }
  }
}
