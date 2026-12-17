import {placeNPC} from './npcModels'
import * as T from 'three'
import {picture} from '../data/artBook'
import {NPC_BY_ID,computeNpcStage} from '../data/npcs'
import {createBlackCatSprites} from './pixelSprites'
import {loadNormalizedLinSheet,type NormalizedSpriteSheet} from './SpriteSheetNormalizer'
import {LIN_WALK_SHEET_URL} from './chromaKey.utils'
import {spots,height,walkable} from './corridorLayout'
import type {EngineSnapshot} from './townEngine.constants'
import type {Art} from './corridorArt'
import {layerAssetManager} from './layerAssetLoader'

export function actors(a:Art,overlay:HTMLCanvasElement,ground:(x:number,z:number)=>number){
 const ctx=overlay.getContext('2d')!
 const cat=createBlackCatSprites()
 const pet=a.sprite(cat.right[0],0,0,0,.67,.67)
 const player=a.sprite(a.halo,0,0,0,1.82,1.82)
 player.center.y=pet.center.y=0
 let sheet:NormalizedSpriteSheet|undefined
 const load=(url='')=>loadNormalizedLinSheet(url||picture('sprites/lin_walk',LIN_WALK_SHEET_URL),s=>sheet=s)
 let cancel=load()
 const npcs=spots.filter(h=>h.npcId).map(h=>{
  const profile=NPC_BY_ID[h.npcId!]
  return {profile,model:placeNPC(a.scene,profile,h.x,ground(h.x,h.z),h.z)}
 })
 let previous:HTMLCanvasElement|undefined
 const filtered=document.createElement('canvas')
 const filter=filtered.getContext('2d')!
 const motes=spots.filter(h=>!h.npcId&&h.id!=='west').map(h=>({
  h,s:a.glow(h.x,height(h.x,h.z)+1,h.z,h.warmthMemoryId ? .54:.27,h.warmthMemoryId?0xffda87:0xff7542,.92)
 }))
 return {
  preview(kind:string,url:string){
   if(kind==='player'){cancel();cancel=load(url)}
   else if(url)void layerAssetManager.overrideLayerFromDataUrl(kind,url)
  },
  tick(s:EngineSnapshot,x:number,y:number,z:number,yaw:number,t:number,step:number,row:number,left:boolean,blend:number,alert:boolean,flash:number){
   const frame=Math.floor(step)%4
   const tex=sheet?.frames[row][frame]
   player.visible=!!tex&&blend>.47
   if(tex)player.material.map=tex
   player.material.rotation=0
   player.scale.x=left?-1.82:1.82
   player.position.set(x,y,z);player.material.opacity=Math.min(1,Math.max(0,(blend-.47)*3))
   pet.visible=blend>.45;pet.material.opacity=player.material.opacity
   pet.material.map=alert?cat.alertRight:left?cat.left[frame]:cat.right[frame]
   let cx=x-.69*Math.cos(yaw),cz=z-.69*Math.sin(yaw)
   if(!walkable(cx,cz,s.schoolIronGateUnlocked)){cx=2*x-cx;cz=2*z-cz}
   pet.position.set(cx,ground(cx,cz),cz)
   for(const {profile,model} of npcs)model.update(x,z,t,computeNpcStage(profile,s))
   for(const {h,s:m} of motes){
    m.visible=!h.warmthMemoryId||!s.collectedWarmthIds?.includes(h.warmthMemoryId)
    m.position.y=height(h.x,h.z)+1+.08*Math.sin(t*2+h.x)
   }
   const w=overlay.width,h=overlay.height
   ctx.clearRect(0,0,w,h)
   if(s.weather==='ash'){
    ctx.fillStyle='rgba(20,14,12,.65)'
    for(let i=0;i<125;i++)ctx.fillRect((i*733+t*16+25*Math.cos(t+i)+w)%w,(i*313+t*(30+i*.4))%h,2,3)
   }
   if(s.weather==='rain'){
    ctx.strokeStyle='rgba(185,213,221,.2)';ctx.lineWidth=.8;ctx.beginPath()
    for(let i=0;i<165;i++){
     const px=(i*731.31+t*37)%w,py=(i*343.49+t*(490+i*2))%h
     ctx.moveTo(px,py);ctx.lineTo(px-1,py+9)
    }
    ctx.stroke()
   }
   const image=layerAssetManager.getBundle().fpHandLantern?.canvas
   if(image&&blend<1){
    if(previous!==image){
     previous=image;filtered.width=image.width;filtered.height=image.height
     filter.filter='brightness(0.84) contrast(1.08)'
     filter.drawImage(image,0,0);filter.filter='none'
     filter.globalCompositeOperation='source-atop'
     filter.fillStyle='rgba(17,46,57,.17)';filter.fillRect(0,0,image.width,image.height)
     const warm=filter.createRadialGradient(image.width*.32,image.height*.2,0,image.width*.32,image.height*.2,.28*image.height)
     warm.addColorStop(0,'#ffa35352');warm.addColorStop(1,'#ffa35300')
     filter.fillStyle=warm;filter.fillRect(0,0,image.width,image.height)
    }
    const size=Math.min(h*.44,w*.37),width=size*image.width/image.height
    const u=w-width*.94+Math.sin(step)*7,v=h-size*.94+Math.sin(2*step)*5
    ctx.globalAlpha=1-blend;ctx.drawImage(filtered,u,v,width,size)
    const fx=u+.19*width,fy=v+.68*size
    const g=ctx.createRadialGradient(fx,fy,0,fx,fy,size*.52)
    g.addColorStop(0,'#ffe497');g.addColorStop(.23,'#ffaa4055');g.addColorStop(1,'#ff842000')
    ctx.globalAlpha*=(.68+.073*Math.sin(t*6.4))*flash
    ctx.fillStyle=g;ctx.fillRect(fx-size,fy-size,size*2,size*2)
    const tx=u+.32*width,ty=v+.21*size
    const spill=ctx.createRadialGradient(tx,ty,0,tx,ty,size*.19)
    spill.addColorStop(0,'#ffc27749');spill.addColorStop(1,'#ffa85100')
    ctx.fillStyle=spill;ctx.fillRect(u,v,width,size);ctx.globalAlpha=1
   }
  },
  dispose(){cancel();cat.dispose();npcs.forEach(n=>n.model.dispose())}
 }
}
