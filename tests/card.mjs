import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
const read=p=>readFileSync(p,'utf8')
const html=read('dist/index.html'),js=read('dist/party.js')
const head=html.slice(0,1024)
const shared='https://adwpwedding.netlify.app/undangan'
for(const field of ['title','url','description','image','type'])assert.equal(head.split('property="og:'+field+'"').length,2)
assert(head.includes('property="og:url" content="'+shared+'"'))
assert(read('sheets/Code.gs').includes(shared+"#'+key"))
const parse=js.slice(js.indexOf('const sharedPath'),js.indexOf('let guestState'))
for(const letter of ['a','b']){
 const token='g_'+letter.repeat(32)
 for(const href of [shared+'#'+token,shared+'?lang=en#'+token,'https://adwpwedding.netlify.app/to/'+token+'?card=3','https://adwpwedding.netlify.app/to/'+token]){
  const location=new URL(href)
  const value=vm.runInNewContext(parse+';sheetLink && guestKey',{location,window:{addEventListener(){}}})
  assert.equal(value,token)
  if(location.hash){location.hash='';assert(!location.href.includes(token))}
 }
}
assert(!vm.runInNewContext(parse+';sheetLink',{location:new URL(shared),window:{addEventListener(){}}}))
console.log('Shared static card, distinct guest codes and legacy links passed')
