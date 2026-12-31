import {products} from './catalog.mjs'
import {timingSafeEqual,createHash} from 'node:crypto'
const digest=s=>createHash('sha256').update(s).digest()
const key='registry-v1'
const reply=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Cross-Origin-Resource-Policy':'same-origin'}})
const invalid=()=>reply({},400)
const imageOk=s=>/^https:\/\/[a-z0-9.-]+\.susercontent\.com\/file\/[\w-]+(?:_tn)?$/i.test(s)
async function preview(link){
 if(typeof link!=='string'||link.length>2048)throw Error()
 const url=new URL(link)
 if(url.protocol!=='https:'||!['s.shopee.co.id','id.shp.ee','shopee.co.id'].includes(url.host)||url.username||url.password)throw Error()
 const result=await fetch(url.href,{redirect:'manual',signal:AbortSignal.timeout(4500)})
 const target=new URL(result.headers.get('location')||url.href,url)
 if(target.origin!=='https://shopee.co.id'||target.username||target.password)throw Error()
 const pair=target.pathname.match(/\/(?:product|opaanlp)\/(\d+)\/(\d+)/)||target.pathname.match(/-i\.(\d+)\.(\d+)/)
 if(!pair)throw Error()
 const clean='https://shopee.co.id/product/'+pair[1]+'/'+pair[2]
 let html=''
 try{const page=await fetch(clean,{redirect:'error',signal:AbortSignal.timeout(5000),headers:{Accept:'text/html'}})
 html=await page.text()}catch{}
 const image=html.match(/property="og:image" content="([^"]+)"/i)?.[1]||''
 const name=html.match(/property="og:title" content="([^"]+)"/i)?.[1]?.replace(/^Jual | \| Shopee Indonesia$/g,'').slice(0,96)||''
 return {id:pair[2],url:link,name,image:imageOk(image)?image:''}
}
export async function registry(store,body,owner){
 const admin=body.action==='manage'
 if(admin){
  const secret=process.env.WISHLIST_ADMIN_KEY
  if(!secret||secret.length<24)return reply({error:'admin_unconfigured'},503)
  if(typeof body.key!=='string'||!timingSafeEqual(digest(secret),digest(body.key)))return reply({},403)
  if(body.preview){try{return reply(await preview(body.preview))}catch{return invalid()}}
 }else if(!owner)return reply({},403)
 const db=store()
 for(let i=0;i<5;i++){
  const old=await db.getWithMetadata(key,{type:'json'})
  const state=old?.data||{address:process.env.WISHLIST_ADDRESS||'',extra:[],claims:{}}
  const items=[...products,...state.extra.filter(x=>!products.some(p=>p.id===x.id))]
  if(admin && body.save){
   if(typeof body.address!=='string'||body.address.length>700)return invalid()
   state.address=body.address.trim()
   if(body.add){
    const {name,image,url}=body.add
    if(typeof name!=='string'||!name.trim()||name.length>140||typeof image!=='string'||!imageOk(image))return invalid()
    let item
    try{item=await preview(url)}catch{return invalid()}
    if(items.some(x=>x.id===item.id)||items.length>=100)return reply({},409)
    state.extra.push({...item,name:name.trim(),image})
   }
   if(body.reset){
    if(!items.some(x=>x.id===body.reset))return invalid()
    delete state.claims[body.reset]
   }
  }else if(body.action==='purchase'){
   if(!items.some(x=>x.id===body.item))return invalid()
   if(state.claims[body.item])return reply({},409)
   state.claims[body.item]=owner
  }else{
   return reply({address:state.address,items:items.map(x=>({...x,url:state.claims[x.id]?null:x.url,purchased:!!state.claims[x.id]}))})
  }
  const result=await db.setJSON(key,state,old?{onlyIfMatch:old.etag}:{onlyIfNew:true})
  if(result.modified)return reply({ok:true})
 }
 return reply({},409)
}
