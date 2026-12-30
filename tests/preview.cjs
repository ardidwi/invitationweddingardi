const fs=require('fs'),assert=require('assert/strict'),vm=require('vm')
const read=x=>fs.readFileSync('dist/'+x,'utf8'),s=read('party.js'),h=read('index.html')
for(const [,path] of h.matchAll(/(?:src|href)="([\w.-]+\.(?:js|css|webp|jpg|png|mp3))/g))assert(fs.existsSync('dist/'+path),path)
for(const [,word] of h.matchAll(/data-t="([^"]+)"/g))assert.equal(word.split('|').length,2)
for(const [,id] of s.matchAll(/\$\('([\w-]+)'\)/g))assert(h.includes('id="'+id+'"')||id==='menuBtn',id)
const photos=s.match(/const photos='([^']+)'/)[1].split(' ')
assert.equal(new Set(photos).size,32)
for(const p of photos)assert(fs.existsSync('dist/album/VBH-'+p+'.webp'))
assert(h.includes('maxlength="500"'))
console.log('Assets, controls, translations and gallery passed')
const cal=s.split('\n').find(x=>x.trim().startsWith("$('cal').href="))
for(const en of [false,true]){
 const link={}
 vm.runInNewContext(cal,{URLSearchParams,$:()=>link,t:x=>x.split('|')[Number(en)],address:'Aroem'})
 const q=new URL(link.href).searchParams
 assert.equal(q.get('dates'),'20270124T010000Z/20270124T060000Z')
 assert.equal(q.get('ctz'),'Asia/Jakarta')
 assert(q.get('details').includes(en?'11:00 AM':'11.00'))
}
for(const start of ['<section id="album">','<dialog id="light">','<footer>']){
 const part=h.split(start)[1].split('</'+start.slice(1).split(/[ >]/)[0]+'>')[0]
 assert(part.includes('href="https://www.instagram.com/visualbyhati/" target="_blank" rel="noopener noreferrer"'))
 if(start.includes('album')){
  assert(part.includes('<h2 id="gallery" data-t="Galeri Kami|Our Gallery">Galeri Kami</h2>'))
  assert(part.includes('<strong data-t="Lihat galeri foto kami|See our photo gallery">Lihat galeri foto kami</strong>'))
  assert(part.includes('data-t="oleh|by"'))
 }else assert(part.includes('Foto oleh|Photography by'))
}
for(const id of ['spotLink','spotify']) assert(h.includes('id="'+id+'" href="https://open.spotify.com/playlist/69x8TXRhO6dpW94K0V97NE"'))
assert(h.includes('Wedding Playlist #ADWP'))
assert(s.includes("$('spotLink').onclick=$('spotify').onclick=pauseMusic"))
for(const value of ['08.00 WIB','11.00–13.00 WIB','Aroem Resto'])assert.equal(h.split('<section id="event"')[1].split('<dialog id="guide"')[0].split(value).length,2)
for(const blocked of [true,false]){
 const nodes={},$=id=>nodes[id]??={classList:{toggle(){}},setAttribute(){}}
 let calls=0
 const audio={paused:true,play(){calls++;if(blocked&&calls===1)return Promise.reject(Error('blocked'));this.paused=false;this.onplay();return Promise.resolve()},pause(){this.paused=true;this.onpause()}}
 const ctx={window:{},clearTimeout,guestState:"ready",audio,$,document:{addEventListener(){}},main:{},scrollTo(){},reduce:true,t:x=>x}
 vm.runInNewContext(s.slice(s.indexOf('audio.volume'),s.indexOf('audio.ontimeupdate'))+s.slice(s.indexOf("$('openInvite').onclick"),s.indexOf('function el(')),ctx)
 assert.equal(audio.paused,blocked)
 $('openInvite').onclick()
 assert(!audio.paused)
 assert.equal(calls,blocked?2:1)
 $('music').onclick()
 assert(audio.paused)
 $('openInvite').onclick()
 assert(audio.paused)
 $('music').onclick()
 assert(!audio.paused)
 $('spotify').onclick()
 assert(audio.paused)
}
console.log('Playback, blocked autoplay retry, pause and resume passed')

assert(!photos.includes('2540410') && !fs.existsSync('dist/album/VBH-2540410.webp'))
assert(!photos.includes('9872') && !fs.existsSync('dist/album/VBH-9872.webp'))
assert.equal(photos.length,32)
for(const id of ['2540396','2540369','2540347','2540439'])assert(photos.includes(id))
assert(![h,s,read('party.css'),read('edition.css')].some(file=>file.includes('2540274')))
assert(!fs.existsSync('dist/album/VBH-2540274.webp'))
assert(h.includes('Lihat semua 32 foto|See all 32 photos'))
assert(!photos.includes('0076') && !fs.existsSync('dist/album/VBH-0076.webp'))

assert(h.includes('property="og:image" content="https://adwpwedding.netlify.app/adwp-card-v3.jpg"'))
assert(fs.existsSync('dist/adwp-card-v3.jpg'))
assert(!photos.includes('9784')&&!photos.includes('0006'))
assert(s.includes('setInterval(advance,4000)'))
assert(h.includes('together15.mp3')&&h.includes('min="15"'))
assert(!/yesCount|noCount|peopleCount|Guests attending|Total tamu hadir/.test(s+h))
assert(h.includes('id="wish"') && h.includes('id="attendance"'))
assert(h.includes('https://open.spotify.com/embed/playlist/69x8TXRhO6dpW94K0V97NE?utm_source=generator&amp;si=7c48bfe2042b47f4'))
assert(h.includes('width="100%" height="352"'))
assert(h.includes('Bapak Handoko Sigit &amp;')&&h.includes('Ibu Djois Ariani'))
{
 let resume,plays=0
 const audio={paused:false,pause(){this.paused=true}}
 const ctx={audio,spotifyActive:false,resumeTimer:null,clearTimeout(){},setTimeout(fn){resume=fn},main:{hidden:false},document:{hidden:false},startMusic(){plays++}}
 vm.runInNewContext(s.slice(s.indexOf('function spotifyState'),s.indexOf('window.onSpotifyIframeApiReady')),ctx)
 ctx.spotifyState({isPaused:false})
 assert(audio.paused&&ctx.spotifyActive)
 ctx.spotifyState({isPaused:true,isBuffering:false})
 resume();assert.equal(plays,1)
}
assert(h.includes('<img src="album/VBH-9631.webp"'))
assert(h.includes('rel="preload" href="album/VBH-9631.webp"'))
assert(s.includes("const booth=['9631','2540309'"))
for(const id of photos)assert(fs.existsSync('dist/frames/VBH-'+id+'.webp'))

assert(!h.includes('Lot 83'))

assert(!photos.includes('2540269'))
const coverPhotos=s.match(/const booth=\[([^\]]+)\]/)[1]
assert(coverPhotos.includes("'9668'")&&!coverPhotos.includes("'9667'"))
