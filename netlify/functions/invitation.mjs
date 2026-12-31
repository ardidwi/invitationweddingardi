import {registry} from '../lib/registry.mjs'
import {getStore} from '@netlify/blobs'
import {randomBytes,createHmac,createHash,timingSafeEqual} from 'node:crypto'
import {lookupGuest} from './guest.mjs'
export const config={path:'/api/invitation',rateLimit:{windowLimit:180,windowSize:60,aggregateBy:['ip','domain']}}
const reply=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Cross-Origin-Resource-Policy':'same-origin'}})
export default async function invitation(request,context){
 return handle(request,()=>getStore({name:'adwp-private',consistency:'strong'}))
}
export async function handle(request,store){
 if(request.method!=='POST'||request.headers.get('content-type')?.split(';')[0].trim().toLowerCase()!=='application/json')return reply({},405)
 const origin=request.headers.get('origin')
 if((origin && origin!==new URL(request.url).origin)||request.headers.get('sec-fetch-site')==='cross-site')return reply({},403)
 if(Number(request.headers.get('content-length'))>16384)return reply({},413)
 let body
 try{
  const bytes=await request.arrayBuffer()
  if(bytes.byteLength>16384)return reply({},413)
  body=JSON.parse(new TextDecoder().decode(bytes))
 }catch{return reply({},400)}
 if(!body||typeof body!=='object'||Array.isArray(body))return reply({},400)
 try{
  const {token,action,count,text}=body
  if(action==='lookup'&&typeof token==='string')return lookupGuest({method:'GET'},{params:{token}})
  if(action==='report'||action==='reportAccess'){
   const secret=process.env.WISHLIST_ADMIN_KEY
   const digest=value=>createHash('sha256').update(value).digest()
   if(!secret||secret.length<24)return reply({},403)
   const admin=typeof body.key==='string'&&timingSafeEqual(digest(secret),digest(body.key))
   const accessKey='report-access-v1'
   if(action==='reportAccess'){
    if(!admin)return reply({},403)
    if(!['rotate','revoke'].includes(body.operation))return reply({},400)
    const pass=body.operation==='rotate'?randomBytes(32).toString('hex'):null
    await store().setJSON(accessKey,{hash:pass?digest(pass).toString('hex'):null})
    return reply({pass})
   }
   if(!admin){
    if(typeof body.pass!=='string'||!(/^[a-f0-9]{64}$/).test(body.pass))return reply({},403)
    const access=await store().getWithMetadata(accessKey,{type:'json'})
    // Only the digest of the initial private link is deployed. A revocation stores a null hash.
    const hash=access?access.data.hash:'c267ebc306c8ffee3406fb64b916e8fe97d1ecd6462a47744bef343d70751628'
    if(!hash||!timingSafeEqual(digest(body.pass),Buffer.from(hash,'hex')))return reply({},403)
   }
   const record=await store().getWithMetadata('responses',{type:'json'})
   const rows=Object.values(record?.data||{}).map(({by,count,text,time})=>({by,count,text,time}))
   return reply({rows:rows.sort((a,b)=>b.time-a.time)})
  }
  if(action==='manage')return await registry(store,body)
  if(typeof token!=='string'||!['gift','summary','submit','wishlist','purchase'].includes(action))return reply({},400)
  if(action==='submit'&&(![0,1,2].includes(count)||typeof text!=='string'||text.length>500))return reply({},400)
  const verified=await lookupGuest({method:'GET'},{params:{token}},action==='gift')
  if(!verified.ok)return verified
  const {name,quota,account,legacy}=await verified.json()
  const db=store()
  if(action==='gift'){
   const wulan=process.env.BCA_WULAN?.trim()
   const ardi=process.env.BCA_ARDI?.trim()
   if(legacy && wulan===undefined && ardi===undefined){
    const accounts=await db.get('gift',{type:'json'})
    return accounts?reply({accounts}):reply({},503)
   }
   const number=account==='WULAN'?wulan:account==='ARDI'?ardi:null
   if(!number || !/^[0-9]{10}$/.test(number) || wulan===ardi)return reply({accounts:[]})
   const holder=account==='WULAN'?'Diah Eka Wulandari':'Ardi Dwi Passusanto'
   return reply({accounts:[{holder,number}]})
  }
  const id=createHmac('sha256',process.env.GUEST_SCRIPT_SECRET).update(token).digest('hex')
  if(action==='wishlist'||action==='purchase')return await registry(store,body,id)
  for(let attempt=0;attempt<5;attempt++){
   const old=await db.getWithMetadata('responses',{type:'json'})
   const rows=old?.data||{}
   // Retire only the single pre-deployment test message. Preserve attendance and timestamp.
   if(action==='summary' && old?.etag){
    const matches=Object.values(rows).filter(r=>r.text && r.time<=Date.UTC(2026,11,31,6,34,14)
     && createHash('sha256').update(r.by+'\n'+r.text).digest('hex')==='81b39ca7b9c33b7ca8a5ddd1d07601388a15c23d47e470ba8a89230991b517d5')
    if(matches.length===1){
     matches[0].text=''
     if(!(await db.setJSON('responses',rows,{onlyIfMatch:old.etag})).modified)continue
    }
   }
   if(action==='submit'){
    if(!Number.isInteger(count)||count<0||count>quota||typeof text!=='string'||text.length>500)return reply({},400)
    rows[id]={by:name,count,text:text.trim()||rows[id]?.text||'',time:Date.now()}
    const result=await db.setJSON('responses',rows,old?{onlyIfMatch:old.etag}:{onlyIfNew:true})
    if(!result.modified)continue
   }
   const list=Object.values(rows)
   return reply({mine:rows[id]?.count??null,
    wishes:list.filter(r=>r.text&&!(r.by?.trim().toUpperCase()==='TEST ICT'&&r.text.trim()==='May every trip give you stories that still make you laugh years later.')).sort((a,b)=>b.time-a.time).map(({by,text})=>({by,text}))})
  }
  return reply({},409)
 }catch{return reply({},503)}
}
