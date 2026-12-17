import {SCENE_HOTSPOTS, type HotspotDefinition} from '../data/questsAndGates'
import {LEISURE_SPOTS} from '../data/leisureSpots'
import type {OutdoorZoneId} from '../data/openWorld.data'

export const starts: Record<OutdoorZoneId, number[]> = {
 zone_9_archway:[0,30],zone_1_street:[0,0],zone_2_temple:[0,-36],
 zone_3_school:[-19,0], zone_4_mystery_house:[-24,-12],
 zone_5_lin_house:[24,18,Math.PI],zone_6_paper_shop:[24,9,Math.PI],
 zone_7_pier:[24,29,Math.PI],zone_8_graveyard:[48,0,Math.PI/2]
}
export function region(x:number,z:number):OutdoorZoneId{
 if(x>43)return 'zone_8_graveyard'
 if(x>19 && z>4)return z>23?'zone_7_pier':z>13.5?'zone_5_lin_house':'zone_6_paper_shop'
 if(x< -12)return z< -4?'zone_4_mystery_house':'zone_3_school'
 if(z< -12)return 'zone_2_temple'
 return z>19?'zone_9_archway':'zone_1_street'
}
export const walkRects=[
 [-3.8,3.8,-33,33],[-33,27,-3,3],[20.3,27,0,33],
 [27,43,-2.1,2.1],[43,57,-7,7],[-8,8,-46,-32],[-27,-21,-15,0]
]
export function walkable(x:number,z:number,open:boolean){
 if(x< -19 && z< -2.95 && !open)return false
 if(Math.abs(x)>3.02&&Math.abs(x)<3.7&&(Math.abs(z-32)<.49||Math.abs(z+32.6)<.49))return false
 if(x>43){
  if(Math.hypot(x-52,z)<.67)return false
  const j=Math.round((x-44)/1.91)
  if(j>=0&&j<8&&Math.abs(x-44-j*1.91)<.44){
   for(let k=0;k<3;k++)if(Math.abs(Math.abs(z)-2-k*1.55-Math.sin(j)*.45)<.64)return false
  }
 }
 if(z< -32 && (Math.hypot(x,z+37)<.88 || Math.hypot(x-5,z+43)<.95 || (Math.abs(z+40)<.33 && Math.abs(x-5)>1.15 && x>2)))return false
 return walkRects.some(([l,r,n,s])=>x>=l&&x<=r&&z>=n&&z<=s)
}
export function height(x:number,z:number){
 if(x>=27&&x<=43)return 1.45*Math.sin((x-27)*Math.PI/16)
 return x< -15?0:Math.min(8.5,Math.max(0,(-z-12)*.425))
}
const positions:Record<string,number[]>={
 archway_warmth_stele:[-3,29],archway_checkin_board:[3,26],
 street_warmth_chalkboard:[-3,11],street_warmth_herb_prescriptions:[3,11],
 street_apothecary_door:[3,8],street_npc_sun_doctor:[2.8,5],
 street_npc_zhao_noodle:[-2.8,7],street_npc_geng_watchman:[-3,-7],
 street_alley_wall:[7,-2.6],street_vending_machine:[11,-2.6],street_back_alley_door:[16,-2.6],
 lin_house_warmth_shoes:[21,15],lin_house_main_door:[21,18],lin_house_stone_lion:[21,21],
 paper_shop_warmth_ledger:[21,12],paper_shop_npc_sun:[21,5.4],canal_paper_shop_door:[21,8.7],
 school_warmth_notebook:[-15,2.6],school_npc_shen_liang:[-20,2.5],school_locked_iron_gate:[-24,-2.6],
 school_corridor_door:[-17,-2.5],mystery_warmth_copybook:[-26,-9],mystery_house_study:[-24,-14],
 pier_warmth_letter:[21,25],pier_laojiang_npc:[26,28],pier_ticket_booth:[24,32],
 graveyard_warmth_tablets:[47,4],graveyard_nameless_tablets:[52,0],graveyard_charnel_silhouette:[55,-4],
 temple_warmth_old_wishes:[-5,-35],temple_npc_zhijing:[-4,-40],temple_bronze_censer:[0,-37],
 temple_ancient_well:[5,-43],temple_grand_hall_gate:[0,-45],
 leisure_fortune_stall:[-7,-2.5],leisure_green_postbox:[-10,2.5],leisure_opera_stage:[7,2.6],
 leisure_sugar_stall:[12,2.6],leisure_notice_board:[3,16],leisure_canal_bench:[26,21],
 flower:[3,-7],west:[-33,0]
}
const extra=[...LEISURE_SPOTS,{id:'flower',label:'幽蘭花鋪 · 看花与交易',sublabel:'香烛'},
 {id:'west',label:'西桥浓雾封道，此处暂未开放',sublabel:''}]
export const spots:HotspotDefinition[]=[...SCENE_HOTSPOTS,...extra.map(o=>({
 ...o,kind:'inspect' as const,zoneId:'zone_1_street' as const,y:1.5,x:0,z:0,interactRadius:2.4
}))].filter(h=>positions[h.id]).map(h=>{
 const [x,z]=positions[h.id]
 return {...h,x,z,zoneId:region(x,z),label:h.id==='canal_paper_shop_door'?'进入 陰德紙扎鋪':h.label}
})
// Project the centreline of each continuous street onto the painted map.
export function pin({x,z}:{x:number,z:number}){
 const line=(v:number,points:number[][])=>{
 const i=points.findIndex(([n])=>v<=n)
 const [a,b,c]=points[i<0?points.length-1:Math.max(0,i-1)]
 const [d,e,f]=points[i<0?points.length-1:i]
 const t=(v-a)/(d-a||1)
 return {mx:b+(e-b)*t,my:c+(f-c)*t}
 }
 if(x< -20&&z< -3)return line(-z,[[3,209,412],[13,138,312]])
 if(x>19&&z>3)return line(z,[[3,770,391],[9,662,542],[18,528,505],[29,878,638]])
 if((Math.abs(x)>4&&z>=-3)||Math.abs(z)<=3)return line(x,[[-33,98,390],[-19,252,425],[0,545,360],[24,770,391],[48,1120,492]])
 return line(z,[[-46,880,144],[-36,838,185],[0,545,360],[30,215,585]])
}
