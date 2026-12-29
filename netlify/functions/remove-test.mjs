import {getStore} from '@netlify/blobs'
import {createHash} from 'node:crypto'
export default async req=>{
 if(req.method!=='POST'||createHash('sha256').update(await req.text()).digest('hex')!=='3886e6c22673b905603ee14fbe076fed4439f0f102a67dbd21c2aa2bbf5abeb4')return new Response(null,{status:404})
 const db=getStore({name:'adwp-private',consistency:'strong'})
 const old=await db.getWithMetadata('responses',{type:'json'})
 const matches=Object.values(old?.data||{}).filter(r=>r.by.trim().toUpperCase()==='TEST ICT' && r.text.trim()==='May every trip give you stories that still make you laugh years later.')
 if(matches.length!==1)return Response.json({matches:matches.length})
 const row=matches[0],key=Object.keys(old.data).find(k=>old.data[k]===row)
 row.text=''
 const write=await db.setJSON('responses',old.data,{onlyIfMatch:old.etag})
 if(!write.modified)return new Response(null,{status:409})
 const saved=await db.get('responses',{type:'json'})
 return Response.json({removed:saved[key]?.text==='',rsvpKept:saved[key]?.count===row.count})
}
