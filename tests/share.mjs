import vm from 'node:vm'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const src=readFileSync('dist/kirim/index.html','utf8').split('<script>')[1].split('</script>')[0]
const nodes={},origin='https://adwpwedding.netlify.app',requests=[]
const fetch=(url,opt)=>new Promise(resolve=>{if(url.startsWith('/api/'))requests.push({url,opt,resolve})})
vm.runInNewContext(src,{location:{origin},URL,document:{getElementById:id=>nodes[id]??={}},fetch,AbortController,setTimeout,clearTimeout})
const paste=value=>{nodes.link.value=value;return nodes.link.oninput()}
const a='g_'+'1'.repeat(32),b='g_'+'2'.repeat(32)
const old=origin+'/to/'+a+'?card=3',fresh=origin+'/undangan#'+b
const first=paste(old),second=paste(fresh)
assert(requests[0].opt.signal.aborted)
assert.equal(requests[1].url,'/api/invitation')
assert.deepEqual(JSON.parse(requests[1].opt.body),{action:'lookup',token:b})
requests[1].resolve(Response.json({name:'Sam & Jo',lang:'en'}));await second
requests[0].resolve(Response.json({name:'Other',lang:'id'}));await first
assert(nodes.caption.value.startsWith('Dear *Sam & Jo*,'))
assert(nodes.caption.value.endsWith(fresh))
nodes.lang.value='ID';nodes.lang.onchange()
assert(nodes.caption.value.startsWith('Yth. *Sam & Jo*,'))
const third=paste(old)
assert(nodes.output.hidden&&!nodes.caption.value)
requests.at(-1).resolve(Response.json({name:'Keluarga Contoh',lang:'id'}));await third
assert(nodes.caption.value.startsWith('Yth. *Keluarga Contoh*,')&&nodes.caption.value.endsWith(old))
for(const status of [404,503]){
 const check=paste(fresh);requests.at(-1).resolve(new Response(null,{status}));await check
 assert(nodes.output.hidden&&!nodes.caption.value)
 assert.equal(nodes.retry.hidden,status===404)
}
for(const v of ['https://example.com/to/'+a,origin+'/undangan','']){
 await paste(v);assert(nodes.output.hidden&&!nodes.caption.value)
}
assert.equal(requests.length,5)
console.log('Personal captions, languages, stale responses, failed and invalid links passed')
