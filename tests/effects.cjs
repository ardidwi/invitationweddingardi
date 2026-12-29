const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs')
const script=fs.readFileSync('dist/party.js','utf8')
const nodes={},$=id=>nodes[id]??={style:{},setPointerCapture(){},getBoundingClientRect:()=>({left:0,width:300}),nextElementSibling:{},classList:{add(){}},scrollIntoView(){}}
let cuts=0
const drag={$,sheetLink:false,reduce:true,audio:{paused:false},manuallyPaused:false,window:{inviteInk:{snip(){cuts++}}}}
vm.runInNewContext(script.slice(script.indexOf('let cutting='),script.indexOf('let page=0')),drag)
const strip=$('strip')
function slide(to){
 const e={pointerId:1,button:0,clientX:20}
 strip.onpointerdown(e)
 for(let x=21;x<=to;x++)strip.onpointermove({...e,clientX:x})
 strip.onpointerup(e)
 strip.onclick({detail:1})
}
$('inside').hidden=true
slide(140)
assert(cuts>1 && cuts<6)
assert($('inside').hidden)
const prior=cuts
drag.audio.paused=true
slide(295)
assert.equal(cuts,prior)
assert(!$('inside').hidden)
const levels=[]
let connections=0,starts=0
const audio={paused:false}
const ctxMock={state:'running',sampleRate:44100,currentTime:1,createGain:()=>({gain:{cancelScheduledValues(){},setTargetAtTime(v){levels.push(v)}},connect(){}}),createMediaElementSource(){connections++;return {connect(){}}},createBuffer:(c,n,r)=>({duration:n/r,getChannelData:()=>new Float32Array(n)}),createBufferSource:()=>({start(){starts++},stop(){},disconnect(){},connect(node){return node}}),createBiquadFilter:()=>({frequency:{},Q:{},connect(){}})}
const ink=fs.readFileSync('dist/ink.js','utf8'),test={window:{AudioContext:function(){return ctxMock}},document:{},motion:{matches:false},audio,setTimeout:f=>f()}
vm.runInNewContext(ink.slice(ink.indexOf('let ctx, source'),ink.indexOf('function draw(')),test)
test.snip();test.snip()
test.scratch([{start:100,ms:400}])
assert.equal(connections,1)
assert.equal(starts,2)
assert.deepEqual(levels,[.34,.58,.58,.32,.58])
assert(!audio.paused)
console.log('Partial drag, mute, snip throttle and continuous music gain checks passed')
const wheel={window:{inviteInk:{wheelSound:test.wheelSound}},reduce:false,$}
vm.runInNewContext(script.slice(script.indexOf('let wheelRotation'),script.indexOf('marks.forEach((m,i)=>{const n='))+
 script.slice(script.indexOf('function updateWheel('),script.indexOf('function spinWheel(')),wheel)
for(const angle of [12,46,48,40])wheel.updateWheel(angle)
assert.equal(starts,4)
test.wheelSound('result')
assert.equal(starts,5)
audio.paused=true
test.wheelSound('result')
wheel.updateWheel(90)
assert.equal(starts,5)
test.stop()
