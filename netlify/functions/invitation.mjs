import {getStore} from '@netlify/blobs'
import {createHmac} from 'node:crypto'
import guest from './guest.mjs'
export const config={path:'/api/invitation'}
const reply=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'private, no-store'}})
export default async function invitation(request,context){
 return handle(request,()=>getStore({name:'adwp-private',consistency:'strong'}))
}
export async function handle(request,store){
 if(request.method!=='POST'||!request.headers.get('content-type')?.startsWith('application/json'))return reply({},405)
 try{
  const {token,action,count,text}=await request.json()
  if(typeof token!=='string'||!['gift','summary','submit'].includes(action))return reply({},400)
  const verified=await guest({method:'GET'},{params:{token}})
  if(!verified.ok)return verified
  const {name,quota}=await verified.json()
  const db=store()
  if(action==='gift'){
   const accounts=await db.get('gift',{type:'json'})
   return accounts?reply({accounts}):reply({},503)
  }
  const id=createHmac('sha256',process.env.GUEST_SCRIPT_SECRET).update(token).digest('hex')
  for(let attempt=0;attempt<5;attempt++){
   const old=await db.getWithMetadata('responses',{type:'json'})
   const rows=old?.data||{}
   if(action==='submit'){
    if(!Number.isInteger(count)||count<0||count>quota||typeof text!=='string'||text.length>500)return reply({},400)
    rows[id]={by:name,count,text:text.trim()||rows[id]?.text||'',time:Date.now()}
    const result=await db.setJSON('responses',rows,old?{onlyIfMatch:old.etag}:{onlyIfNew:true})
    if(!result.modified)continue
   }
   const list=Object.values(rows)
   return reply({mine:rows[id]?.count??null,yes:list.filter(r=>r.count>0).length,no:list.filter(r=>!r.count).length,
    people:list.reduce((n,r)=>n+r.count,0),
    wishes:list.filter(r=>r.text).sort((a,b)=>b.time-a.time).map(({by,text})=>({by,text}))})
  }
  return reply({},409)
 }catch{return reply({},503)}
}
