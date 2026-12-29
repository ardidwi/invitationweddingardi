import vm from 'node:vm'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const src=readFileSync('dist/kirim/index.html','utf8').split('<script>')[1].split('</script>')[0]
const nodes={},origin='https://adwpwedding.netlify.app'
vm.runInNewContext(src,{location:{origin},URL,document:{getElementById:id=>nodes[id]??={}},fetch:()=>new Promise(()=>{})})
for(const lang of ['ID','EN']){
 nodes.lang.value=lang
 for(const path of ['/undangan#g_'+'1'.repeat(32),'/to/g_'+'2'.repeat(32)+'?card=3']){
  nodes.link.value=origin+path;nodes.link.oninput()
  assert(nodes.caption.value.endsWith(origin+path))
 }
 for(const v of ['https://example.com/to/g_'+'1'.repeat(32),origin+'/undangan','']){
  nodes.link.value=v;nodes.link.oninput();assert(nodes.output.hidden);assert(!nodes.caption.value)
 }
}
console.log('Caption and private URL tests passed')
