// Photobooth, oval, travel links and wheel adapted from the supplied
// Saltyee/invitation-wedd views/index.ejs. Local preview, no guest data sent.
const $=id=>document.getElementById(id), params=new URLSearchParams(location.search)
let en=params.get('lang')==='en'
const t=s=>s.split('|')[en?1:0]??s,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
const links=[
['home','Awal|Home','M3 10L12 3L21 10V21H15V14H9V21H3Z'],
['couple','Kami|Us','M2 20Q2 13 8 13T14 20M15 13Q22 13 22 20M11 7A3 3 0 1 1 5 7A3 3 0 1 1 11 7M20 8A3 3 0 1 1 14 8A3 3 0 1 1 20 8'],
['event','Acara|Event','M3 5H21V21H3ZM3 10H21M8 3V7M16 3V7M9 15H15'],
['gift','Hadiah|Gifts','M2 8H22V12H2ZM4 12V21H20V12M12 8V21M12 8C1 8 6 -3 12 8C18 -3 23 8 12 8'],
['wishes','Doa|Wishes','M12 21L3 12C-2 4 8 0 12 7C16 0 26 4 21 12Z'],
['menu','Menu','M3 6H21M3 12H21M3 18H21']]
for(const [id,label,path] of links){
 const b=document.createElement('button')
 if(id==='menu')b.id='menuBtn';else b.dataset.jump=id
 b.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="'+path+'"/></svg><span data-t="'+label+'"></span>'
 document.querySelector('nav').append(b)
}
const audio=$('audio'),main=document.querySelector('main'),modal=$('modal'),light=$('light')
// The fragment stays in the browser when a messaging app fetches the card.
const sharedPath=location.pathname.replace(/\/$/,'')==='/undangan'
const sheetLink=location.pathname.startsWith('/to/g_') || (sharedPath && !!location.hash)
const guestKey=sharedPath?location.hash.slice(1):sheetLink?location.pathname.slice(4).replace(/\/$/,''):''
if(sharedPath)window.addEventListener('hashchange',()=>location.reload())
let guestState=sheetLink?'loading':'ready'
let guest=sheetLink?'':(params.get('to')||location.pathname.split('/to/')[1]||'').replace(/-/g,' ').slice(0,75)
const friend=params.get('group')==='friends'
const venue='Aroem Resto & Ballroom Gading Serpong',address=venue+', Jl. Gading Serpong Boulevard Lot 83, Medang, Tangerang'
let storageKey=sheetLink?null:'party.preview.2'
let data={wishes:[],seen:[]}
// Migrate only wheel progress. Never persist a guest code, name or RSVP.
async function restoreProgress(){
 try{
  const legacy=Object.keys(localStorage).filter(k=>/^party\.link\.g_[a-f0-9]{32}$/.test(k))
  const entries=legacy.map(k=>[k.slice(11),localStorage.getItem(k)])
  for(const k of legacy)localStorage.removeItem(k)
  const wheelKey=async token=>'party.wheel.'+Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('wheel:'+token))),n=>n.toString(16).padStart(2,'0')).join('')
  const clean=raw=>{try{const a=JSON.parse(raw)?.seen;return Array.isArray(a)?a.filter(n=>Number.isInteger(n)&&n>=0&&n<8):[]}catch{return []}}
  for(const [token,raw] of entries){
   const k=await wheelKey(token)
   if(!localStorage.getItem(k))localStorage.setItem(k,JSON.stringify({seen:clean(raw)}))
  }
  if(!sheetLink||!/^g_[0-9a-f]{32}$/.test(guestKey))return
  storageKey=await wheelKey(guestKey)
  data.seen=[...new Set([...data.seen,...clean(localStorage.getItem(storageKey))])]
  collection()
 }catch{}
}
restoreProgress()
if(!sheetLink)try{Object.assign(data,JSON.parse(localStorage.getItem(storageKey)))}catch{}
// Shared wishes always come from the server, never a stale local copy.
if(sheetLink)data.wishes=[]
else data.wishes=data.wishes.filter(w=>!(w.by?.trim().toUpperCase()==='TEST ICT'&&w.text?.trim()==='May every trip give you stories that still make you laugh years later.'))
function save(){if(!storageKey)return false;try{localStorage.setItem(storageKey,JSON.stringify(sheetLink?{seen:data.seen}:data));return true}catch{return false}}
function translate(){
 $('cal').href='https://calendar.google.com/calendar/render?'+new URLSearchParams({action:'TEMPLATE',text:'Wulan & Ardi',dates:'20270124T010000Z/20270124T060000Z',ctz:'Asia/Jakarta',details:t('Akad nikah (khusus keluarga) 08.00 WIB · Resepsi 11.00–13.00 WIB|Ceremony (family only) 8:00 AM WIB · Reception 11:00 AM–1:00 PM WIB'),location:address})
 document.documentElement.lang=en?'en':'id'
 document.querySelectorAll('dialog .x,#wlClose').forEach(b=>b.setAttribute('aria-label',t('Tutup|Close')))
 $('attendance').setAttribute('aria-label',t('Jumlah tamu|Guests'))
 $('prev').setAttribute('aria-label',t('Foto sebelumnya|Previous photo'))
 $('next').setAttribute('aria-label',t('Foto berikutnya|Next photo'))
 document.querySelectorAll('[data-t]').forEach(el=>el.textContent=t(el.dataset.t))
 $('idLang').setAttribute('aria-pressed',!en);$('enLang').setAttribute('aria-pressed',en)
 $('openInvite').disabled=guestState==='loading'
 $('openInvite').hidden=guestState==='invalid'
 if(guestState==='error')$('openInvite').querySelector('span').textContent=t('Coba lagi|Try again')
 $('guest').textContent=guestState==='loading'?$('guest').textContent||t('Memeriksa undangan…|Checking invitation…'):
 guestState==='error'?t('Daftar tamu belum bisa diakses.|Guest list unavailable.'):
 guestState==='invalid'?t('Link tidak aktif. Hubungi Wulan atau Ardi.|Inactive link. Please contact Wulan or Ardi.'):
 guest||(friend?t('Sahabat kami|Our dear friend'):t('Keluarga & sahabat|Family & friends'))
 $('photo').ariaLabel=t('Foto berikutnya|Next photo')
 syncMusic()
 $('guideStatus').textContent=$('routeStatus').textContent=''
 $('strip').setAttribute('aria-label',t('Buka amplop|Open envelope'))
 $('scrub').setAttribute('aria-label',t('Posisi lagu|Playback position'))
 light.setAttribute('aria-label',t('Galeri foto|Photo gallery'))
 document.querySelector('nav').setAttribute('aria-label',t('Navigasi undangan|Invitation navigation'))
 $('saved').textContent=sheetLink?'':data.rsvp?t('Jawaban tersimpan di perangkat ini.|Saved on this device.'):''
 $('countdown').textContent=''
 const days=Math.ceil((Date.parse('2027-01-24T00:00:00+07:00')-Date.now())/86400000)
 if(days>0)$('countdown').textContent=days+t(days===1?' hari lagi| day to go':' hari lagi| days to go')
 $('more').textContent=expanded?t('Tampilkan lebih sedikit|Show fewer'):t($('more').dataset.t)
 albumLabels();collection();renderBook();$('weather').href='https://www.google.com/search?q='+encodeURIComponent(t('cuaca Medang Gading Serpong|weather Medang Gading Serpong'))
}
for(const lang of ['id','en'])$(lang+'Lang').onclick=()=>{
 const anchor=[...main.querySelectorAll('section,footer')].find(node=>!main.hidden&&node.getBoundingClientRect().bottom>innerHeight*.35)
 const offset=anchor?.getBoundingClientRect().top
 en=lang==='en';const url=new URL(location.href);url.searchParams.set('lang',lang);history.replaceState(null,'',url);translate()
 if(anchor)window.scrollBy({top:anchor.getBoundingClientRect().top-offset,behavior:'instant'})
}
audio.volume=.58
let spotifyActive=false,spotifyController=null,resumeTimer
let manuallyPaused=false,needsTap=false
function syncMusic(){
 const active=!audio.paused
 if(active||manuallyPaused)needsTap=false
 const label=$('openInvite').querySelector?.('span')
 if(label&&guestState==='ready')label.textContent=t(needsTap?'Buka undangan dengan musik|Open with music':label.dataset.t)
 if(!active)globalThis.inviteInk?.stop()
 $('music').classList.toggle('on',active)
 $('music').setAttribute('aria-pressed',String(active))
 $('music').ariaLabel=$('toggleSong').ariaLabel=t(active?'Jeda musik|Pause music':'Putar musik|Play music')
 $('toggleSong').textContent=active?'Ⅱ':'▶'
}
function startMusic(gesture=false){
 if(manuallyPaused||spotifyActive)return
 if(gesture)globalThis.inviteInk?.unlock()
 if(audio.paused || (gesture && audio.readyState<3))audio.play().catch(err=>{
  if(err.name==='NotAllowedError' && audio.paused && !manuallyPaused)needsTap=true
  syncMusic()
 })
}
function pauseMusic(){manuallyPaused=true;audio.autoplay=false;audio.pause();syncMusic()}
audio.onplay=audio.onpause=syncMusic
$('music').onclick=$('toggleSong').onclick=()=>{
 if(!audio.paused)return pauseMusic()
 clearTimeout(resumeTimer)
 if(spotifyActive)spotifyController?.pause()
 spotifyActive=false
 manuallyPaused=false
 startMusic(true)
}
$('spotLink').href=$('spotify').href
$('spotLink').onclick=$('spotify').onclick=pauseMusic
// A tap inside an in-app browser may not dispatch a click on a non-button.
document.addEventListener('touchend',e=>{
 if(e.isTrusted && !$('cover').hidden && audio.paused &&
    !e.target.closest('#music,#spotify,#openInvite'))startMusic(true)
},{passive:true,capture:true})
audio.onplaying=syncMusic
// Retry inside a real gesture if the browser blocked playback on arrival.
document.addEventListener('click',e=>{
 if(e.isTrusted && !e.target.closest('#music,#toggleSong,#spotify,#spotLink,#openInvite,#closeInvite'))startMusic(true)
},true)
startMusic()
// As in Iqbal's invitation, keep a plain embed if the controller fails to load.

