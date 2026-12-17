import React,{useState} from 'react'
import {CORE_NPCS} from '../../data/npcs'
import {previewNPC} from '../../engine/npcModels'
export function NpcModelSlot(){
 const [id,select]=useState(CORE_NPCS[0].id)
 const [message,set]=useState('')
 async function apply(file?:File){
  if(file&&!/\.glb$/i.test(file.name))return set('仅支持自包含的 .glb 模型')
  try{
   set('载入中…')
   await previewNPC(id,file)
   set(file?'已预览 '+file.name:'已恢复内置人物')
  }catch(e){set(e instanceof Error?e.message:'模型无法读取')}
 }
 return <section className="border border-[#906d42] p-3 text-xs space-y-2">
  <div>镇民立体模型 · 本次户外预览</div>
  <select className="bg-[#211813]" value={id} onChange={e=>{select(e.target.value);set('')}}>
   {CORE_NPCS.map(n=><option key={n.id} value={n.id}>{n.name}</option>)}
  </select>
  <button className="ml-4 underline" onClick={()=>apply()}>恢复内置</button>
  <label className="block cursor-pointer border border-dashed border-[#806446] p-3" onDragOver={e=>e.preventDefault()}
   onDrop={e=>{e.preventDefault();const file=e.dataTransfer.files[0];if(file)apply(file)}}>
   拖入或点击选择 .glb　·　正式素材路径 public/assets/models/{id}.glb
   <input hidden type="file" accept=".glb" onChange={e=>{const f=e.target.files?.[0];if(f)apply(f);e.target.value=''}}/>
  </label>
  <div role="status">{message}</div>
 </section>
}
