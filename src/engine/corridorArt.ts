import {localLayerUrl,generateNormalAndRoughnessMaps} from './layerAssetLoader'
import {facadeMaterial} from './facadeMaps'
import * as T from 'three'
import {autoTrimCanvas,removeNeonGreenScreen,layerAssetManager} from './layerAssetLoader'
import {drawBrickWall,drawFlagstone} from './proceduralTextures.surfaces'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'

export function art(scene:T.Scene){
 const tex=(c:HTMLCanvasElement)=>{
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
 }
 function paint(draw:(c:CanvasRenderingContext2D)=>void,w=256,h=256){
  const a=document.createElement('canvas');a.width=w;a.height=h;draw(a.getContext('2d')!);return tex(a)
 }
 const halo=paint(c=>{
  const g=c.createRadialGradient(128,128,0,128,128,128)
  for(const [r,a] of [[0,1],[.12,.65],[.38,.22],[1,0]])g.addColorStop(r,'rgba(255,255,255,'+a+')')
  c.fillStyle=g;c.fillRect(0,0,256,256)
 })
 const rock=drawFlagstone(4),brick=drawBrickWall(4,'grey')
 const stone=new T.MeshStandardMaterial({...rock,color:0x92afba,roughness:.52})
 const wall=new T.MeshStandardMaterial({...brick,color:0x79989b})
 const red=new T.MeshStandardMaterial({map:brick.map,color:0xb83927})
 const bronze=new T.MeshStandardMaterial({map:rock.map,color:0x739483,metalness:.3})
 const batches=new Map<T.Material,T.BufferGeometry[]>()
 function solid(g:T.BufferGeometry,m:T.Material,x:number,y:number,z:number,rot=0){
  const uv=g.attributes.uv
  g.computeBoundingBox()
  const d=g.boundingBox!.getSize(new T.Vector3())
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*Math.max(1,d.x,d.z)/3,uv.getY(i)*Math.max(1,d.y)/3)
  g.rotateY(rot);g.translate(x,y,z)
  if(!batches.has(m))batches.set(m,[])
  batches.get(m)!.push(g.index?g.toNonIndexed():g)
 }
 function box(x:number,y:number,z:number,w:number,h:number,d:number,m:T.Material=wall,rot=0){
  solid(new T.BoxGeometry(w,h,d),m,x,y,z,rot)
 }
 function finish(){
  for(const [m,gs] of batches){
   const mesh=new T.Mesh(mergeGeometries(gs),m)
   mesh.receiveShadow=true;mesh.castShadow=m.userData.caster===true;scene.add(mesh)
  }
  batches.clear()
 }
 const layers=new Map<string,T.MeshBasicMaterial|T.MeshStandardMaterial>()
 function layer(id:string){
  if(!layers.has(id))layers.set(id,/^(shop_|house_|temple_)/.test(id)?facadeMaterial():new T.MeshBasicMaterial({alphaTest:.5,side:T.DoubleSide,visible:false}))
  return layers.get(id)!
 }
 function plane(m:T.Material,x:number,y:number,z:number,w:number,h:number,r=0){
  const p=new T.Mesh(new T.PlaneGeometry(w,h),m);p.position.set(x,y+h/2,z);p.rotation.y=r;p.receiveShadow=m instanceof T.MeshStandardMaterial;scene.add(p);return p
 }
 function sticker(id:string,x:number,y:number,z:number,w:number,h:number,r=0){
  return plane(layer(id),x,y,z,w,h,r)
 }
 function label(text:string,x:number,y:number,z:number,r=0,w=2,h=.55,paper=false){
  const t=paint(c=>{
   c.fillStyle=paper?'#d5b15b':'#201412';c.fillRect(0,0,512,128)
   c.strokeStyle=c.fillStyle=paper?'#742317':'#e2bc79';c.lineWidth=4;c.strokeRect(7,7,498,114)
   c.font='bold 75px KaiTi,serif';c.textAlign='center';c.fillText(text,256,90,476)
  },512,128)
  return plane(new T.MeshBasicMaterial({map:t,side:T.DoubleSide}),x,y,z,w,h,r)
 }
 function sprite(t:T.Texture,x:number,y:number,z:number,w:number,h:number,color=0xffffff,opacity=1){
  const s=new T.Sprite(new T.SpriteMaterial({map:t,color,transparent:true,opacity,depthWrite:false}))
  s.position.set(x,y,z);s.scale.set(w,h,1);scene.add(s);return s
 }
 function glow(x:number,y:number,z:number,w:number,color=0xff923f,a=.55){
  const s=sprite(halo,x,y,z,w,w,color,a);s.material.blending=T.AdditiveBlending;return s
 }
 const bride=layer('bride')
 bride.map=paint(c=>{
  c.fillStyle='#890d16';c.fill(new Path2D('M96 12L160 12L183 80L168 121L210 245L42 245L88 120L73 80Z'))
  c.strokeStyle='#d39947';c.lineWidth=4;c.stroke(new Path2D('M80 72Q128 100 176 72M92 15L105 0L126 14L151 0L165 15'))
  c.fillStyle='#ffdfad';c.beginPath();c.ellipse(128,145,24,20,0,0,7);c.fill()
 });bride.visible=true
 const img=new Image()
 img.onload=()=>{
  bride.map?.dispose();bride.map=tex(autoTrimCanvas(removeNeonGreenScreen(img,'building',8192),18,0).canvas)
  bride.needsUpdate=true
 }
 img.src=localLayerUrl('./assets/layers/props/bridge_ghost_bride.png')
 function connect(){
  let live=true
  const off=layerAssetManager.subscribe(b=>{
   const all={...b.buildings,...b.fgPieces,sky:b.farMountains}
   for(const [k,v] of Object.entries(all)){
    const m=layers.get(k)
    if(!m||!v||m.map?.image===v.canvas)continue
    m.map?.dispose();m.map=tex(v.canvas);m.visible=true;m.needsUpdate=true
    if(m instanceof T.MeshStandardMaterial){
     m.normalMap?.dispose();m.roughnessMap?.dispose()
     m.normalMap=m.roughnessMap=null
     generateNormalAndRoughnessMaps(v.canvas).then(maps=>{
      if(!live||m.map?.image!==v.canvas)return
      Object.assign(m,maps);m.needsUpdate=true
     }).catch(error=>console.warn('立面材质派生失败',k,error))
    }
   }
  })
  return ()=>{live=false;off();img.onload=null}
 }
 return {scene,layers,box,solid,stone,wall,red,bronze,plane,layer,sticker,sprite,glow,halo,label,paint,finish,connect}
}
export type Art=ReturnType<typeof art>
