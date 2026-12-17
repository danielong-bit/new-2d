import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import type {NpcProfile} from '../data/npcs'
import monk from '../assets/images/npc_zhijing_monk_1797409869306.jpg'
import paper from '../assets/images/npc_paper_boss_sun_1797409870031.jpg'
import reference from '../assets/zhao-reference.webp'

const costumes={
 noodle_chef:[0x373e49,1.76],watchman:[0x342f34,1.8],doctor:[0x4b5755,1.75],
 school_pair:[0x434b58,1.74],monk:[0x755137,1.78],paper_boss:[0x542e30,1.72],boatman:[0x464239,1.77]
}
type Point=[number,number,number]
const V=T.Vector3
const portraits=new Map<string,T.Texture>()
function portraitMap(url:string){
 if(!portraits.has(url))portraits.set(url,new T.TextureLoader().load(url))
 return portraits.get(url)!
}
function clothMaps(){
 const size=256, pixels=new Uint8Array(size*size*4)
 for(let i=0;i<size*size;i++){
  const x=i%size,y=i>>8
  pixels.set([128+18*Math.cos(x*Math.PI)+Math.random()*15,128+16*Math.cos(y*Math.PI)+Math.random()*13,250,255],i*4)
 }
 const weave=new T.DataTexture(pixels,size,size)
 weave.wrapS=weave.wrapT=T.RepeatWrapping;weave.repeat.set(4,5)
 weave.minFilter=T.LinearMipmapLinearFilter;weave.magFilter=T.LinearFilter;weave.generateMipmaps=true;weave.needsUpdate=true
 return weave
}
export function buildNPC(profile:NpcProfile){
 const kind=profile.spriteArchetype,[tone,height]=costumes[kind]
 const root=new T.Group(),body=new T.Group(),head=new T.Group()
 root.add(body);body.add(head);head.position.set(0,1.615,.028)
 const weave=clothMaps()
 const textile=new T.DataTexture(new Uint8Array(128*128*4),128,128)
 const cloth= textile.image.data as Uint8Array
 for(let i=0;i<128*128;i++){
  const grain=166+Math.random()*46+19*Math.sin(i%128*.64+Math.sin(i/2048))+8*Math.cos(i/128)
  cloth.set([grain,grain,grain,255],i*4)
 }
 textile.wrapS=textile.wrapT=T.RepeatWrapping; textile.repeat.set(2,2)
 textile.magFilter=T.LinearFilter;textile.minFilter=T.LinearMipmapLinearFilter
 textile.generateMipmaps=true;textile.needsUpdate=true
 const mat=(color:number,cloth=false)=>new T.MeshStandardMaterial({color,roughness:cloth?.93:.69,map:cloth?textile:null,normalMap:cloth?weave:null})
 const coat=mat(tone,true),black=mat(0x201d20,true),trim=mat(0x746048,true)
 const wood=mat(0x633e27),metal=mat(0xb79758),skin=mat(0xb8927b),eyes=mat(0x281b1a)
 const ink=mat(0x131115),face=mat(0xffffff),red=mat(0x902b23)
 metal.metalness=.46;metal.roughness=.36
 const draft=new Map<T.Group,Map<T.Material,T.BufferGeometry[]>>()
 function add(g:T.BufferGeometry,m:T.Material,[x,y,z]:Point,parent=body){
  g.translate(x,y,z)
  if(!draft.has(parent))draft.set(parent,new Map())
  const parts=draft.get(parent)!
  if(!parts.has(m))parts.set(m,[])
  parts.get(m)!.push(g.index?g.toNonIndexed():g)
 }
 const oval=(p:Point,r:Point,m:T.Material,parent=body)=>add(new T.SphereGeometry(1,16,12).scale(...r),m,p,parent)
 function rod(from:Point,to:Point,r:number,m:T.Material,end=r,parent=body){
  const a=new V(...from),b=new V(...to),axis=b.clone().sub(a)
  const g=new T.CylinderGeometry(end,r,axis.length(),12)
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new V(0,1,0),axis.normalize()))
  add(g,m,a.lerp(b,.5).toArray() as Point,parent)
 }
 function garment(points:number[][],m:T.Material,arc=Math.PI*2){
  const g=new T.LatheGeometry(points.map(([x,y])=>new T.Vector2(x,y)),48,-arc/2,arc)
  const p=g.attributes.position
  for(let i=0;i<p.count;i++){
   const y=p.getY(i),angle=Math.atan2(p.getX(i),p.getZ(i))
   const fold=1+.024*Math.cos(14*angle+y)+.019*Math.sin(8*angle-3*y)
   p.setXYZ(i,p.getX(i)*fold,y,p.getZ(i)*fold*.674)
  }
  g.computeVertexNormals();add(g,m,[0,0,0])
 }
 const short=kind==='noodle_chef'||kind==='boatman'
 garment([[.267,short?.67:.24],[.255,.72],[.184,.99],[.2,1.18],[.233,1.385],[.202,1.44],[.085,1.49],[.067,1.485]],coat)
 garment([[.197,.95],[.2,1.014]],trim)
 garment([[.113,1.455],[.094,1.518],[.075,1.515]],black)
 rod([0,1.43,0],[0,1.59,.022],.058,skin)
 garment([[.105,1.474],[.083,1.538],[.068,1.541]],black)
 for(let i=0;i<5;i++)rod([-.03,1.42-i*.076,.156],[.03,1.42-i*.076,.156],.005,black)
 for(const d of [-1,1]){
  const x=.098*d
  rod([x,.07,0],[x,.84,0],.065,black,.106)
  oval([x,.045,.045],[.064,.051,.144],ink)
  for(let k=0;k<5;k++)rod([x,.1+k*.03,0],[x,.132+k*.03,0],.07,trim,.067)
  oval([d*.2,1.361,0],[.084,.083,.093],coat)
  rod([d*.2,1.37,0],[d*.28,1.107,.028],.085,coat,.076)
  oval([d*.28,1.107,.028],[.078,.079,.078],coat)
  rod([d*.28,1.107,.028],[d*.251,.897,.153],.077,coat,.071)
  rod([d*.255,.937,.13],[d*.25,.883,.16],.075,black,.074)
  oval([d*.25,.855,.168],[.034,.059,.042],skin)
  for(let k=0;k<4;k++)rod([d*.243,.846,.143+k*.016],[d*.231,.788+k*.005,.151+k*.016],.009,skin,.007)
  oval([d*.228,.853,.197],[.014,.03,.016],skin)
 }
 // Project the supplied portrait onto a sculpted skull. Recess the orbits, lift cheekbones and bridge.
 const skull=new T.SphereGeometry(1,64,48),p=skull.attributes.position,uv=skull.attributes.uv
 const colors=[]
 const [cx,cy,rx,ry]=kind==='monk'?[452,285,117,170]:kind==='paper_boss'?[459,303,122,183]:[683,286,101,131]
 const other=kind==='monk'||kind==='paper_boss'
 const breadth=kind==='boatman'?1.13:kind==='school_pair'?.93:kind==='watchman'?1.08:1
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),u=Math.abs(x)
  const relief=(cx:number,cy:number,w:number,h:number)=>Math.exp(-(((u-cx)/w)**2+((y-cy)/h)**2))
  const dz=.024*relief(0,-.17,.14,.31)-.011*relief(.39,.05,.25,.15)+.008*relief(.38,.21,.36,.09)+.009*relief(.56,-.17,.23,.16)+.012*relief(0,-.53,.43,.28)
  p.setXYZ(i,x*.086*breadth*(y<-.22?1+(y+.22)*.29:1),y*.122,z*.099+(z>0?dz:0))
  uv.setXY(i,(cx+x*rx)/(other?896:1365),1-(cy-y*ry)/(other?1200:2048))
  const f=T.MathUtils.smoothstep(z,0,.52)
  colors.push(f,.98*f,.96*f)
 }
 skull.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 skull.computeVertexNormals()
 const portrait=portraitMap(kind==='monk'?monk:kind==='paper_boss'?paper:reference)
 portrait.colorSpace=T.SRGBColorSpace
 face.map=portrait;face.vertexColors=true
 face.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',
 'diffuseColor.rgb = mix(vec3(.38,.249,.18)*diffuse, diffuseColor.rgb, vColor.r);')}
 add(skull,face,[0,0,0],head)
 for(const d of [-1,1]){
  oval([d*.083,-.018,0],[.014,.027,.017],skin,head)
  oval([d*.033,.006,.083],[.015,.005,.006],eyes,head)
  if(kind==='doctor'||kind==='school_pair'){
   add(new T.TorusGeometry(.023,.0018,6,24),metal,[d*.034,.005,.102],head)
   rod([0,.006,.105],[d*.013,.006,.105],.0019,metal,.0019,head)
  }
 }
 if(kind!=='monk'){
  oval([0,.052,-.014],[.094,.081,.108],ink,head)
  if(kind==='boatman'||kind==='watchman')add(new T.ConeGeometry(.27,.123,40),kind==='boatman'?trim:black,[0,.121,0],head)
  else if(kind==='paper_boss'||kind==='doctor')oval([0,.096,-.082],[.061,.058,.058],ink,head)
  else add(new T.CylinderGeometry(.085,.102,.063,32).scale(1,1,1.1),black,[0,.09,0],head)
 }
 const tool:Point=[.252,.855,.176]
 if(kind==='noodle_chef'){
  garment([[.296,.616],[.278,.79],[.224,1],[.235,1.18],[.252,1.31]],mat(0x584b3e,true),2.08)
  for(const d of [-1,1])rod([d*.124,1.28,.152],[d*.115,1.474,.098],.016,trim)
  garment([[.237,.95],[.235,.983]],trim)
  rod([-.074,.964,.158],[-.115,.603,.2],.035,trim,.052)
  rod([.088,.908,.161],[.126,1.048,.145],.019,red)
  rod(tool,[.32,1.16,.31],.013,wood)
  oval([.32,1.18,.32],[.041,.07,.017],wood)
 }else if(kind==='watchman'){
  rod(tool,[.25,.56,.18],.006,wood)
  add(new T.CylinderGeometry(.157,.157,.026,40).rotateX(Math.PI/2),metal,[.25,.502,.18])
  oval([.25,.5,.2],[.06,.06,.032],metal)
  rod([-.25,.85,.18],[-.25,.63,.18],.008,wood)
  const light=mat(0xc77842);light.emissive.set(0xa63e19)
  oval([-.25,.58,.18],[.1,.136,.1],light)
 }else if(kind==='monk'){
  rod([.25,.02,.18],[.25,1.84,.18],.016,wood)
  for(let j=0;j<3;j++)add(new T.TorusGeometry(.055,.005,8,20),metal,[.25+.038*(j-1),1.8,.18])
  for(let j=0;j<23;j++)oval([Math.cos(j*.143)*.126,1.48-.31*Math.sin(j*.143),.16],[.014,.014,.014],wood)
  rod([-.16,1.43,.146],[.16,.98,.146],.052,red)
 }else if(kind==='boatman'){
  rod([.365,.25,.21],[.12,1.66,.155],.016,wood)
  oval([.37,.246,.21],[.07,.24,.023],wood)
 }else if(kind==='doctor'){
  oval([.24,.75,.192],[.116,.091,.07],wood)
  oval([0,-.104,.064],[.038,.067,.018],black,head)
 }else if(kind==='paper_boss'){
  add(new T.BoxGeometry(.16,.29,.009).rotateZ(.24),red,[.246,.753,.19])
 }else add(new T.BoxGeometry(.15,.22,.04),trim,[.255,.78,.195])
 for(const [parent,groups] of draft)for(const [m,gs] of groups){
  const mesh=new T.Mesh(mergeGeometries(gs),m)
  mesh.castShadow=mesh.receiveShadow=true;parent.add(mesh)
 }
 root.scale.setScalar(height/new T.Box3().setFromObject(root).max.y)
 return {root,head,body,tint(stage:number){
  face.color.set([0xd4c9bd,0x9bb7ae,0x718d88][stage])
  skin.color.set([0x84675b,0x839d93,0x576c68][stage])
  eyes.color.set(stage?0x020102:0x452f27)
  eyes.emissive.set(stage===2?0x650e09:0)
  coat.color.set(tone).multiplyScalar(stage===2?.55:1)
 }}
}
