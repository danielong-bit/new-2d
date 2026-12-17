import * as T from 'three'
import {art} from './corridorArt'
import {height,walkRects} from './corridorLayout'
import {river} from './corridorRiver'
const q=Math.PI/2
export function town(scene:T.Scene){
 const a=art(scene)
 const {layer,box,stone,red,bronze,solid,label,sticker,glow,paint}=a
 const sky=new T.Mesh(new T.SphereGeometry(155,48,24),new T.MeshBasicMaterial({
  map:paint(c=>{
   const g=c.createLinearGradient(0,0,0,256)
   g.addColorStop(0,'#030718');g.addColorStop(.39,'#112537');g.addColorStop(.5,'#729292');g.addColorStop(1,'#09151c')
   c.fillStyle=g;c.fillRect(0,0,256,256)
  }),fog:false,side:T.BackSide}))
 scene.add(sky)
 const mountains=new T.Mesh(new T.CylinderGeometry(118,118,92,80,1,true),layer('sky'))
 mountains.position.y=12;mountains.material.fog=false;mountains.material.color.set(0x71969f);scene.add(mountains)
 // Shared stone paving and arched crossing, with continuous contact surface under the steps.
 const surfaces:T.Mesh[]=[]
 function road(l:number,r:number,n:number,s:number,bridge=false){
  const g=new T.PlaneGeometry(r-l,s-n,bridge?48:1,1).rotateX(-q).translate((l+r)/2,0,(s+n)/2)
  const p=g.attributes.position,uv=g.attributes.uv
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),z=p.getZ(i)
   p.setY(i,height(x,z));uv.setXY(i,x/3,z/3)
  }
  g.computeVertexNormals()
  const mesh=new T.Mesh(g,stone);surfaces.push(mesh);scene.add(mesh)
 }
 road(-4.2,4.2,-12,34);road(-4.2,4.2,-32,-12);road(-8.5,8.5,-47,-32)
 road(-36,-4.2,-3.4,3.4);road(4.2,27,-3.4,3.4);road(20,27,3.4,34)
 road(-27.5,-20.5,-16,-3.4);road(27,43,-2.5,2.5,true);road(43,58,-8,8)
 const ray=new T.Raycaster();ray.ray.direction.set(0,-1,0)
 function ground(x:number,z:number){
  ray.ray.origin.set(x,15,z)
  return ray.intersectObjects(surfaces,false)[0]?.point.y??height(x,z)
 }
 for(let i=0;i<50;i++)box(0,i*.17-.01,-12.2-i*.4,8.4,.19,.405,stone)
 const sway:T.Mesh[]=[]
 const pools:T.Mesh[]=[]
 const sheen=paint(c=>{
  for(let i=0;i<480;i++){
   const y=Math.random()*256,k=Math.sin(y*Math.PI/256)
   c.fillStyle='rgba(255,255,255,'+Math.random()*.36*k+')'
   c.fillRect(112+(Math.random()-.5)*126*k,y,Math.random()*56,1.4)
  }
 })
 function lamp(x:number,y:number,z:number,r=0,white=false){
  const p=sticker(white?'whiteLanternA':'redLantern',x,y,z,.61,1.63,r)
  p.geometry.translate(0,-.815,0);p.position.y+=.815;sway.push(p)
  if(Math.abs(x)<4&&z>=-12 || x===20.6){
   const pool=a.plane(new T.MeshBasicMaterial({map:sheen,transparent:true,opacity:.52,depthWrite:false,
    blending:T.AdditiveBlending,color:white?0xc7faff:0xff6429}),x===20.6?21.6:x,.016-2.5,z,1.7,5)
   pool.rotation.x=-Math.PI/2;pools.push(pool)
  }
  glow(x+Math.sin(r)*.22,y+.78,z+Math.cos(r)*.22,2,white?0xb7e6ea:0xff5727)
 }
 function facade(x:number,z:number,r:number,id='house_filler_wall',w=9,h=6.8,y=0){
  box(x-.24*Math.sin(r),y+1.98,z-.24*Math.cos(r),w+.15,4.1,.42,a.wall,r)
  sticker(id,x,y-.065,z,w+.06,h,r)
 }
 for(const side of [-1,1]){
  for(const [i,z] of [8,17,26,35].entries())facade(side*4.12,z,-side*q,i?'house_filler_wall':side<0?'shop_noodle':'shop_apothecary')
  facade(side*4.12,-7.7,-side*q,side>0?'shop_flower':'house_filler_wall')
  for(const x of [-8.6,-17,-25.4,-33.8,8.3,16.6,24.9]){
   if((side<0&&x===-25.4)||(side>0&&x>20))continue
   facade(x,side*3.43,side<0?0:Math.PI,'house_filler_wall',8.4,6.35)
  }
  facade(-24+side*3.4,-9.6,-side*q,'house_filler_wall',12.4)
  for(let j=0;j<5;j++){
   const z=-14-j*4,y=height(0,z)
   box(side*4.38,y-1,z,.57,3.35,4.1)
   box(side*3.82,y+.52,z,.15,2.8,.15,red)
   lamp(side*3.54,y+.45,z,0,j%2===0)
  }
  box(side*8.6,4,-39.5,.55,9.9,15.5)
  facade(side*8.36,-39.5,-side*q,'house_filler_wall',15,6.2,8.5)
  box(side*3.35,2,32,.49,4,.5,red)
  box(side*3.35,2.1,-32.6,.55,13,.55,red)
 }
 for(const z of [32,-32.6]){
  const y=height(0,z)
  box(0,y+3.95,z,8.6,.42,.46,red)
  for(let i=0;i<4;i++)box(0,y+4.25+i*.16,z,9-i*.64,.17,1.55-i*.28)
  label(z>0?'靈 佛 鎮':'密 宗 古 刹',0,y+3.45,z+(z>0?-.26:.26),z>0?Math.PI:0,2.8,.8)
 }
 facade(0,36,Math.PI,'house_filler_wall',10)
 facade(-24,-15.7,0,'house_lin_gate',7)
 label('靈佛學堂',-17,2.65,-3.31)
 for(const side of [-1,1]){
  box(side*4.64,1.7,-17,.84,5,10)
  box(side*4.64,3.55,-27,.84,9.7,10)
  box(side*6.5,3.88,-32.3,4.9,9,.75)
 }
 for(let i=0;i<3;i++){
  const r=1.4-i*.23
  solid(new T.CylinderGeometry(r,r*.94,.16,32),stone,0,8.56+i*.14,-37)
 }
 solid(new T.CylinderGeometry(.83,.45,.32,24),bronze,0,9.46,-37)
 for(const side of [-1,1]){
  solid(new T.TorusGeometry(.24,.05,8,24),bronze,side*.83,9.54,-37)
  box(5+side*1.15,9.82,-43,.15,2.65,.15,red)
 }
 box(5,11.16,-43,2.7,.16,.31)
 box(5,10.47,-43,.032,1.38,.032,bronze)
 const gate=new T.Group();scene.add(gate)
 for(let i=-9;i<=9;i++){
  const bar=new T.Mesh(new T.CylinderGeometry(.026,.053,3),bronze)
  bar.position.set(-24+i*.34,1.5,-3.21);gate.add(bar)
 }
 for(const s of [-1,1])label('封　西 橋 禁 行　封',-33.4,1,0,q,6,.35,true).rotateZ(s*.29)
 box(-33.6,1,0,.2,2,6.7);box(-36,-.45,0,6,.75,6)
 for(const [i,id] of ['shop_paper','house_lin_gate','house_filler_wall'].entries())facade(19.95,8.5+9.5*i,q,id,9.5)
 facade(23.5,33.7,Math.PI,'house_filler_wall',8)
 label('青霧渡口',24,2.6,33.5,Math.PI)
 for(const z of [24,13,3,-10]){
  box(0,5.02,z,8.4,.035,.035,bronze)
  lamp(-2.7,3.4,z);lamp(2.7,3.4,z,0,true)
  sway.push(sticker('willow',-2.85,2.8,z+.32,3.5,3.2))
 }
 for(const x of [-28,-13,10,19]){lamp(x,2.65,2,q);lamp(x,2.8,-2,q,true)}
 sticker('temple_gate',0,8.42,-46.7,24,14)
 label('大雄寶殿',0,14,-46.58,3,.76)
 for(const [x,z,r] of [[0,-37,.72],[5,-43,.96]]){
  solid(new T.CylinderGeometry(r,r*.76,1.1,24),bronze,x,9,z)
  solid(new T.TorusGeometry(r,.1,8,32).rotateX(q),stone,x,9.58,z)
  if(!x){for(let i=-3;i<=3;i++)box(i*.07,9.87,z,.024,.64,.024,red);glow(x,10,z,1)}
 }
 solid(new T.TorusGeometry(1.44,.21,10,40),stone,5,9.94,-40)
 for(const s of [-1,1])box(5+s*2.32,9.89,-40,1.68,2.8,.4)
 const water=river(scene,a,lamp)
 const debug=new T.Group();scene.add(debug)
 for(const [l,r,n,s] of walkRects){
  const h=height((l+r)/2,n)
  debug.add(new T.LineLoop(new T.BufferGeometry().setFromPoints([[l,n],[r,n],[r,s],[l,s]].map(([x,z])=>new T.Vector3(x,h+.1,z))),new T.LineBasicMaterial({color:0x55ff99,depthTest:false,transparent:true})))
 }
 a.finish()
 const disconnect=a.connect()
 return {a,debug,gate,ground,update(t:number,x:number,z:number){
  mountains.position.set(x,22,z);sky.position.set(x,0,z)
  sway.forEach((p,i)=>p.rotation.z=.043*Math.sin(t*1.5+i))
  pools.forEach((p,i)=>{(p.material as T.MeshBasicMaterial).opacity=.48+.085*Math.sin(t*3+i)})
  water.tick(t,x,z)
 },dispose(){disconnect();water.dispose()}}
}