function spotifyState({isPaused,isBuffering}){
 if(typeof isPaused!=='boolean')return
 clearTimeout(resumeTimer)
 if(!isPaused){
  spotifyActive=true
  if(!audio.paused)audio.pause()
 }else if(spotifyActive&&!isBuffering){
  resumeTimer=setTimeout(()=>{
   spotifyActive=false
   if(!main.hidden&&!document.hidden)startMusic()
  },950)
 }
}
window.onSpotifyIframeApiReady=api=>{
 const frame=$('spotifyEmbed')
 const playlist=new URL(frame.src).pathname.split('/').pop()
 api.createController(frame,{uri:'spotify:playlist:'+playlist,width:'100%',height:352},controller=>{
  spotifyController=controller
  controller.addListener('playback_update',event=>spotifyState(event.data))
 })
}
function stamp(n){return Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0')}
audio.ontimeupdate=()=>{
 $('scrub').value=audio.currentTime+15
 $('clock').textContent=stamp(audio.currentTime+15)+' / 4:04'
}
$('scrub').oninput=()=>audio.currentTime=Math.max(0,$('scrub').value-15)
const imagePath=n=>'album/VBH-'+n+'.webp'
const booth=['9631','2540309','9741','9736','9668','2540364']
// Keep the cover text and its gradient stationary on mobile Safari.
// Decode offscreen and replace only the photo in one paint, without a fade.
let frame=0,changing=false
async function advance(){
 if(changing||document.hidden||$('cover').hidden)return
 changing=true
 frame=(frame+1)%booth.length
 try{
  const current=$('photo').firstElementChild
  const next=new Image()
  next.alt=current.alt
  next.src=imagePath(booth[frame])
  await next.decode()
  if(!next.naturalWidth||document.hidden||$('cover').hidden)return
  current.replaceWith(next)
 }catch{
  // A failed download leaves the visible photo untouched.
 }finally{changing=false}
}
$('photo').onclick=advance
if(!reduce)setInterval(advance,4000)

const navLinks=[...document.querySelectorAll('nav [data-jump]')]
if('IntersectionObserver' in window){
 const activeSection=new IntersectionObserver(entries=>{
  for(const entry of entries)if(entry.isIntersecting){
   for(const button of navLinks){
    if(button.dataset.jump===entry.target.id)button.setAttribute('aria-current','location')
    else button.removeAttribute('aria-current')
   }
  }
 },{rootMargin:'-28% 0px -62% 0px'})
 document.querySelectorAll('main section').forEach(section=>activeSection.observe(section))
}
function jump(id){if(id==='gift')prepareGift();modal.close();if(id==='travel')return showGuide();$(id).scrollIntoView({behavior:reduce?'instant':'smooth'})}
document.querySelectorAll('[data-jump]').forEach(b=>b.onclick=()=>jump(b.dataset.jump))
$('openInvite').onclick=()=>{
 if(guestState==='error')return lookupGuest()
 if(guestState!=='ready')return
 startMusic(true);$('cover').hidden=true;main.hidden=false;scrollTo(0,0)
 if(!reduce){
 globalThis.inviteInk?.open(!manuallyPaused)
 document.querySelector('.oval').animate([{transform:'translateY(65px) ',opacity:0},{transform:'',opacity:1}],{duration:850,easing:'ease-out'})
 const obs=new IntersectionObserver(entries=>entries.filter(e=>e.isIntersecting).forEach(({target})=>{obs.unobserve(target);target.animate([{opacity:0,transform:'translateY(25px)'},{opacity:1,transform:'none'}],650)}))
 document.querySelectorAll('section:not(#home) h2,.pair,#event img,#grid button').forEach(n=>obs.observe(n))
 }
}
$('closeInvite').onclick=()=>{main.hidden=true;spotifyController?.pause();$('cover').hidden=false;scrollTo(0,0);audio.pause()}
function el(tag,str){const n=document.createElement(tag);n.textContent=str;return n}
function action(label,fn,primary=false){
 const b=el('button',label);b.onclick=fn;if(primary)b.className='cta';$('inner').append(b)
}
function panel(title,msg){
 const heading=el('h3',title)
 heading.id='panelTitle'
 modal.classList.remove('menuList')
 $('inner').replaceChildren(heading)
 if(msg)$('inner').append(el('p',msg))
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
document.querySelectorAll('.x').forEach(b=>b.onclick=()=>b.closest('dialog').close())
for(const dialog of [modal,light,$('guide'),$('wishlist')]){
 const outside=e=>{
  const r=dialog.getBoundingClientRect()
  return e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)
 }
 let startedOutside=false
 dialog.addEventListener('pointerdown',e=>{startedOutside=outside(e)})
 dialog.addEventListener('click',e=>{if(startedOutside&&outside(e))dialog.close();startedOutside=false})
}
$('menuBtn').onclick=()=>{
 panel('Wulan & Ardi')
 modal.classList.add('menuList')
 for(const [id,s] of Object.entries({couple:'Mempelai|The couple',event:'Akad & resepsi|Ceremony & reception',travel:'📍 Panduan lokasi|📍 Travel Guide',playlist:'Musik & Spotify|Music & Spotify',gallery:'Galeri|Gallery',gift:'Tanda kasih|Gifts',wishes:'Roda doa|Spin a wish',wall:'Buku tamu|Guestbook',rsvp:'RSVP'}))action(t(s),()=>jump(id))
}

const lat='-6.2724125',lng='106.616140625',dest=encodeURIComponent(venue)
$('maps').href='https://www.google.com/maps/dir/?api=1&destination='+dest+'&destination_place_id=ChIJO6FZAAD9aS4RUSyxuP9NdvI'
$('waze').href='https://waze.com/ul?ll='+lat+','+lng+'&navigate=yes'
$('grab').href='grab://open?screenType=BOOKING&dropOffLatitude='+lat+'&dropOffLongitude='+lng+'&dropOffAddress='+dest+'&dropOffKeywords='+dest
$('gojek').href='gojek://goride?destination_lat='+lat+'&destination_long='+lng+'&destination_name='+dest
async function copyVenue(){
 try{await navigator.clipboard.writeText(address);$('guideStatus').textContent=$('routeStatus').textContent=t('Alamat disalin. Tempel jika tujuan belum terisi.|Address copied. Paste it if the destination is empty.')}
 catch{$('guideStatus').textContent=$('routeStatus').textContent=address}
}
$('copy').onclick=copyVenue
for(const id of ['grab','gojek'])$(id).onclick=e=>{
 copyVenue()
 if(!/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)){
 e.preventDefault();panel(id==='grab'?'Grab':'Gojek',address+'\n\n'+t('Buka undangan di ponsel untuk memesan perjalanan.|Open this invitation on your phone to book a ride.'))
 action('Google Maps',()=>window.open($('maps').href,'_blank','noopener'),true)
 }
}

