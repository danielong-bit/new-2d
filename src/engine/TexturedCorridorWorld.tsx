import React,{useEffect,useRef} from 'react'
import * as T from 'three'
import {useGameStore} from '../store/gameStore'
import {isOutdoorZone} from '../data/openWorld.data'
import {evaluateHotspotGate,type HotspotDefinition} from '../data/questsAndGates'
import {Parallax25DWorld} from './Parallax25DWorld'
import type {ParallaxWorldProps,WorldEngineHandle} from './parallaxWorld.data'
import {town} from './corridorTown'
import {actors} from './corridorActors'
import {spots,starts,walkable,height,region} from './corridorLayout'
import {soundManager} from './soundManager'

export function TexturedCorridorWorld(props:ParallaxWorldProps){
 return isOutdoorZone(props.snapshot.zoneId)?<Outdoor {...props}/>:<Parallax25DWorld {...props}/>
}
function Outdoor(props:ParallaxWorldProps){
 const root=useRef<HTMLDivElement>(null),live=useRef(props)
 live.current=props
 const {dispatch,state}=useGameStore()
 const flags=useRef(state);flags.current=state
 useEffect(()=>{
  const el=root.current!
  const renderer=new T.WebGLRenderer({antialias:false,powerPreference:'high-performance'})
  const overlay=document.createElement('canvas')
  overlay.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none'
  el.append(renderer.domElement,overlay)
  const camera=new T.PerspectiveCamera(58,1,.045,190)
  const scene=new T.Scene(),fog=new T.FogExp2(0x304852,.013)
  scene.background=fog.color;scene.fog=fog
  scene.add(new T.HemisphereLight(0xc2deff,0x958575,2))
  const moon=new T.DirectionalLight(0xb5defa,1.15)
  const sunOffset=new T.Vector3(9,21,7)
  const flame=new T.PointLight(0xffac58,9,7,1.65)
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFShadowMap
  renderer.shadowMap.autoUpdate=false
  let shadowTick=-1
  moon.castShadow=true;moon.shadow.mapSize.set(1024,1024)
  Object.assign(moon.shadow.camera,{left:-14,right:14,top:14,bottom:-14,near:.2,far:55})
  moon.shadow.camera.updateProjectionMatrix()
  moon.shadow.normalBias=.025;moon.shadow.bias=-.00035
  scene.add(moon,moon.target,flame)
  const world=town(scene),cast=actors(world.a,overlay,world.ground)
  const keys=new Set<string>()
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let flashes=true
  try{flashes=localStorage.getItem('lingfo.flash')!=='false'}catch{}
  let x=0,z=30,y=0,yaw=0,target=0,fp=true,blend=0,bench=false
  let active=live.current.snapshot.zoneId,step=0,sound=0,time=0,scare=0,pet=0,armed=true
  let near:HotspotDefinition|null=null,alert=false,debug=false
  let fps=0,frames=0,stamp=performance.now(),last=stamp,raf=0,ratio=1
  function resize(){
   const w=innerWidth,h=innerHeight
   renderer.setPixelRatio(Math.min(devicePixelRatio,ratio));renderer.setSize(w,h)
   camera.aspect=w/h;camera.updateProjectionMatrix()
   overlay.width=w;overlay.height=h
  }
  function reset(){
   const s=live.current.snapshot
   if(!isOutdoorZone(s.zoneId))return
   active=s.zoneId
   const [sx,sz,r=0]=starts[active]
   x=sx;z=sz;target=yaw=r
   if(s.pendingSpawn){
    const p=s.pendingSpawn
    if(flags.current.devModeUnlocked&&walkable(p.x,p.z,s.schoolIronGateUnlocked)&&region(p.x,p.z)===active){x=p.x;z=p.z}
    live.current.callbacks.onConsumePendingSpawn()
   }
   try{flashes=localStorage.getItem('lingfo.flash')!=='false'}catch{}
   y=height(x,z);keys.clear()
  }
  const metrics=()=>({...renderer.info.memory,fps})
  const handle:WorldEngineHandle={
   getPlayerPosition:()=>({x,z}),getMetrics:metrics,getTelemetry:()=>({...metrics(),x,y,z,yawDeg:yaw*180/Math.PI}),
   setQuality:q=>{ratio=q==='high'?1.25:.86;resize()},setShowColliders:v=>debug=v,
   setScenicBench:v=>bench=v,petCat:()=>pet=1,
   triggerInteractionFromUI:()=>{if(near&&!live.current.snapshot.isPaused)live.current.callbacks.onTriggerInteract(near)},
   syncMahaviraBoss:()=>{},previewAsset:cast.preview,
   teleportWorld:(u,v)=>{if(flags.current.devModeUnlocked&&walkable(u,v,flags.current.schoolIronGateUnlocked)){x=u;z=v}},
   toggleFirstPerson:(v)=>{fp=v??!fp;live.current.callbacks.onFirstPersonChange?.(fp);return fp},
   isFirstPerson:()=>fp,triggerDollyPortal:()=>{}
  }
  reset();handle.setQuality(live.current.quality)
  live.current.callbacks.onNearbyPortalChange(null);live.current.callbacks.onNearbyHotspotChange(null,false)
  live.current.callbacks.onFirstPersonChange?.(true);props.onHandleReady(handle)
  const down=(e:KeyboardEvent)=>{
   if(e.defaultPrevented||live.current.snapshot.isPaused)return
   keys.add(e.code)
   if(!e.repeat&&(e.code==='KeyE'||e.code==='Space'))handle.triggerInteractionFromUI()
  }
  const up=(e:KeyboardEvent)=>keys.delete(e.code)
  const turn=(e:PointerEvent)=>{if((e.buttons&2)&&!live.current.snapshot.isPaused)target+=e.movementX*.004}
  const clear=()=>keys.clear()
  const menu=(e:Event)=>{if(!live.current.snapshot.isPaused)e.preventDefault()}
  const controller=new AbortController(),opts={signal:controller.signal}
  window.addEventListener('keydown',down,opts);window.addEventListener('keyup',up,opts)
  window.addEventListener('pointermove',turn,opts);window.addEventListener('contextmenu',menu,opts)
  window.addEventListener('blur',clear,opts);window.addEventListener('resize',resize,opts)
  const held=(...codes:string[])=>Number(codes.some(k=>keys.has(k)))
  function tick(now:number){
   raf=requestAnimationFrame(tick)
   const {snapshot:s,callbacks:cb}=live.current
   const dt=Math.min(.05,(now-last)*.001);last=now
   if(active!==s.zoneId||s.pendingSpawn)reset()
   if(s.isPaused)clear()
   if(flags.current.appScreen!=='playing'){stamp=now;frames=0;return}
   time+=dt
   target+=(held('ArrowRight')-held('ArrowLeft'))*dt*1.9
   yaw=T.MathUtils.damp(yaw,target,16,dt)
   const f=held('KeyW','ArrowUp')-held('KeyS','ArrowDown'),l=held('KeyD')-held('KeyA')
   const running=!!held('ShiftLeft','ShiftRight')
   const d=(running?5.7:3.35)*dt/(Math.hypot(f,l)||1),sn=Math.sin(yaw),cs=Math.cos(yaw)
   const nx=x+d*(f*sn+l*cs),nz=z+d*(l*sn-f*cs)
   const ox=x,oz=z
   if(walkable(nx,z,s.schoolIronGateUnlocked))x=nx
   if(walkable(x,nz,s.schoolIronGateUnlocked))z=nz
   if(ox!==x||oz!==z){
    step+=dt*(running?10:7);bench=false;sound-=dt
    if(sound<=0){soundManager.playStep(running);sound=running?.27:.42}
   }else step=0
   const zone=region(x,z)
   if(zone!==active){active=zone;dispatch({type:'ENTER_SEAMLESS_ZONE',zoneId:zone})}
   const dist=Math.hypot(x-35,z)
   if(dist>8)armed=true
   if(dist<3.2&&armed&&!s.isPaused){
    armed=false;scare=1.25;soundManager.playTempleBell(false)
    dispatch({type:'ADJUST_YANG',delta:-3})
   }
   scare=Math.max(0,scare-dt);pet=Math.max(0,pet-dt)
   const flash=scare>0&&flashes&&!reduced.matches?.54+.43*Math.sin(scare*19):1
   let closest:HotspotDefinition|null=null,best=2.65
   for(const h of spots){
    if(h.id==='school_locked_iron_gate'&&s.schoolIronGateUnlocked)continue
    const gap=h.id==='west'?Math.hypot(h.x-x,Math.max(0,Math.abs(z)-3)):Math.hypot(h.x-x,h.z-z)
    if(gap<best){best=gap;closest=h}
   }
   const warn=!!closest&&(closest.kind==='puzzle_gate'||evaluateHotspotGate(closest,s)==='SURFACE_LOCKED')
   if(near!==closest||warn!==alert){near=closest;alert=warn;cb.onNearbyHotspotChange(near,alert)}
   y=world.ground(x,z)
   blend=T.MathUtils.damp(blend,fp&&!bench?0:1,12,dt)
   let back=blend*(bench?4.8:3.4)
   for(let k=.1;k<=back;k+=.1)if(!walkable(x-sn*k,z+cs*k,s.schoolIronGateUnlocked)){back=Math.max(0,k-.1);break}
   const climb=(height(x+sn,z-cs)-height(x-sn,z+cs))*.5
   camera.position.set(x-sn*back,y+1.68+.27*blend+.025*Math.sin(step*2)-climb*back*.52,z+cs*back)
   camera.rotation.set(-.018-.245*blend+climb*.79,-yaw,0,'YXZ')
   flame.position.set(x+.44*cs+.59*sn,y+1.27+.05*Math.sin(step),z+.44*sn-.59*cs)
   flame.intensity=(s.lampBoostActive?18:8)*flash
   flame.distance=7+s.oilLampRangeBonus+(s.lampBoostActive?4:0)
   flame.color.set(s.isSpiritVision?0xff4034:0xffad5f)
   fog.color.set(s.isSpiritVision?0x51262b:s.weather==='rain'?0x304852:0x475962)
   fog.density=.012+.047*Math.max(0,1-dist/10)+.025*Math.max(0,1-(x+33)/12)
   world.gate.visible=!s.schoolIronGateUnlocked;world.debug.visible=debug||!!s.showColliders
   moon.target.position.set(Math.round(x),Math.round(y),Math.round(z))
   moon.position.copy(moon.target.position).add(sunOffset)
   for(const material of world.a.layers.values()){
    if(material.userData.dry)material.userData.dry.value=s.weather==='rain'?0:.53
   }
   world.update(time,x,z)
   cast.tick(s,x,y,z,yaw,time,step,l?1:f<0?0:2,l<0,Math.min(blend,back/2),alert||pet>0,flash)
   if(time-shadowTick>.08){
    renderer.shadowMap.needsUpdate=true
    shadowTick=time
   }
   renderer.render(scene,camera)
   frames++
   if(now-stamp>1000){
    fps=Math.round(frames*1000/(now-stamp));frames=0;stamp=now
    if(!s.isPaused&&fps<48&&ratio>.72){ratio=Math.max(.72,ratio-.12);resize()}
   }
  }
  raf=requestAnimationFrame(tick)
  return ()=>{
   controller.abort();cancelAnimationFrame(raf);props.onHandleReady(null)
   world.dispose();cast.dispose()
   const resources=new Set<{dispose:()=>void}>()
   scene.traverse(o=>{
    if(o instanceof T.Mesh||o instanceof T.Sprite){
     resources.add(o.geometry);resources.add(o.material)
     for(const v of Object.values(o.material))if(v instanceof T.Texture)resources.add(v)
    }
   })
   resources.forEach(o=>o.dispose());moon.shadow.dispose();renderer.dispose();el.replaceChildren()
  }
 },[props.onHandleReady,dispatch])
 return <div className="fixed inset-0 z-0" ref={root} aria-label="灵佛镇 · 提灯行街"/>
}
