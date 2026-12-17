import * as T from 'three'
import Derive from './facade.worker?worker&inline'

type Maps={normalMap:T.DataTexture,roughnessMap:T.DataTexture}
const cache=new WeakMap<HTMLCanvasElement,Promise<Maps>>()
let queue=Promise.resolve()
export function generateNormalAndRoughnessMaps(imageCanvas:HTMLCanvasElement){
 const previous=cache.get(imageCanvas)
 if(previous)return previous
 const job=queue.then(()=>new Promise<Maps>((resolve,reject)=>{
  const {width:w,height:h}=imageCanvas
  const rgba=imageCanvas.getContext('2d')!.getImageData(0,0,w,h).data
  const worker=new Derive()
  worker.onerror=(e:ErrorEvent)=>{worker.terminate();reject(e)}
  worker.onmessage=({data}:MessageEvent)=>{
   worker.terminate()
   const normalMap=new T.DataTexture(data.normals,w,h)
   const roughnessMap=new T.DataTexture(data.surface,w,h,T.RGFormat)
   for(const t of [normalMap,roughnessMap]){
    t.flipY=true;t.generateMipmaps=true;t.anisotropy=4
    t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.needsUpdate=true
   }
   resolve({normalMap,roughnessMap})
  }
  worker.postMessage({rgba,w,h},[rgba.buffer])
 }))
 queue=job.then(()=>{},()=>cache.delete(imageCanvas)).then(()=>{})
 cache.set(imageCanvas,job)
 return job
}
export function facadeMaterial(){
 const m=new T.MeshStandardMaterial({visible:false,alphaTest:.5,normalScale:new T.Vector2(1.45,1.45),roughness:1})
 m.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
   #include <roughnessmap_fragment>
   #ifdef USE_ROUGHNESSMAP
    float damp = 1.0 - texelRoughness.r;
    diffuseColor.rgb *= texelRoughness.r;
    roughnessFactor += damp * dryAmount;
   #endif
  `).replace('void main() {','uniform float dryAmount;\nvoid main() {')
  shader.uniforms.dryAmount=m.userData.dry
 }
 m.userData.dry={value:0}
 return m
}
