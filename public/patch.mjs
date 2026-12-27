// A manual repair is an ordered stack in 960-unit wing coordinates.
// The same validation runs in the studio, the renderer and the gallery.
export const PATCH_LIMIT=2600
const cuts=new Set(['@ice','@tide','@blush','@dusk','@jade','@violet','@honey','@amber','@ruby'])
const swatches=new Set(['rose','leaf','crystal','paper','sky','gold','wood','lace','water'])
const tenth=n=>Math.sign(n)*Math.round(Math.abs(n)*10)/10||0
const inRange=(n,min,max)=>Number.isFinite(n)&&n>=min&&n<=max
function validKind(id,stickers,materials){
 if(typeof id!=='string')return false
 if(Object.hasOwn(stickers,id)||cuts.has(id))return true
 const material=id.slice(1)
 return id.startsWith('~')&&swatches.has(material)&&Object.hasOwn(materials,material)
}
// Reject sparse arrays and extra properties as well as excess positional fields.
function dense(values){
 if(Reflect.ownKeys(values).length!==values.length+1)return false
 for(let i=0;i<values.length;i++)if(!Object.hasOwn(values,i))return false
 return true
}
export function checkPatch(raw,stickers,materials){
 if(!Array.isArray(raw))throw Error('手工补翅需要一组拼片。')
 if(raw.length>PATCH_LIMIT)throw Error('手工补翅最多可放 '+PATCH_LIMIT+' 枚拼片。')
 if(!dense(raw))throw Error('手工补翅的拼片列表不完整。')
 const result=[]
 let large=0,total=0,roundoff=0,roundedTotal=0
 for(const row of raw){
   if(!Array.isArray(row)||(row.length!==5&&row.length!==6)||!dense(row))
     throw Error('每枚拼片需填写材料、横坐标、纵坐标、半径、角度，可另填光泽。')
   const [id,x,y,r,angle]=row,variant=row.length===5?500:row[5]
   if(!validKind(id,stickers,materials))throw Error('拼片材料不在图鉴里。')
   if(!inRange(x,0,960)||!inRange(y,0,960)||!inRange(r,2,640)||!inRange(angle,-360,360))
     throw Error('拼片的位置、半径或角度超出范围。')
   if(!Number.isInteger(variant)||variant<0||variant>999)throw Error('拼片光泽须为 0 到 999 的整数。')
   if(r>140&&++large>100)throw Error('半径超过 140 的大拼片最多可放 100 枚。')
   // Bound both incoming and saved geometry. Sum tenths as integers so a
   // valid piece cannot exceed the budget when imported a second time.
   const radius10=Math.round(r*10)
   const add=r*r-roundoff,next=total+add
   roundoff=(next-total)-add
   total=next
   roundedTotal+=radius10*radius10
   if(total>7000000||roundedTotal>700000000)throw Error('拼片总面积过大，请缩小或移除部分拼片。')
   result.push([id,tenth(x),tenth(y),radius10/10,tenth(angle),variant||0])
 }
 return result
}

function degrees(rotation){
 const angle=rotation*180/Math.PI
 return tenth(Math.abs(angle)>360?angle%360:angle)
}
const quantize=(v,scale,max)=>Math.max(0,Math.min(max,Math.round(v*scale)))
export function fromPlants(plants){
 return plants.map(({kind,tile,x,y,r,rotation,light=.5})=>[
   (kind==='leaf'?'p_foliage_':'p_florets_')+(tile+1),
   tenth(x),tenth(y),tenth(r),degrees(rotation),quantize(light,999,999)
 ])
}
// One decimal digit for facet lighting, two for the glint phase. Keep
// the two independent so sparse glints survive the conversion to editing.
export function fromGems(gems){
 return gems.map(({tone,x,y,r,rotation,variation,fire})=>[
   '@'+tone,tenth(x),tenth(y),tenth(r),degrees(rotation),
   quantize(variation,10,9)*100+quantize(fire,100,99)
 ])
}
export function asGem([id,x,y,r,angle,variant=500]){
 return {x,y,r,rotation:angle*Math.PI/180,variation:Math.floor(variant/100)/10,
   fire:variant%100/100,tone:id.slice(1)}
}
