const vm=require('node:vm'),assert=require('node:assert/strict'),fs=require('node:fs')
const source=fs.readFileSync('dist/party.js','utf8')
let calls=0,expire
const state={sheetLink:false,main:{hidden:false},document:{hidden:false},guestState:'ready',opened:false,
 setTimeout(fn,ms){assert.equal(ms,90000);expire=fn},clearTimeout(){},
 api(action){assert.equal(action,'gift');calls++;return calls===2?Promise.reject(Error()):Promise.resolve({accounts:[]})}}
vm.runInNewContext(source.slice(source.indexOf('let giftRequest='),source.indexOf('async function loadGift')),state)
async function test(){
 state.prepareGift()
 state.sheetLink=true
 state.guestState='invalid'
 state.prepareGift()
 assert.equal(calls,0)
 state.guestState='ready'
 state.prepareGift()
 const pending=state.requestGift()
 assert.equal(pending,state.requestGift())
 await pending
 assert.equal(pending,state.requestGift())
 assert.equal(calls,1)
 expire()
 await assert.rejects(state.requestGift())
 await state.requestGift()
 assert.equal(calls,3)
 state.discardGift()
 state.opened=true
 state.prepareGift()
 assert.equal(calls,3)
 console.log('Gift prefetch, expiry, retry and deduplication passed')
}
test().catch(err=>{console.error(err);process.exitCode=1})
