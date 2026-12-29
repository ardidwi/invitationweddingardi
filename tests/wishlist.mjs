import {handle} from '../netlify/functions/invitation.mjs'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
const key=process.env.WISHLIST_ADMIN_KEY='x'.repeat(32)
process.env.GUEST_SCRIPT_SECRET='y'.repeat(36)
process.env.GUEST_SCRIPT_URL='https://script.google.com/macros/s/test/exec'
global.fetch=async(url,req)=>url.includes('script.google')?Response.json(JSON.parse(req.body).token.endsWith('0')?{error:'not_found'}:{name:'Guest',quota:1,lang:'id'}):url.includes('s.shopee')?Response.redirect('https://shopee.co.id/product/111/222'):new Response('<meta property="og:image" content="https://down-id.img.susercontent.com/file/test"><meta property="og:title" content="Test">')
let db=null
const store=()=>({getWithMetadata:()=>structuredClone(db),setJSON:(k,data,opts)=>{
 assert.equal(k,'registry-v1')
 if(db?opts.onlyIfMatch!==db.etag:!opts.onlyIfNew)return {modified:false}
 db={data,etag:String(1+Number(db?.etag||0))}
 return {modified:true}
}})
const send=(digit,action,fields={})=>handle(new Request('https://example.org',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token:'g_'+digit.repeat(32),action,...fields})}),store)
assert.equal((await send('0','wishlist')).status,404)
assert.equal((await send('1','manage')).status,403)
delete process.env.WISHLIST_ADMIN_KEY
assert.equal((await send('1','manage')).status,503)
process.env.WISHLIST_ADMIN_KEY=key
process.env.WISHLIST_ADDRESS='INITIAL'
assert.equal((await (await send('1','wishlist')).json()).address,'INITIAL')
await send('1','manage',{key,save:true,address:'TEST'})
const {items,address}=await (await send('1','wishlist')).json()
assert.equal(address,'TEST')
assert.equal(new Set(items.map(x=>x.id)).size,26)
assert.equal(items[6].url,"https://s.shopee.co.id/6L79ccg1Si")
assert.equal(items[7].id,"43533070572")
for(const x of items)assert(existsSync('dist'+x.image))
assert.equal(items.find(x=>x.id==="7417068283").url,"https://id.shp.ee/hYw84QLN")
const item=items[0].id
assert.equal((await send('0','purchase',{item})).status,404)
assert.deepEqual((await Promise.all(['1','2'].map(d=>send(d,'purchase',{item})))).map(r=>r.status).sort(),[200,409])
assert.equal((await (await send('2','wishlist')).json()).items[0].url,null)
const add=await (await send('1','manage',{key,preview:'https://s.shopee.co.id/test'})).json()
assert.equal((await send('1','manage',{key,save:true,address:'TEST',add,reset:item})).status,200)
const updated=await (await send('2','wishlist')).json()
assert.equal(updated.items.length,27)
assert.equal(updated.items[0].url,items[0].url)
console.log('Wishlist access, media, concurrency, updates and reset passed')