const photos='2540439 2540369 2540396 2540347 0144 0053 0122 0154 0179 0086 2540441 2540416 2540302 2540364 9677 9631 9741 9743 9890 0132 9667 9668 9727 9729 9736 9759 9772 9782 2540281 2540293 2540309 2540314'.split(' ')
let current=0,expanded=false
photos.forEach((p,i)=>{
 const b=document.createElement('button'),img=new Image()
 if(['2540347','0144','9782','2540281','2540293','2540309','2540314','9677','9890'].includes(p))b.className='wide'
 if(p==='2540396')b.className='solo'
 if(['9667','9668'].includes(p))b.className='balcony'
 img.loading='lazy';img.src=imagePath(p).replace("album/","frames/");img.alt='Wulan & Ardi'
 b.hidden=i>=7;b.append(img);b.onclick=()=>{slide(i);light.showModal()};$('grid').append(b)
})
function albumLabels(){[...$('grid').children].forEach((b,i)=>b.ariaLabel=t('Foto |Photo ')+(i+1))}
$('more').onclick=()=>{
 expanded=!expanded;$('grid').classList.toggle('expanded',expanded);$('grid').scrollLeft=0;[...$('grid').children].forEach((b,i)=>b.hidden=!expanded&&i>=7)
 $('more').textContent=expanded?t('Tampilkan lebih sedikit|Show fewer'):t($('more').dataset.t)
 if(!expanded)jump('gallery')
}
function slide(i){
 current=(i+photos.length)%photos.length
 $('large').src=imagePath(photos[current]);$('num').textContent=current+1+' / '+photos.length
 if(!reduce)$('large').animate([{opacity:.35},{opacity:1}],240)
}
$('next').onclick=()=>slide(current+1);$('prev').onclick=()=>slide(current-1)
light.onkeydown=e=>{if(e.key==='ArrowRight')slide(current+1);if(e.key==='ArrowLeft')slide(current-1)}
let start
$('large').ontouchstart=e=>start=e.touches[0]
$('large').ontouchend=e=>{if(!start)return;const x=e.changedTouches[0].clientX-start.clientX;if(Math.abs(x)>45)slide(current-Math.sign(x));start=null}
const daftarDoa=[
'Semoga kalian selalu punya alasan untuk berdansa di ruang tengah, bahkan di hari Senin.|May you always find a reason to dance in the living room, even on Mondays.',
'Semoga rumah kalian hangat, ramai tawa, dan selalu punya tempat untuk sahabat.|May your home be warm, full of laughter and always open to friends.',
'Semoga Allah memberkahi pernikahan kalian dan menjadikan keluarga kalian sakinah, mawaddah, warahmah.|May Allah bless your marriage with peace, love and mercy.',
'Semoga selalu ada waktu untuk kencan berdua, walau cuma beli es krim di ujung jalan.|May you always find time for dates, even if it’s just ice cream down the street.',
'Semoga kalian tetap saling mendengarkan, termasuk saat lagu favorit diputar untuk keseratus kalinya.|May you always listen to each other, even on the hundredth replay of a favourite song.',
'Semoga setiap perjalanan membawa pulang cerita yang bikin kalian tertawa lagi.|May every trip give you stories that still make you laugh years later.',
'Semoga kalian selalu jadi orang pertama yang saling dicari saat ada kabar baik.|May you always be each other’s first call when there’s good news.',
'Semoga sampai rambut memutih, kalian masih rebutan gigitan terakhir lalu membaginya berdua.|May you still fight over the last bite and split it in two when you’re grey.'
]
// The same pen paths are used on the wheel, in the collection and on each card.
const marks=[
 ['Cinta|Love','M20 34C15 29 3 20 4 12C5 4 15 4 20 13C24 3 35 4 36 13C37 22 24 30 20 34Z M9 14Q9 10 12 10'],
 ['Rumah|Home','M3 19Q11 11 20 4L37 19M8 16L9 34Q20 35 32 33L32 15M20 29C7 19 19 17 20 22C23 16 33 20 20 29Z'],
 ['Berkah|Blessings','M26 5C9 0 0 19 10 30C19 40 33 34 36 24C22 30 13 13 26 5Z M31 7Q30 14 25 14Q31 15 31 21Q32 15 37 14Q32 14 31 7Z'],
 ['Waktu bersama|Time together','M4 26Q18 25 36 26M11 25C11 12 29 12 29 25M20 5V11M7 10L11 15M33 10L29 15M3 19L6 20M37 19L34 20M9 30H30M16 34H23'],
 ['Lagu kita|Our song','M14 29L14 10L33 5L33 24M14 15L33 10M14 29C13 23 2 27 4 32C6 36 14 34 14 29Z M33 24C32 19 21 22 23 27C25 31 33 29 33 24Z'],
 ['Perjalanan|Journey','M3 18Q19 12 37 5L27 35L17 25L11 31L12 22Z M12 22L37 5L17 25M4 27L2 29M7 31L4 35'],
 ['Kabar baik|Good news','M4 10Q17 9 36 10L36 31Q22 32 4 31Z M5 11L17 21M35 11L23 21M5 30L15 21M35 30L25 21M20 26C8 17 19 15 20 20C22 15 31 17 20 26Z'],
 ['Selamanya|Forever','M20 20C12 7 3 10 3 20C3 30 13 33 20 20C28 7 37 10 37 20C37 30 28 33 20 20Z M9 8L7 5M14 7L15 4']
]
function doodle(i){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 svg.setAttribute('viewBox','0 0 40 40')
 svg.setAttribute('class','doodle')
 svg.setAttribute('aria-hidden','true')
 const path=document.createElementNS(svg.namespaceURI,'path')
 path.setAttribute('d',marks[i][1])
 svg.append(path)
 return svg
}
$('envelope').querySelector('em').append(doodle(0))
let wheelRotation=0,wheelSpinning=false
marks.forEach((m,i)=>{const n=el('span','');n.append(doodle(i));n.style.transform='rotate('+(i*45+22.5)+'deg)';$('wheelDisc').append(n)})
function updateWheel(r){
 if(!reduce&&Math.floor(r/45)!==Math.floor(wheelRotation/45))window.inviteInk?.wheelSound?.('tick')
 wheelRotation=r;$('wheelDisc').style.transform='rotate('+r+'deg)'}
