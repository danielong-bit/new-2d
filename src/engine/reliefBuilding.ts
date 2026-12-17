import * as T from 'three'
import {drawRoofTile} from './proceduralTextures.surfaces'
import type {Art} from './corridorArt'

export function reliefKit(a:Art){
 const roof=new T.MeshStandardMaterial({...drawRoofTile(4),color:0x667780,roughness:.58})
 const wood=new T.MeshStandardMaterial({map:a.stone.map,color:0x794537,roughness:.86})
 const jar=new T.MeshStandardMaterial({color:0x492a21,roughness:.27})
 const channel=new T.MeshStandardMaterial({color:0x16262b,roughness:.15})
 const straw=new T.MeshStandardMaterial({map:a.wall.map,color:0xbc9462})
 wood.userData.caster=roof.userData.caster=true
 const shade=a.paint(c=>{
  const g=c.createLinearGradient(0,0,0,256)
  g.addColorStop(0,'#000e');g.addColorStop(.28,'#0007');g.addColorStop(1,'#0000')
  c.fillStyle=g;c.fillRect(0,0,256,256)
 })
 const ao=new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false})
 const edge=new T.MeshBasicMaterial({map:a.halo,color:0x89b9d3,transparent:true,opacity:.17,depthWrite:false})
 const paths:{x:number,z:number,c:number,s:number,w:number,y:number}[]=[]
 const posts=new Set<string>()
 let count=0
 function buildReliefBuilding(x:number,z:number,r:number,id='house_filler_wall',w=9,h=6.8,y=0){
  const s=Math.sin(r),c=Math.cos(r),i=count++
  const at=(u:number,v:number)=>[x+c*u+s*v,z-s*u+c*v] as const
  function place(g:T.BufferGeometry,m:T.Material,u:number,b:number,v:number){
   const [px,pz]=at(u,v)
   a.solid(g,m,px,y+b,pz,r)
  }
  function block(u:number,b:number,v:number,width:number,t:number,d:number,m:T.Material,tilt=0){
   place(new T.BoxGeometry(width,t,d).rotateX(tilt),m,u,b,v)
  }
  const front=.35*Math.cos(i*2.3)-.21
  const [fx,fz]=at(0,front)
  const eaves=h*.79
  block(0,eaves/2,front-2.14,w,eaves,4.2,a.wall)
  a.sticker(id,fx,y+.12,fz,w,h,r)
  for(const side of [-1,1]){
   block(0,eaves+.48,front-2.1+side*1.1,w+.18,.15,2.55,roof,side*.42)
   const u=side*w/2,[px,pz]=at(u,0)
   const key=[px.toFixed(1),pz.toFixed(1)].join()
   if(posts.has(key))continue
   posts.add(key)
   block(u,eaves/2,0,.48,eaves,.55,a.wall)
   block(u,eaves/2,-.69,.48,eaves,1,a.wall)
   block(u,.35,.02,.59,.69,.67,a.stone)
   block(u,eaves,.02,.68,.24,.78,roof)
  }
  block(0,eaves+1,front-2.1,w+.24,.24,.31,roof)
  for(const b of [id==='house_filler_wall'?2.8:2.92,eaves]){
   block(0,b,front+.28,w,.115,.83,roof,.31)
   block(0,b-.18,front+.62,w,.095,.11,wood)
   block(0,b-.24,front+.09,w,.16,.25,wood)
   for(let u=-w/2+.5;u<w/2;u+=1.3){
    block(u,b-.24,front+.32,.108,.13,.64,wood)
    block(u,b-.43,front+.22,.083,.1,.61,wood,-.74)
   }
  }
  paths.push({x,z,c,s,w:w/2,y})
  block(0,.083,.16,w,.19,1.58,a.stone)
  for(let u=-w/2;u<w/2-.01;u+=1){
   const len=Math.min(1,w/2-u)
   block(u+len/2,.09,.89,len-.012,.18,.14,a.stone)
  }
  block(0,.01,1.05,w,.022,.18,channel)
  block(0,.034,1.16,w,.068,.065,a.stone)
  const [ax,az]=at(0,.31)
  a.plane(ao,ax,y+.185-.48,az,w,.96,r).rotateX(-Math.PI/2)
  const [wx,wz]=at(1,1.46)
  a.plane(edge,wx,y+.03-.25,wz,2.2,.5,r).rotateX(-Math.PI/2)
  const u=w*.32
  block(-u,.42,.4,.38,.46,.43,a.stone)
  block(-u,.68,.4,.44,.09,.46,a.stone)
  block(-u,2.49,.59,.09,.11,1.46,wood)
  block(-u,2.21,.33,.09,.085,1,wood,-.67)
  const [lx,lz]=at(-u,1.18)
  a.sticker(i%3?'redLantern':'whiteLanternB',lx,y+1.48,lz,.42,.96,r)
  a.glow(lx+s*.15,y+1.96,lz+c*.15,1,i%3?0xff6d36:0xc0eaff,.39)
  if(i%3===0){
   block(u,.58,.44,1.6,.085,.41,wood)
   for(const d of [-.6,.6])block(u+d,.38,.44,.13,.4,.34,wood)
  }else if(i%3===1){
   place(new T.LatheGeometry([[.13,0],[.24,.28],[.22,.42],[.12,.51],[.13,.57],[.09,.57],[.08,.4]].map(([x,y])=>new T.Vector2(x,y)),20),jar,u,.18,.51)
  }else{
   place(new T.CylinderGeometry(.28,.19,.44,16),straw,u,.4,.49)
   for(let k=0;k<=4;k++)place(new T.TorusGeometry(.19+k*.023,.014,5,18).rotateX(Math.PI/2),straw,u,.19+.105*k,.49)
  }
 }
 function surface(x:number,z:number,base:number){
  let top=base
  for(const p of paths){
   const dx=x-p.x,dz=z-p.z,u=dx*p.c-dz*p.s,v=dx*p.s+dz*p.c
   if(Math.abs(u)<=p.w&&v>=-.52&&v<1.18)top=Math.max(top,p.y+.18*T.MathUtils.smoothstep(1.18-v,0,.22))
  }
  return top
 }
 return {buildReliefBuilding,surface}
}
