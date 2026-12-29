import assert from 'node:assert/strict'
import vm from 'node:vm'
import {readFileSync} from 'node:fs'
import guest,{lookupGuest} from '../netlify/functions/guest.mjs'
const token='g_'+'1'.repeat(32),other='g_'+'2'.repeat(32)
const rows=[['Nama','Bahasa','Kuota','Aktif','Kode','Link'],['Keluarga Contoh','ID',2,true,token,''],['Other','EN',1,false,other,'']]
const secret='test'.repeat(10)
const sheet={getDataRange:()=>({getValues:()=>rows})}
const book={getSheetByName:()=>sheet}
const context=vm.createContext({
 PropertiesService:{getScriptProperties:()=>({getProperty:key=>key==='GUEST_SCRIPT_SECRET'?secret:'book'})},
 SpreadsheetApp:{openById:()=>book},
 ContentService:{MimeType:{JSON:'JSON'},createTextOutput:value=>({setMimeType:()=>value})}
})
vm.runInContext(readFileSync('sheets/Code.gs','utf8'),context)
const lookup=(key=token,method='GET')=>guest({method},{params:{token:key}})
process.env.GUEST_SCRIPT_URL='https://script.google.com/macros/s/test/exec'
delete process.env.GUEST_SCRIPT_SECRET
assert.equal((await lookup()).status,503)
process.env.GUEST_SCRIPT_SECRET=secret
global.fetch=async (url,{body})=>new Response(context.doPost({postData:{contents:body}}))
assert.equal((await lookup('plain-name')).status,404)
assert.equal((await lookup(token,'POST')).status,405)
assert.equal((await lookup(other)).status,404)
assert.equal((await lookup('g_'+'3'.repeat(32))).status,404)
const r=await lookup()
assert.equal(r.status,200)
assert.equal(r.headers.get('cache-control'),'private, no-store')
assert.deepEqual(await r.json(),{name:'Keluarga Contoh',lang:'id',quota:2})
rows[0].push('Catatan','Rekening')
rows[1].push('other',' ardi ')
assert.deepEqual(await (await lookupGuest({method:'GET'},{params:{token}},true)).json(),{account:'ARDI'})
assert.deepEqual(await (await lookup()).json(),{name:'Keluarga Contoh',lang:'id',quota:2})
rows[1][0]='Updated'
assert.equal((await (await lookup()).json()).name,'Updated')
rows.push(rows[1])
assert.equal((await lookup()).status,404)
rows.pop()
process.env.GUEST_SCRIPT_SECRET='x'.repeat(40)
assert.equal((await lookup()).status,503)
global.fetch=async()=>{throw Error()}
assert.equal((await lookup()).status,503)
console.log('Mock Sheet lookup passed: matching, updates, disabled, missing, duplicate, method, auth and outages')