function spinWheel(power=1,direction=1){
 if(wheelSpinning)return
 if(!audio.paused)window.inviteInk?.unlock()
 wheelSpinning=true;$('wheelHub').disabled=true
 const from=wheelRotation,begin=performance.now(),travel=360*(2+power)+Math.random()*360
 let stop=Math.round((from+direction*travel+22.5)/45)*45-22.5
 while(data.seen.length<8&&data.seen.includes(getIndexAtPointer(stop)))stop+=direction*45
 function step(now){
  const f=reduce?1:Math.min(1,Math.max(0,(now-begin)/(2100+power*850)))
  updateWheel(from+(stop-from)*(1-(1-f)**4))
  if(f<1)return requestAnimationFrame(step)
  wheelSpinning=false;$('wheelHub').disabled=false;showDoaResult(getIndexAtPointer(stop))
 }
 requestAnimationFrame(step)
}
        function getIndexAtPointer(rotation) {
            const seg = 360 / daftarDoa.length;
            const angle = ((-rotation % 360) + 360) % 360;
            return Math.floor(angle / seg) % daftarDoa.length;
        }
        function initWheelDrag() {
            const disc = document.getElementById('wheelDisc');
            let dragging = false;
            let lastAngle = 0;
            let lastTime = 0;
            let velocity = 0; // derajat per ms

            const angleFromCenter = (e) => {
                const rect = disc.getBoundingClientRect();
                const cx = rect.left + rect.width / 2;
                const cy = rect.top + rect.height / 2;
                return Math.atan2(e.clientY - cy, e.clientX - cx) * 180 / Math.PI;
            };

            disc.addEventListener('pointerdown', (e) => {
                if (wheelSpinning || dragging) return;
                dragging = true;
                disc.setPointerCapture(e.pointerId);
                disc.style.cursor='grabbing';
                lastAngle = angleFromCenter(e);
                lastTime = performance.now();
                velocity = 0;
            });

            disc.addEventListener('pointermove', (e) => {
                if (!dragging) return;
                const angle = angleFromCenter(e);
                let delta = angle - lastAngle;
                if (delta > 180) delta -= 360;
                if (delta < -180) delta += 360;

                const now = performance.now();
                velocity = 0.6 * (delta / Math.max(now - lastTime, 1)) + 0.4 * velocity;
                lastAngle = angle;
                lastTime = now;
                updateWheel(wheelRotation + delta);
            });

            const lepas = () => {
                if (!dragging) return;
                dragging = false;
                disc.style.cursor='grab';


                const masihGerak = performance.now() - lastTime < 100;
                if (masihGerak && Math.abs(velocity) > 0.2) {
                    spinWheel(Math.min(Math.abs(velocity), 1.5), Math.sign(velocity));
                } else spinWheel(.45)
            };
            disc.addEventListener('pointerup', lepas);
            disc.addEventListener('pointercancel', () => { dragging = false });
        }
