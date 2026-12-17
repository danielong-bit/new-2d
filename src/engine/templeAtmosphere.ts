import * as T from 'three'
import type {Art} from './corridorArt'
import {height} from './corridorLayout'
import {createCrossPlaneFoliageGeometry} from '../scenes/foliageTextures.utils'

export function mistySteps(a:Art){
 let seed=373
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const ink=a.paint(c=>{
  c.translate(370,1030)
  function twig(depth:number,len:number){
   const off=(rand()-.5)*len*.6
   c.strokeStyle=depth>4?'#0f171b':'#132426'
   c.lineWidth=.64+depth**2*.58
   c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(off*.18,-.43*len,off,-len);c.stroke()
   c.translate(off,-len)
   if(depth<2){
    c.lineWidth=1.25
    for(let k=0;k<19;k++){
     const x=(rand()-.5)*66,y=rand()*16
     c.beginPath();c.moveTo(x,y);c.lineTo(x+rand()*17-8,y-rand()*19);c.stroke()
    }
   }
   if(!depth)return
   for(const s of [-1,1]){
    c.save();c.rotate(s*(.29+rand()*.78));twig(depth-1,len*(.52+.22*rand()));c.restore()
   }
   c.rotate(rand()*.38-.16);twig(depth-1,len*.76)
  }
  twig(6,241)
 },768,1024)
 const tree=new T.MeshBasicMaterial({map:ink,side:T.DoubleSide,alphaTest:.29})
 const vapour:T.Sprite[]=[]
 for(const s of [-1,1]){
  for(let j=0;j<6;j++){
   const z=-13-j*3.4,y=height(0,z),h=6+rand()*3
   const pine=new T.Mesh(createCrossPlaneFoliageGeometry(h*.72,h),tree)
   pine.position.set(s*(5.6+rand()),y-.4,z);pine.rotation.y=j*1.63;a.scene.add(pine)
   const m=a.sprite(a.halo,s*2.5,y+.34,z,8,1.45,0xc1d4cd,.29);vapour.push(m)
   a.box(s*3.77,y+.42,z,.4,1.49,.4,a.stone)
   a.box(s*3.77,y+1.23,z,.61,.13,.61,a.wall)
   a.solid(new T.CylinderGeometry(.15,.46,.27,4).rotateY(.785),a.wall,s*3.77,y+1.83,z)
   a.box(s*3.77,y+1.48,z,.41,.38,.41,a.stone)
   a.glow(s*3.77,y+1.49,z+.22,.73,0xffce87)
   a.solid(new T.BoxGeometry(.2,.17,3.73).rotateX(.402),a.stone,s*3.77,y+.06,z+1.7)
  }
 }
 return (t:number)=>vapour.forEach((m,i)=>{
  m.position.x=(i<6?-2.25:2.25)+1.32*Math.sin(t*.38+i*3)
  m.material.opacity=.22+.085*Math.cos(t*.51+i)
 })
}
export function hangingCord(a:Art,z:number){
 const cord=new T.QuadraticBezierCurve3(new T.Vector3(-4.16,5.34,z),new T.Vector3(0,3.99,z),new T.Vector3(4.16,5.34,z))
 const material=new T.MeshBasicMaterial({color:0x394247,transparent:true,opacity:.58,depthWrite:false})
 a.scene.add(new T.Mesh(new T.TubeGeometry(cord,36,.009,5,false),material))
 return cord.getPoint((2.7+4.16)/8.32).y
}
