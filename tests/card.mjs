import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import card from '../netlify/edge-functions/invite-card.js'
const html=readFileSync('dist/index.html','utf8')
const origin='https://adwpwedding.netlify.app'
const token='g_'+'0'.repeat(32)
for(const path of ['/to/'+token, '/to/Example?lang=en','/to/Example?card=2','/to/'+token+'?card=3']){
 const res=await card(new Request(origin+path),{next:async()=>new Response(html,{headers:{'content-type':'text/html; charset=utf-8'}})})
 const head=(await res.text()).split('</head>')[0]
 for(const field of ['title','url','description','image','type'])assert.equal(head.split('property="og:'+field+'"').length,2)
 assert(head.includes('property="og:url" content="'+origin+path.replace('?card=2','')+'"'))
 assert.equal(res.headers.get('cache-control'),'private, no-store')
}
console.log('Guest card checks passed')
