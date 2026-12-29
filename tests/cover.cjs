const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs')
const script=fs.readFileSync('dist/party.js','utf8')
const run=async()=>{
 let fail=false
 const base={naturalWidth:500,decode:async()=>{if(fail)throw Error()}},top={...base,style:{opacity:'0'}}
 const photo={children:[base,top]}
 const context={document:{hidden:false},reduce:true,$:id=>id==='photo'?photo:{hidden:false}}
 vm.runInNewContext(script.slice(script.indexOf('const imagePath='),script.indexOf("$('photo').onclick")),context)
 await context.advance()
 assert.equal(top.style.opacity,'1')
 const visible=top.src
 fail=true
 await context.advance()
 assert.equal(top.style.opacity,'1')
 assert.equal(top.src,visible)
 fail=false
 await Promise.all([context.advance(),context.advance()])
 assert.equal(top.style.opacity,'0')
 assert.match(base.src,/9736.webp$/)
 console.log('Cover decode failure and repeated taps passed')
}
run().catch(e=>{console.error(e);process.exitCode=1})