$('wheelHub').onclick=()=>spinWheel()
initWheelDrag()
function collection(){
 $('collected').replaceChildren()
 marks.forEach((m,i)=>{const b=el('button','');b.append(doodle(i));b.setAttribute('aria-label',t(m[0]));b.disabled=!data.seen.includes(i);b.onclick=()=>showDoaResult(i);$('collected').append(b)})
 $('progress').textContent=data.seen.length+t(' dari 8 doa terkumpul| of 8 wishes collected')
}
function showDoaResult(i){
 if(!data.seen.includes(i)){data.seen.push(i);save();collection()}
 const text=t(daftarDoa[i])
 panel(t('Untuk Wulan & Ardi|For Wulan & Ardi'),text)
 window.inviteInk?.wheelSound?.('result')
 $('inner').prepend(doodle(i))
 action(t('Pakai ucapan ini|Use this wish'),async()=>{
  if($('text').value.trim()&&!await weddingNotice({title:t('Ganti ucapan?|Replace your wish?'),message:t('Ucapan yang sudah kamu tulis akan diganti dengan ucapan ini.|This wish will replace the message you’ve written.'),cancel:t('Batal|Cancel'),accept:t('Ganti ucapan|Replace')}))return
  $('text').value=text;$('text').oninput();jump('wish')
 },true)
 action(t('Putar lagi|Spin again'),()=>{modal.close();$('wheelDisc').scrollIntoView({block:'center'});spinWheel()})
}
$('traffic').href=$('maps').href+'&travelmode=driving'
function showGuide(){
 const guide=$('guide')
 $('guideStatus').textContent=''
 if(!guide.open)guide.showModal()
 guide.scrollTop=0
}
$('guideBtn').onclick=showGuide
$('guideCopy').onclick=copyVenue
async function copyInfo(value,button){
 try{await navigator.clipboard.writeText(value);button.textContent=t('Tersalin!|Copied!')}
 catch{button.textContent=value}
}
let submitting=false,sequence=0
$('previewNote').hidden=sheetLink
async function api(action,fields={}){
 const res=await fetch('/api/invitation',{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify({token:guestKey,action,...fields})})
 if(!res.ok)throw Object.assign(Error('Unavailable'),{status:res.status})
 return res.json()
}
// Keep one verified response in memory for this invitation only.
let giftRequest=null,giftExpiry
function discardGift(){
 clearTimeout(giftExpiry)
 giftRequest=null
}
function requestGift(){
 if(giftRequest)return giftRequest
 const request=api('gift')
 giftRequest=request
 request.then(()=>{
  if(giftRequest===request)giftExpiry=setTimeout(discardGift,90000)
 },()=>{
  if(giftRequest===request)discardGift()
 })
 return request
}
function prepareGift(){
 if(!sheetLink||guestState!=='ready'||opened||main.hidden||document.hidden)return
 requestGift()
}
if(sheetLink){
 if('IntersectionObserver' in window){
  const nearGift=new IntersectionObserver(entries=>{
   if(entries.some(entry=>entry.isIntersecting))prepareGift()
  },{rootMargin:'1000px 0px'})
  nearGift.observe($('gift'))
 }
 window.addEventListener('pagehide',discardGift)
 $('openInvite').addEventListener('click',prepareGift)
 $('closeInvite').addEventListener('click',discardGift)
}
async function loadGift(){
 const box=$('accounts')
 $('pending').hidden=$('retryGift').hidden=true
 box.textContent=t('Memuat…|Loading…')
 try{
  const {accounts}=await requestGift();$('registry').hidden=false
  box.replaceChildren()
  for(const {number,holder} of accounts){
   const card=el('article',''),logo=new Image(),btn=el('button','')
   logo.src='/bca.svg';logo.alt='BCA'
   btn.dataset.t='Salin nomor|Copy number';btn.textContent=t(btn.dataset.t);btn.className='line'
   btn.onclick=()=>copyInfo(number,btn)
   card.append(logo,el('strong',number),el('span',holder),btn)
   box.append(card)
  }
 }catch{box.textContent=t('Detail hadiah belum bisa dimuat.|Gift details unavailable.');$('retryGift').hidden=false}
 finally{discardGift()}
}
$('retryGift').onclick=loadGift
function applyGuestbook(r){
 sequence++
 data.wishes=r.wishes
 renderBook()
}
let edited=false
$('wish').addEventListener('change',()=>edited=true)
async function refreshGuestbook(first){
 const version=sequence
 try{
  const r=await api('summary')
  if(submitting||version!==sequence)return
  applyGuestbook(r)
  if(first&&!edited&&r.mine!==null){
   choices.value=r.mine?'yes':'no'
   $('attendance').value=String(Math.min(r.mine||1,$('attendance').options.length));choose()
  }
 }catch{/* Keep the current wishes until the next refresh. */}
}
// Adapted from setProgressSobek in Iqbal's views/index.ejs
let cutting=null,opened=false,startX=0,moved=false,lastCut=0
const strip=$('strip'), blades=$('scissors')
function progress(p){
 $('tear').style.width=p*100+'%'
 blades.style.left=Math.min(93,Math.max(7,p*100))+'%'
}
function snip(){
 if(!audio.paused&&!manuallyPaused)window.inviteInk?.snip()
 if(!reduce)blades.querySelectorAll('path').forEach((blade,i)=>{
  blade.animate([{transform:'rotate(0deg)'},{transform:'rotate('+(i?-19:19)+'deg)',offset:.6},{transform:'rotate(0deg)'}],135)
 })
}
function reveal(){
 if(opened)return
 if(!lastCut)snip()
 opened=true;progress(1);$('envelope').classList.add('cut')
 $('unseal').hidden=$('envelope').nextElementSibling.hidden=true
 $('inside').hidden=false
 if(sheetLink)loadGift()
 if(!reduce)$('inside').animate([{opacity:.8,transform:'translateY(-6px)'},{opacity:1,transform:'none'}],160)
 $('inside').scrollIntoView({block:'center',behavior:reduce?'instant':'smooth'})
}
strip.onpointerdown=e=>{
 if(opened||cutting!==null||e.button!==0)return
 cutting=e.pointerId;startX=e.clientX;moved=false;lastCut=0
 strip.setPointerCapture(cutting)
}
strip.onpointermove=e=>{
 if(cutting!==e.pointerId||opened)return
 if(!moved&&Math.abs(e.clientX-startX)<5)return
 moved=true
 const r=strip.getBoundingClientRect(),p=Math.min(1,Math.max(0,(e.clientX-r.left)/r.width))
 progress(p)
 if(e.clientX>startX && p>=lastCut+.12){lastCut=p;snip()}
 if(p>.9 && e.clientX>startX)reveal()
}
strip.onpointercancel=strip.onpointerup=strip.onlostpointercapture=e=>{
 if(e.pointerId!==cutting)return
 cutting=null;lastCut=0
 if(!opened)progress(0)
}
strip.onclick=e=>{if(!moved||e.detail===0)reveal()}
$('unseal').onclick=reveal
let page=0
function status(x){return x.count==='0'?t('Berhalangan|Can’t make it'):x.count?t('Hadir|Attending')+' · '+x.count:''}
function renderBook(){
 const book=$('book'),dots=$('dots')
 book.replaceChildren();dots.replaceChildren()
 if(!data.wishes.length){
  book.append(el('p',t('Tulis ucapan pertama untuk kami.|Be the first to leave us a wish.')))
  return
 }
 for(let i=0;i<data.wishes.length;i+=4){
  const group=el('div','');group.className='notes'
  for(const x of data.wishes.slice(i,i+4)){
   const card=el('button','');card.className='memo'
   card.append(el('strong',x.by),el('i',x.text))
   card.onclick=()=>panel(x.by,x.text)
   group.append(card)
  }
  book.append(group)
  const b=el('button','');b.ariaLabel=t('Halaman |Page ')+(i/4+1)
  b.onclick=()=>book.scrollTo({left:group.offsetLeft,behavior:reduce?'instant':'smooth'})
  dots.append(b)
 }
 function mark(){
  page=Math.round(book.scrollLeft/Math.max(1,book.clientWidth))
  ;[...dots.children].forEach((b,i)=>b.setAttribute('aria-current',i===page))
 }
 book.onscroll=mark;book.scrollLeft=0;mark()
}
$('who').value=guest||data.rsvp?.name||''
const choices=$('wish').elements.going
function choose(){$('attendance').hidden=choices.value!=='yes'}
if(data.rsvp&&(!guest||guest===data.rsvp.name)){
 choices.value=data.rsvp.count==='0'?'no':'yes'
 $('attendance').value=choices.value==='yes'?data.rsvp.count:'1'
}
choose()
$('wish').onchange=choose
$('text').oninput=()=>$('length').textContent=$('text').value.length+' / 500'
$('wish').onsubmit=async e=>{
 e.preventDefault()
 const by=$('who').value.trim(),text=$('text').value.trim(),count=choices.value==='yes'?$('attendance').value:'0'
 if(!by){$('who').value='';$('who').reportValidity();return}
 if(sheetLink){
  if(submitting||guestState!=='ready')return
  submitting=true
  const submit=$('wish').querySelector('button')
  submit.disabled=true
  $('saved').textContent=t('Mengirim…|Sending…')
  try{
   applyGuestbook(await api('submit',{count:Number(count),text}))
   $('saved').textContent=t('RSVP tersimpan.|RSVP saved.')
  }catch{
   $('saved').textContent=t('Gagal menyimpan. Coba lagi.|Could not save. Please retry.')
   return
  }finally{submitting=false;submit.disabled=false}
 }else{
 data.rsvp={name:by,count}
 if(text){data.wishes.unshift({by,text,count});renderBook()}
 const stored=save()
 $('saved').textContent=stored?t('Tersimpan di browser ini.|Saved in this browser.'):t('Hanya di sesi ini.|Only in this session.')
 }
 $('text').value='';$('text').oninput()
 panel(t('Terima kasih, |Thank you, ')+by+'!',text||status({count}))
 $('inner').append(el('small',$('saved').textContent))
 action(t('Lihat buku tamu|View guestbook'),()=>jump('wall'),true)
}
translate()

