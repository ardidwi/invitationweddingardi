;(()=>{
 const box=$('wishlist'),grid=$('items'),msg=$('wlStatus')
 let busy=false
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
    buy.onclick=()=>{
     if(!busy&&confirm(product.name+'\n\n'+t('Sudah selesai checkout? Kado ini akan dikunci untuk semua tamu.|Finished checkout? This gift will be locked for everyone.')))load(product.id)
    }
    card.append(link,buy)
   }
   grid.append(card)
  }
 }
 async function load(item){
  if(busy)return
  busy=true;grid.inert=true;grid.ariaBusy='true'
  msg.textContent=t('Memuat…|Loading…')
  try{
   let result=''
   if(item){
    try{await api('purchase',{item});result=t('Terima kasih atas kadonya!|Thank you for the gift!')}
    catch{result=t('Konfirmasi gagal. Cek status terbaru di daftar.|Confirmation failed. Check the updated list.')}
   }
   render(await api('wishlist'))
   msg.textContent=result
   if(result)alert(result)
  }catch{
   grid.replaceChildren();$('shipping').replaceChildren()
   msg.textContent=t('Daftar belum bisa dimuat. Coba lagi.|Could not load gifts. Please retry.')
  }finally{busy=false;grid.inert=false;grid.ariaBusy='false'}
 }
 $('registry').onclick=()=>{box.showModal();box.scrollTop=0;load()}
 $('wlClose').onclick=()=>box.close()
 box.onclose=()=>{grid.replaceChildren();$('shipping').replaceChildren()}
 $('wlReload').onclick=()=>load()
 document.addEventListener('visibilitychange',()=>{if(box.open&&!document.hidden)load()})
})()
