;(()=>{
 const box=$('wishlist'),grid=$('items'),msg=$('wlStatus')
 let busy=false,asking=false
 function render({address,items}){
  const shipping=$('shipping')
  shipping.replaceChildren()
  if(address){
   const copy=el('button',t('Salin alamat|Copy address'))
   copy.className='line'
   copy.onclick=()=>copyInfo(address,copy)
   shipping.append(el('strong',t('Kirim ke Wulan|Send to Wulan')),el('div',address),copy)
  }
  grid.replaceChildren()
  for(const product of items){
   const card=document.createElement('article'),img=new Image()
   img.loading='lazy';img.referrerPolicy='no-referrer';img.alt=product.name;img.src=product.image
   card.append(img,el('h4',product.name))
   if(product.purchased){
    card.className='taken'
    card.append(el('span',t('✓ Sudah dibeli|✓ Purchased')))
   }else{
    const link=el('a',t('Lihat di Shopee ↗|View on Shopee ↗')),buy=el('button',t('Sudah dibeli|Purchased'))
    link.href=product.url;link.target='_blank';link.rel='noopener noreferrer'
    buy.onclick=async()=>{
     if(busy||asking)return
     asking=true
     const yes=await weddingNotice({
      title:t('Konfirmasi Kado|Confirm Your Gift'),product,
      message:t('Sudah selesai checkout di Shopee? Setelah dikonfirmasi, kado ini tidak bisa dipilih lagi oleh tamu lain.|Finished checking out on Shopee? Once confirmed, this gift will no longer be available to other guests.'),
      cancel:t('Batal|Cancel'),accept:t('Ya, sudah dibeli|Yes, I bought it')
     })
     asking=false
     if(yes&&box.open)load(product.id)
    }
    card.append(link,buy)
   }
   grid.append(card)
  }
 }
 async function load(item){
  if(busy||asking)return
  busy=true;grid.inert=true;grid.ariaBusy='true'
  msg.textContent=t('Memuat…|Loading…')
  let notice
  if(item){
   try{
    await api('purchase',{item})
    notice={title:t('Terima Kasih!|Thank You!'),message:t('Kado pilihanmu sangat berarti bagi kami. Terima kasih sudah berbagi kebahagiaan di hari istimewa kami.|Your thoughtful gift means so much to us. Thank you for sharing in the joy of our wedding day.'),signature:t('Dengan cinta,|With love,')}
   }catch(e){
    notice=e.status===409
     ?{title:t('Kado sudah dipilih|Gift already claimed'),message:t('Kado ini sudah dikonfirmasi. Silakan cek daftar terbaru.|This gift has already been confirmed. Please check the updated list.')}
     :{title:t('Cek status kado|Check gift status'),message:t('Konfirmasi belum bisa dipastikan. Periksa status kado sebelum mencoba lagi.|We couldn’t verify your confirmation. Check the gift status before trying again.')}
   }
  }
  try{
   const data=await api('wishlist')
   if(box.open)render(data)
   msg.textContent=''
  }catch{
   grid.replaceChildren();$('shipping').replaceChildren()
   msg.textContent=t('Daftar belum bisa dimuat. Coba lagi.|Could not load gifts. Please retry.')
  }finally{busy=false;grid.inert=false;grid.ariaBusy='false'}
  if(notice&&box.open){
   await weddingNotice({...notice,accept:t('Tutup|Close')})
   if(box.open)$('wlClose').focus({preventScroll:true})
  }
 }
 $('registry').onclick=()=>{box.showModal();box.scrollTop=0;load()}
 $('wlClose').onclick=()=>box.close()
 box.onclose=()=>{grid.replaceChildren();$('shipping').replaceChildren()}
 $('wlReload').onclick=()=>load()
 document.addEventListener('visibilitychange',()=>{if(box.open&&!document.hidden)load()})
})()