async function lookupGuest(){
 if(guestState!=='loading'){
  guestState='loading'
  $('guest').textContent=''
  translate()
 }
 try{
  if(!/^g_[0-9a-f]{32}$/.test(guestKey)){guestState='invalid';return}
  const initial=window.initialGuest
  delete window.initialGuest
  let result
  if(initial?.key===guestKey)result=await initial.result
  else{
   const controller=new AbortController()
   const timer=setTimeout(()=>controller.abort(),12000)
   try{
    const response=await fetch('/api/invitation',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'lookup',token:guestKey}),cache:'no-store',signal:controller.signal})
    result={status:response.status,row:response.ok?await response.json():null}
   }finally{clearTimeout(timer)}
  }
  if(result.status===404){guestState='invalid';return}
  const row=result.row
  if(!row)throw Error()
  if(!row.name||![1,2].includes(row.quota)||!['en','id'].includes(row.lang))throw Error()
  guest=row.name
  if(!['en','id'].includes(new URL(location.href).searchParams.get('lang')))en=row.lang==='en'
  $('who').value=guest
  $('who').readOnly=true
  if(row.quota===1)$('attendance').options[1].remove()
  choices.value=data.rsvp?(data.rsvp.count==='0'?'no':'yes'):''
  $('attendance').value=row.quota===2&&data.rsvp?.count==='2'?'2':'1'
  choose()
  guestState='ready'
  refreshGuestbook(true)
 }catch{guestState='error'}
 finally{translate()}
}
if(sheetLink){
 lookupGuest()
 setInterval(()=>{if(guestState==='ready'&&!document.hidden&&!main.hidden&&$('wall').getBoundingClientRect().top<innerHeight&&$('wall').getBoundingClientRect().bottom>0)refreshGuestbook(false)},60000)
}
