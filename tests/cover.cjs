const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs')
const script=fs.readFileSync('dist/party.js','utf8')
const run=async()=>{
 let fail=false
 class Image{
  naturalWidth=500
  async decode(){if(fail)throw Error()}
  replaceWith(next){assert.equal(photo.firstElementChild,this);photo.firstElementChild=next}
 }
 const photo={firstElementChild:new Image()}
 const context={Image,document:{hidden:false},reduce:false,$:id=>id==='photo'?photo:{hidden:false}}
 vm.runInNewContext(script.slice(script.indexOf('const imagePath='),script.indexOf("$('photo').onclick")),context)
 await context.advance()
 const visible=photo.firstElementChild
 assert.match(visible.src,/2540309.webp$/)
 fail=true
 await context.advance()
 assert.equal(photo.firstElementChild,visible)
 fail=false
 await Promise.all([context.advance(),context.advance()])
 assert.match(photo.firstElementChild.src,/9736.webp$/)
 console.log('Cover decode failure and repeated taps passed')
}
run().catch(e=>{console.error(e);process.exitCode=1})
