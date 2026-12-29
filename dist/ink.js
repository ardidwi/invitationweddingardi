;(() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const ns = 'http://www.w3.org/2000/svg'
  // Each curve is a pen stroke. Blank intervals lift the pencil off the page.
  const signature = [
    ['M7 49 C-1 12 48 1 37 29 C31 45 11 108 26 85 Q50 47 62 30 C53 60 49 99 65 78 C88 49 109 3 95 9 C84 15 81 57 104 60',590],
    ['M108 49 C92 76 92 90 106 79 Q116 70 123 53 C111 75 113 92 132 74 C153 56 176 6 161 13 C149 19 119 101 151 79 L164 65',450],
    ['M182 60 C178 42 148 78 162 82 Q170 85 185 55 C175 77 178 91 199 66 L207 54 L195 82 C202 72 222 43 222 58 C212 86 224 86 250 65',390],
    ['M88 156 C65 150 43 102 62 107 C78 112 33 139 42 153 Q57 169 85 129',280],
    ['M86 161 C111 132 156 62 152 93 L133 163 Q130 171 143 158',330],
    ['M89 140 Q122 129 170 128',135],
    ['M150 151 Q165 126 158 126 Q151 127 156 133 Q163 137 180 126 Q168 144 188 140',195],
    ['M205 134 C200 117 173 152 186 154 Q201 159 229 87 C221 100 184 187 224 144 L234 129 C219 159 235 160 259 138',380],
    ['M240 114 l1 -2',45],
    ['M62 182 Q160 158 260 171 Q241 170 220 176',300]
  ]
  const sketches = [
    ['.mast h1','M12 76 Q109 61 231 77 Q154 73 100 84',460,'swash'],
    ['#event h2','M188 15 C83 -4 4 23 6 54 C8 104 242 97 244 45 C246 11 137 1 70 19',950,'loop'],
    ['#album h2','M9 84 Q96 71 239 79 Q175 80 124 89',580,'swash'],
    ['#rsvp h2','M8 81 Q77 74 186 80 C234 84 225 50 214 67 C210 50 191 61 216 81 Q226 89 243 81',750,'swash']
  ]
  let ctx, source
  // iOS can ignore HTMLMediaElement.volume. Keep the song on its own gain.
  let musicGain,connected=false,restoreAt=0
  function unlock(){
    try{
      ctx ||= new (window.AudioContext||window.webkitAudioContext)()
      if(ctx.state!=='running')ctx.resume().catch(()=>{})
    }catch{return}
  }
  function mix(level,seconds){
    if(!ctx||ctx.state!=='running')return
    if(!connected){
      connected=true
      try{
        const bus=ctx.createGain()
        bus.gain.value=.58
        bus.connect(ctx.destination)
        ctx.createMediaElementSource(audio).connect(bus)
        musicGain=bus.gain
        audio.volume=1
      }catch{return}
    }
    if(!musicGain)return
    const now=ctx.currentTime
    restoreAt=Math.max(restoreAt,now+seconds)
    musicGain.cancelScheduledValues(now)
    musicGain.setTargetAtTime(level,now,.024)
    musicGain.setTargetAtTime(.58,restoreAt,.12)
  }
  let lastSnip=-Infinity,cutSource
  function snip(){
    if(document.hidden||audio.paused)return
    try{
      unlock()
      const now=ctx.currentTime
      if(now-lastSnip<.115)return
      lastSnip=now
      // Sliding blades, then a short metal click when their tips meet.
      const rate=ctx.sampleRate, buf=ctx.createBuffer(1,Math.ceil(rate*.11),rate)
      const samples=buf.getChannelData(0)
      let prev=0
      for(let i=0;i<samples.length;i++){
        const t=i/rate,noise=Math.random()*2-1,d=t-.069
        const slide=Math.sin(Math.PI*Math.min(1,t/.074))*(.1+t*2)
        const click=d<0?0:Math.exp(-d*135)*(.24*noise+.075*Math.sin(2*Math.PI*3050*d)+.11*Math.sin(2*Math.PI*1580*d))
        samples[i]=(noise-prev)*slide+click
        prev=noise
      }
      cutSource=ctx.createBufferSource()
      cutSource.buffer=buf
      const filter=ctx.createBiquadFilter()
      filter.type='lowpass';filter.frequency.value=6300
      cutSource.connect(filter).connect(ctx.destination)
      cutSource.start()
      mix(.34,.14)
    }catch{/* Gift opening remains available with audio disabled. */}
  }
  const wheelBuffers=new Map(),playing=new Set()
  function wheelSound(kind){
    if(document.hidden||audio.paused||audio.muted)return
    try{
      unlock()
      if(!ctx)return
      if(!wheelBuffers.has(kind)){
        const bell=kind==='result',rate=ctx.sampleRate
        const buf=ctx.createBuffer(1,Math.ceil(rate*(bell ? .86 : .04)),rate)
        const samples=buf.getChannelData(0)
        for(let i=0;i<samples.length;i++){
          const t=i/rate,w=2*Math.PI*t
          // A glass bell with inharmonic overtones, or a short wooden click.
          samples[i]=bell
            ? Math.min(1,t/.006)*Math.exp(-6*t)*(.17*Math.sin(932*w)+.08*Math.sin(2447*w)+.04*Math.sin(3850*w))
            : Math.exp(-155*t)*(.22*Math.sin(1160*w)+.12*Math.sin(2140*w)+.08*(Math.random()*2-1))
        }
        wheelBuffers.set(kind,buf)
      }
      const node=ctx.createBufferSource()
      node.buffer=wheelBuffers.get(kind)
      node.connect(ctx.destination)
      node.onended=()=>{playing.delete(node);node.disconnect()}
      node.start()
      playing.add(node)
    }catch{/* The wheel also works without Web Audio. */}
  }
  function stop(){
    for(const node of playing){node.stop();node.disconnect()}
    playing.clear()
    restoreAt=0
    if(musicGain){
      musicGain.cancelScheduledValues(ctx.currentTime)
      musicGain.setTargetAtTime(.58,ctx.currentTime,.05)
    }
    if(cutSource){cutSource.stop();cutSource.disconnect();cutSource=null}
    if(source){source.stop();source.disconnect();source=null}
  }
  function scratch(strokes){
    if (!ctx || motion.matches || document.hidden) return
    stop()
    const rate=ctx.sampleRate, last=strokes.at(-1)
    const buf=ctx.createBuffer(1,Math.ceil(rate*(last.start+last.ms)/1000),rate)
    const out=buf.getChannelData(0)
    for (const {start,ms} of strokes) {
      const first=Math.floor(rate*start/1000), length=Math.floor(rate*ms/1000)
      let previous=0, smooth=0
      for(let i=0;i<length;i++){
        const t=i/rate, n=Math.random()*2-1
        const pressure=Math.min(1,i/(rate*.014),(length-i)/(rate*.022))
        const speed=.25+.75*Math.pow(Math.sin(t*29+Math.sin(t*15)),2)
        smooth+=.42*(n-smooth)
        out[first+i]=(smooth-previous)*pressure*speed*.22
        previous=smooth
      }
    }
    source=ctx.createBufferSource()
    source.buffer=buf
    const filter=ctx.createBiquadFilter()
    filter.type='bandpass';filter.frequency.value=2800;filter.Q.value=.72
    source.connect(filter).connect(ctx.destination)
    source.start()
    const activeSource=source
    setTimeout(()=>{
      if(source===activeSource && !audio.paused)mix(.32,buf.duration-strokes[0].start/1000+.06)
    },Math.max(0,strokes[0].start-60))
  }
  function draw(host,lines,style,delay=0){
    const svg=document.createElementNS(ns,'svg')
    svg.setAttribute('viewBox',style==='signature'?'0 0 270 192':'0 0 250 100')
    svg.setAttribute('aria-hidden','true')
    svg.setAttribute('class','ink '+style)
    if(style!=='signature')svg.setAttribute('preserveAspectRatio','none')
    let start=delay
    const strokes=lines.map(([d,ms])=>{
      const path=document.createElementNS(ns,'path')
      path.setAttribute('d',d);path.setAttribute('pathLength','1')
      svg.append(path)
      const line={path,start,ms};start+=ms+44
      return line
    })
    host.append(svg)
    return sound=>{
      if(motion.matches)return
      for(const {path,start,ms} of strokes){
        path.getAnimations().forEach(a=>a.cancel())
        path.animate([{strokeDashoffset:'1'},{strokeDashoffset:'0'}],
          {duration:ms,delay:start,fill:'backwards',easing:'cubic-bezier(.28,.15,.58,.94)'})
      }
      if(sound)scratch(strokes)
    }
  }
  const heading=document.querySelector('.spread h2')
  const runs=new Map()
  const begin=draw(heading,signature,'signature',460)
  heading.setAttribute('aria-label','Wulan & Ardi')
  heading.classList.add('signed')
  for(const [selector,d,ms,style] of sketches){
    const h=document.querySelector(selector)
    const frame=document.createElement('div')
    frame.className='ink-frame'
    h.before(frame);frame.append(h)
    runs.set(frame,draw(frame,[[d,ms]],style,selector.startsWith('.mast')?650:320))
  }
  const audio=document.getElementById('audio')
  const watch=new IntersectionObserver(entries=>{
    for(const e of entries)if(e.isIntersecting && e.intersectionRatio>=.7){
      watch.unobserve(e.target)
      runs.get(e.target)(!audio.paused && !e.target.closest('#cover'))
    }
  },{threshold:[.7]})
  runs.forEach((_,node)=>watch.observe(node))
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
  audio.addEventListener('pause',stop)
  window.inviteInk={stop,snip,wheelSound,unlock,open(sound){
    if(sound)unlock()
    begin(sound)
  }}
})()
