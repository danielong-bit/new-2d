import * as T from 'three'
import {Reflector} from 'three/examples/jsm/objects/Reflector.js'
import {getFoliageTexture,createCrossPlaneFoliageGeometry} from '../scenes/foliageTextures.utils'
import {height} from './corridorLayout'
import type {Art} from './corridorArt'

export function river(scene:T.Scene,a:Art,lamp:(x:number,y:number,z:number,r:number,w:boolean)=>void){
 const {box,solid,stone,bronze,paint,glow,sticker,sprite,halo}=a
 const mirror=new Reflector(new T.PlaneGeometry(16,104),{color:0x496368,textureWidth:512,textureHeight:320,multisample:0})
 mirror.rotation.x=-Math.PI/2;mirror.position.set(35,-.53,0);scene.add(mirror)
 const mat=mirror.material as T.ShaderMaterial
 mat.uniforms.time={value:0}
 mat.fragmentShader='uniform float time;\n'+mat.fragmentShader.replace('texture2DProj( tDiffuse, vUv )',
 'texture2DProj( tDiffuse, vUv + vec4(sin(vUv.y*53.+time)*.002,cos(vUv.y*111.-time)*.004,0.,0.)*vUv.w )')
 box(35,-1.1,0,16,.8,104)
 box(43.4,-.3,0,.8,1.3,100)
 box(26.88,-.6,17,.46,1.2,33)
 for(let i=0;i<16;i++){
  const x=27+i+.5,h=height(x,0)
  box(x,h-.34,0,1.03,.57,5)
  for(const d of [-1,1]){
   box(x,h+.48,d*2.37,1.04,.19,.23,stone)
   box(x,h+.36,d*2.37,.23,.98,.27,stone)
   if(i%4===1)lamp(x,h+.5,d*2.13,Math.PI/2,true)
  }
 }
 const doll=paint(c=>{
  const cloth=c.createLinearGradient(51,0,205,0)
  ;['#716b5e','#e2dfcb','#918875','#f3edda','#aaa491','#655c54'].forEach((v,i)=>cloth.addColorStop(i/5,v))
  function shape(color:string|CanvasGradient,d:string){c.fillStyle=color;c.fill(new Path2D(d))}
  function oval(x:number,y:number,w:number,h:number,color:string|CanvasGradient){
   c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,7);c.fill()
  }
  shape('#211c1b','M75 236H181V255H136L128 248L119 255H75Z')
  shape(cloth,'M109 63L147 63L177 76L209 155L175 169L156 115L181 243L72 243L102 115L81 169L47 155L79 76Z')
  shape('#612b26','M83 76L102 70L132 108L157 71L171 75L134 124L163 226L138 216L124 126Z')
  shape('#383232','M94 122L164 122L166 133L91 133ZM46 151L82 164L79 172L42 158ZM175 164L210 151L214 158L178 172Z')
  for(let k=0;k<6;k++)oval(128+11*Math.cos(k*1.05),126+6*Math.sin(k*1.05),8,5,'#8e3128')
  oval(128,42,38,32,cloth)
  shape('#242123','M85 29L90 11Q128 -4 166 11L171 29L157 23L99 23Z')
  shape('#803126','M85 23H171V28H85Z')
  oval(128,17,7,5,'#a4936b')
  for(const x of [111,145]){
   oval(x,42,9,6,'#262121');oval(x,43,5,5,'#080708')
   oval(x+(x<128?-7:7),53,7,4,'#a84b42')
   oval(x,34,10,1.3,'#272528')
  }
  shape('#7e2925','M116 58Q128 61 140 58Q128 67 116 58Z')
  c.globalCompositeOperation='source-atop'
  for(let i=0;i<13000;i++){c.fillStyle=Math.random()<.5?'#260d0633':'#fff1d62a';c.fillRect(Math.random()*256,Math.random()*256,1,1.6)}
 })
 for(const d of [-1,1])for(const x of [30,33,37,40]){
  const p=sprite(doll,x,height(x,0),d*1.68,1.19,1.74,0xcacac4);p.center.y=0
 }
 const bride=sticker('bride',35,1.43,0,1.23,2.15,-Math.PI/2)
 const light=glow(34.9,2.27,0,1.5,0xffb451)
 for(let i=0;i<15;i++){
  const z=4+i*2
  box(27.12,.31,z,.22,1,.24,stone);box(27.12,.58,z+1,.15,.17,2,stone)
  if(i%4===1)lamp(20.6,1.75,z,Math.PI/2,true)
 }
 const lotus=paint(c=>{
  c.translate(128,132);c.fillStyle='#ffe9b7'
  for(let i=-3;i<=3;i++){c.save();c.rotate(i*.45);c.beginPath();c.ellipse(0,-51,22,54,0,0,7);c.fill();c.restore()}
 })
 const flowers=Array.from({length:23},(_,i)=>sprite(lotus,28+i%8,-.35,4+i*1.32,.57,.55))
 for(const z of [12,29]){
  solid(new T.SphereGeometry(1,24,12,0,Math.PI*2,Math.PI/2).scale(.98,.64,3.3),a.wall,29,-.1,z)
  solid(new T.CylinderGeometry(.91,.91,3.3,20,1,true,0,Math.PI).rotateX(-Math.PI/2).rotateZ(Math.PI/2),bronze,29,-.1,z)
  for(const offset of [-1.65,0,1.65])solid(new T.TorusGeometry(.93,.04,6,28,Math.PI),stone,29,-.1,z+offset)
  lamp(29,.1,z-2,0,true)
 }
 const tree=paint(c=>{
  c.strokeStyle='#171619';c.translate(128,256)
  function branch(n:number,len:number){
   if(!n)return
   c.lineWidth=n*n*.44;c.beginPath();c.moveTo(0,0);c.lineTo(0,-len);c.stroke();c.translate(0,-len)
   for(const d of [-1,1]){c.save();c.rotate(d*(.22+.56*Math.random()));branch(n-1,len*.72);c.restore()}
  }
  branch(7,77)
 })
 for(let j=0;j<10;j++)sprite(tree,57.9,3,-8+j*1.8,6,6)
 const pine=new T.MeshBasicMaterial({map:getFoliageTexture('pine'),alphaTest:.42,side:T.DoubleSide})
 for(const s of [-1,1]){
  for(let j=0;j<7;j++){
   const z=-13-j*3,p=new T.Mesh(createCrossPlaneFoliageGeometry(5,9),pine)
   p.position.set(s*5,height(0,z),z);scene.add(p)
  }
  for(let j=0;j<8;j++){
   const x=44+j*1.91
   sprite(tree,x,3,s*7,7,6)
   if(j%2)lamp(x,1.5,s*4,Math.PI/2,true)
   for(let k=0;k<3;k++){
    const z=s*(2+k*1.55+Math.sin(j)*.45)
    box(x,.58,z,.24,1.27,.76,stone)
    solid(new T.CylinderGeometry(.37,.37,.24,14).rotateZ(Math.PI/2),stone,x,1.19,z)
    box(x,.16,z,.68,.32,1.15)
   }
  }
 }
 box(52,.72,0,.38,1.45,1,stone);a.label('無 名',51.78,.65,0,-Math.PI/2,.8,.35)
 const mist=Array.from({length:66},(_,i)=>{
  const x=i<25?27+i*.81:i<45?31:i%2?0:-23
  const z=i<25?Math.sin(i):i<45?(i-25)*2:i%2?i-42:42-i
  return sprite(halo,x,height(x,z)+.23,z,10,i<25?3:1.7,0x98c5bd,i<25?.25:.16)
 })
 return {tick(t:number,x:number,z:number){
  mirror.visible=x>10||z< -30
  mat.uniforms.time.value=t
  bride.rotation.y=x<35?-Math.PI/2:Math.PI/2
  light.position.x=x<35?34.93:35.07
  flowers.forEach((p,i)=>{p.position.z=4+i*1.32+Math.sin(t*.32+i);p.position.y=-.36+.03*Math.sin(t+i)})
  mist.forEach((p,i)=>p.position.x=(i<25?27+i*.81:i<45?31:i%2?0:-23)+2*Math.sin(t*.29+i))
 },dispose(){mirror.dispose()}}
}
