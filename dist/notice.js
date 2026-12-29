// A separate modal keeps the underlying wishlist or wish picker in place.
window.weddingNotice = function({title,message,product,accept,cancel,signature}) {
 const dialog=document.createElement('dialog')
 dialog.className='weddingNotice'
 dialog.setAttribute('aria-labelledby','noticeTitle')
 dialog.setAttribute('aria-describedby','noticeBody')
 function add(tag,text,parent=dialog){
  const node=document.createElement(tag)
  node.textContent=text
  parent.append(node)
  return node
 }
 add('div','♡').className='ornament'
 add('h2',title).id='noticeTitle'
 if(product){
  const row=add('figure',''),image=new Image()
  image.alt='';image.referrerPolicy='no-referrer'
  image.onerror=()=>image.remove()
  image.src=product.image
  row.append(image)
  add('figcaption',product.name,row)
 }
 add('p',message).id='noticeBody'
 if(signature){
  add('em',signature)
  add('strong','Wulan & Ardi')
 }
 const buttons=add('div','')
 buttons.className='choices'
 if(cancel){
  const back=add('button',cancel,buttons)
  back.autofocus=true
  back.onclick=()=>dialog.close('cancel')
 }
 const ok=add('button',accept,buttons)
 ok.className='accept'
 ok.onclick=()=>dialog.close('yes')
 document.body.append(dialog)
 return new Promise(resolve=>{
  dialog.onclose=()=>{dialog.remove();resolve(dialog.returnValue==='yes')}
  dialog.showModal()
 })
}
