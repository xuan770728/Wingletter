// Static light probe shared by all the lockets. The transparent middle leaves
// the colours (and the independent specular response) of each wing intact.
export function glassSkin(size=640){
  const n=Math.max(1,Math.round(size)), canvas=typeof document==='undefined'
    ?new OffscreenCanvas(n,n):document.createElement('canvas')
  canvas.width=canvas.height=n
  const ctx=canvas.getContext('2d'), img=ctx.createImageData(n,n), rgba=img.data
  const clamp=x=>x<0?0:x>1?1:x
  const smooth=x=>{x=clamp(x);return x*x*(3-2*x)}
  const glow=x=>1/(1+x*x)
  const band=(x,lo,hi,blur)=>smooth((x-lo)/blur+.5)*smooth((hi-x)/blur+.5)
  // Reflection of the two glazed vaults in local radial/tangent coordinates.
  // Thin iron ribs divide the panes. The clear sky behind the nearer vault
  // is brighter and slightly off axis, toward the moon.
  function vault(s,t,near){
    if(s<.36||Math.abs(t)>.68)return 0
    const d=s+t*t*(.49+.085*t*t)+(near ? .044 : -.093)*t
    if(d<.655||d>.989)return 0
    const q=(t+(near ? -.04 : .087))*(1+.39*t*t)/(near ? .154 : .112)+(d-.8)*.72
    const bar=smooth((Math.abs(q-Math.round(q))-.035)/.053)
    const frame=.075+.925*bar
    const edge=band(t,-.59,.58,.19)
    const lower=band(d,.685,.756,.018)
    const upper=band(d,.773,.915,.011)
    const strip=band(d,.928,.952,.008)
    const falloff=glow((t+(near?.05:-.19))*(near?3.1:4.3))
    const radiance=near ? .065+.244*falloff : .032+.138*falloff
    const pane=upper*(.63+smooth((d-.77)*7)*.42)+lower*.27+strip*.6
    return edge*radiance*(pane*frame+glow((d-.855)*11)*.12)
  }
  for(let j=0,idx=0;j<n;j++)for(let i=0;i<n;i++,idx+=4){
    const x=(i+.5)*2/n-1,y=(j+.5)*2/n-1
    const r2=x*x+y*y
    if(r2>=1||r2<.27)continue
    const r=Math.sqrt(r2),z=Math.sqrt(1-r2),m=1-z
    const fresnel=.04+.96*m*m*m*m*m
    const u=.6585*x-.7526*y,v=.7526*x+.6585*y
    const a=-.802*x-.597*y,b=.597*x-.802*y
    const hall=vault(u,v,true)+vault(a,b,false)
    // Blue skylight in the edge of the meniscus, interrupted by the mount.
    const grazing=fresnel*(.22+.45*smooth(.5-y))*(.6+.4*x*x)
    const ink=band(r,.914,.984,.036)*(.075+.12*smooth(.41-y))
    const rim=glow((r-.965)*162)*(.13+.31*glow((v+.04)*5.2))+
      glow((r-.981)*335)*(.04+.37*glow((b+.13)*4.7))
    const shine=u>0?glow((v+.146)*25)*glow((r-.89)*42)*.41+
      glow((v+.137)*14)*glow((r-.891)*164)*.36:
      glow((r-.961)*176)*glow((v+.351)*8)*.57
    const cool=hall+grazing+rim+shine+.124*glow((r-.928)*107)*glow((x-.79)*9.6)
    // The inner lip catches a sliver of warm, refracted brass underneath.
    const lift=y-.33*x
    const gold=glow((r-.944+.02*x)*58)*smooth(lift)*(.035+.34*glow((x+.34)*5.2))+
      glow((r-.986)*143)*(.07+.17*smooth(lift))
    const total=cool+gold+ink
    if(total<.002)continue
    const inv=1/total
    rgba[idx]=(201*cool+38*shine+255*gold+4*ink)*inv
    rgba[idx+1]=(229*cool+16*shine+203*gold+11*ink)*inv
    rgba[idx+2]=(255*cool+116*gold+22*ink)*inv
    rgba[idx+3]=255*clamp(total)*smooth((r-.54)*7)*clamp((1-r)*n*.5)
  }
  ctx.putImageData(img,0,0)
  return canvas
}
