import assert from 'node:assert/strict'
import {handle} from '../netlify/functions/invitation.mjs'
process.env.GUEST_SCRIPT_SECRET='test'.repeat(10)
process.env.GUEST_SCRIPT_URL='https://script.google.com/macros/s/test/exec'
global.fetch=async(_,req)=>Response.json(JSON.parse(req.body).token.endsWith('0')?{error:'not_found'}:{name:'Test',lang:'id',quota:2})
let record=null
const store=()=>({get:()=>['example'],getWithMetadata:()=>structuredClone(record),setJSON:(_,data)=>{record={data,etag:'version'};return {modified:true}}})
const send=(key,action,count,text='')=>handle(new Request('https://example.com',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token:'g_'+key.repeat(32),action,count,text})}),store)
assert.equal((await send('0','gift')).status,404)
assert.equal((await send('0','submit',1)).status,404)
assert.equal((await send('1','submit',3)).status,400)
assert.deepEqual(await (await send('1','gift')).json(),{accounts:['example']})
await send('1','submit',1,'Hello')
await send('1','submit',2)
await send('2','submit',0)
assert.deepEqual(await (await send('2','summary')).json(),{mine:0,wishes:[{by:'Test',text:'Hello'}]})
assert.deepEqual(await (await send('1','submit',2)).json(),{mine:2,wishes:[{by:'Test',text:'Hello'}]})
assert.deepEqual(Object.values(record.data).map(row=>row.count).sort(),[0,2])
console.log('Private gifts, quota, RSVP replacement and private attendance passed')
process.env.BCA_WULAN='0123456789'
process.env.BCA_ARDI='9876543210'
const gifts=async()=> (await (await handle(new Request('https://example.com?account=ARDI',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token:'g_'+'1'.repeat(32),action:'gift',account:'ARDI'})}),store)).json()).accounts
assert.deepEqual(await gifts(),[])
let account='WULAN'
global.fetch=async()=>Response.json({name:'Test',lang:'id',quota:2,account})
assert.deepEqual(await gifts(),[{number:'0123456789',holder:'Diah Eka Wulandari'}])
account='ARDI'
assert.deepEqual(await gifts(),[{number:'9876543210',holder:'Ardi Dwi Passusanto'}])
for (account of ['BOTH','','INVALID',null]) assert.deepEqual(await gifts(),[])
account='ARDI'
process.env.BCA_ARDI=process.env.BCA_WULAN
assert.deepEqual(await gifts(),[])
delete process.env.BCA_ARDI
assert.deepEqual(await gifts(),[])
console.log('Private account selection, spoofed input, missing data and duplicates passed')

const report=key=>handle(new Request('https://example.com',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'report',key})}),store)
delete process.env.WISHLIST_ADMIN_KEY
assert.equal((await report('')).status,403)
process.env.WISHLIST_ADMIN_KEY='a'.repeat(30)
for(const key of [undefined,null,'wrong','g_'+'1'.repeat(32)]){
 const res=await report(key)
 assert.equal(res.status,403)
 assert.deepEqual(await res.json(),{})
}
const res=await report('a'.repeat(30))
assert.match(res.headers.get('cache-control'),/no-store/)
const {rows}=await res.json()
assert.equal(rows.length,2)
assert.equal(rows.find(r=>r.count===2).text,'Hello')
assert(rows.some(r=>r.count===0))
assert.deepEqual(Object.keys(rows[0]).sort(),['by','count','text','time'])
console.log('Admin-only RSVP report passed')
const accessStore=new Map()
const db=()=>({
 getWithMetadata:async k=>k==='responses'?record:accessStore.get(k),
 setJSON:async(k,data)=>{accessStore.set(k,{data});return {modified:true}}
})
const access=(action,body={})=>handle(new Request('https://example.com',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,...body})}),db)
assert.equal((await access('report',{pass:'x'.repeat(64)})).status,403)
assert.equal((await access('reportAccess',{key:'invalid'})).status,403)
const adminKey='a'.repeat(30)
const rotate=async()=> (await (await access('reportAccess',{operation:'rotate',key:adminKey})).json()).pass
const pass=await rotate()
assert.match(pass,/^[0-9a-f]{64}$/)
assert.equal((await access('report',{pass})).status,200)
assert.equal((await access('reportAccess',{operation:'rotate',pass})).status,403)
assert.equal((await access('manage',{key:pass})).status,403)
const newer=await rotate()
assert.equal((await access('report',{pass})).status,403)
assert.equal((await access('report',{pass:newer})).status,200)
await access('reportAccess',{operation:'revoke',key:adminKey})
assert.equal((await access('report',{pass:newer})).status,403)
assert.equal((await access('report',{key:adminKey})).status,200)
console.log('Report link rotation, scope and revocation passed')
