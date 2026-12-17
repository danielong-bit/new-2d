import * as T from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {buildNPC} from './RealisticNPCBuilder'
import type {NpcProfile} from '../data/npcs'

type Visitor=(bytes:ArrayBuffer|null)=>Promise<void>
const slots=new Map<string,Visitor>()
export async function previewNPC(id:string,file?:File){
 const change=slots.get(id)
 if(!change)throw Error('请先回到镇上再预览人物')
 await change(file?await file.arrayBuffer():null)
}
function release(root:T.Object3D){
 const all=new Set<{dispose():void}>()
 root.traverse(o=>{
  if(!(o instanceof T.Mesh))return
  all.add(o.geometry)
  for(const m of [o.material].flat()){
   all.add(m)
   for(const t of Object.values(m))if(t instanceof T.Texture)all.add(t)
  }
  if(o instanceof T.SkinnedMesh)o.skeleton.dispose()
 })
 all.forEach(a=>a.dispose())
 root.removeFromParent()
}
export function placeNPC(scene:T.Scene,profile:NpcProfile,x:number,y:number,z:number){
 const base=buildNPC(profile),anchor=new T.Group()
 anchor.position.set(x,y,z)
 anchor.rotation.y=profile.zoneId==='zone_2_temple'?1:profile.zoneId==='zone_3_school'?2.7:x<0||x===21?1.27:-1.27
 anchor.add(base.root);scene.add(anchor)
 let external:T.Group|undefined,joint:T.Object3D|undefined,rest=new T.Quaternion()
 let token=0,last=0,angle=0,stage=-1
 const axis=new T.Vector3(0,1,0),turn=new T.Quaternion()
 const loader=new GLTFLoader()
 const materialColors=new Map<T.MeshStandardMaterial,T.Color>()
 async function swap(bytes:ArrayBuffer|null){
  const seq=++token
  const fresh=bytes?(await loader.parseAsync(bytes,'')).scene:undefined
  if(seq!==token){if(fresh)release(fresh);return}
  if(fresh){
   const bounds=new T.Box3().setFromObject(fresh)
   const h=bounds.max.y-bounds.min.y
   if(!(h>0&&Number.isFinite(h))){release(fresh);throw Error('未检测到有效模型')}
   const center=bounds.getCenter(new T.Vector3());center.y=bounds.min.y
   fresh.scale.multiplyScalar(1.76/h);fresh.position.sub(center).multiplyScalar(1.76/h)
   fresh.traverse(o=>{if(o instanceof T.Mesh)o.castShadow=o.receiveShadow=true})
   anchor.add(fresh)
  }
  if(external)release(external)
  materialColors.clear()
  fresh?.traverse(o=>{
   if(o instanceof T.Mesh)for(const m of [o.material].flat()){
    if(m instanceof T.MeshStandardMaterial)materialColors.set(m,m.color.clone())
   }
  })
  stage=-1
  external=fresh;base.root.visible=!fresh
  joint=fresh?.getObjectByProperty('name','Head')
  fresh?.traverse(o=>{if(!joint&&/head$/i.test(o.name))joint=o})
  if(joint)rest.copy(joint.quaternion)
 }
 slots.set(profile.id,swap)
 if(location.protocol!=='file:'){
  fetch('./assets/models/'+profile.id+'.glb').then(async r=>{
   if(!r.ok)return
   const bytes=await r.arrayBuffer()
   if(!token&&bytes.byteLength>12&&new DataView(bytes).getUint32(0,true)===0x46546c67)await swap(bytes)
  }).catch(()=>{})
 }
 return {
  update(px:number,pz:number,time:number,next:number){
   const dt=Math.min(.07,time-last);last=time
   const dx=px-x,dz=pz-z,d=Math.hypot(dx,dz)
   anchor.visible=d<39
   if(!anchor.visible)return
   if(stage!==next){
    stage=next;base.tint(next)
    const tint=new T.Color([0xffffff,0x9bb7ae,0x718d88][stage])
    materialColors.forEach((color,m)=>m.color.copy(color).multiply(tint))
   }
   const relative=Math.atan2(dx,dz)-anchor.rotation.y
   const desired=d<9?Math.atan2(Math.sin(relative),Math.cos(relative)):0
   const delta=Math.atan2(Math.sin(desired-angle),Math.cos(desired-angle))
   angle+=T.MathUtils.clamp(delta,-dt*.54,dt*.54)
   base.body.scale.y=1+.0024*Math.sin(1.57*time+x)
   base.body.rotation.z=.005*Math.sin(.86*time+z)
   base.head.rotation.set(d<9?.042:.154,angle,stage===2?.21:.018,'YXZ')
   if(joint)joint.quaternion.copy(rest).multiply(turn.setFromAxisAngle(axis,angle))
  },
  dispose(){token++;slots.delete(profile.id);if(external)release(external);release(base.root);anchor.removeFromParent()}
 }
}
