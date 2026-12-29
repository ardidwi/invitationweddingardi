import {getStore} from '@netlify/blobs'
import {createHash} from 'node:crypto'
export default async request=>{
 if(request.method!=='POST'||new URL(request.url).hostname!=='adwpwedding.netlify.app')return new Response(null,{status:404})
 const raw=await request.text()
 if(createHash('sha256').update(raw).digest('hex')!=='a08ac2c32d1a9ac6386207ff583d50c04dc87088c6f716403eae1a3188d7b5f0')return new Response(null,{status:403})
 const db=getStore({name:'adwp-private',consistency:'strong'})
 await db.setJSON('gift',JSON.parse(raw).accounts,{onlyIfNew:true})
 const ok=JSON.stringify(await db.get('gift',{type:'json'}))===JSON.stringify(JSON.parse(raw).accounts)
 return new Response(null,{status:ok?204:409})
}
