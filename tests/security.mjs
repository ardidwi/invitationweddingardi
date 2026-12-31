import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {handle} from '../netlify/functions/invitation.mjs'
const read=p=>readFileSync('dist/'+p,'utf8')
const headers=read('_headers')
for(const h of ["frame-ancestors 'none'","object-src 'none'",'Referrer-Policy: no-referrer','X-Content-Type-Options: nosniff'])assert(headers.includes(h))
for(const path of ['index','kelola/index','kirim/index','kirim/rekap/index']){
 const html=read(path+'.html')
 for(const [,code] of html.matchAll(/<script>([\s\S]*?)<\/script>/g)){
  assert(headers.includes('sha256-'+createHash('sha256').update(code).digest('base64')))
 }
 assert(!html.includes('/api/guest/'))
}
const post=(body,headers={})=>handle(new Request('https://example.org/api/invitation',{
 method:'POST',headers:{'content-type':'application/json',...headers},body
}),()=>{throw Error('unexpected database access')})
assert.equal((await post('{}',{origin:'https://other.example'})).status,403)
assert.equal((await post('{}',{'sec-fetch-site':'cross-site'})).status,403)
assert.equal((await post('x'.repeat(17000))).status,413)
for(const invalid of ['null','[]','{','{"action":"submit","count":-1,"token":"test"}'])assert.equal((await post(invalid)).status,400)
process.env.GUEST_SCRIPT_SECRET='x'.repeat(40)
process.env.GUEST_SCRIPT_URL='https://script.google.com/macros/s/test/exec'
global.fetch=async()=>Response.json({name:'Example',lang:'en',quota:1,account:'ARDI'})
const res=await post(JSON.stringify({action:'lookup',token:'g_'+'a'.repeat(32)}),{origin:'https://example.org'})
assert.equal(res.status,200)
assert.deepEqual(await res.json(),{name:'Example',lang:'en',quota:1})
assert.match(res.headers.get('cache-control'),/no-store/)
console.log('Request limits, origin, lookup privacy and CSP checks passed')
