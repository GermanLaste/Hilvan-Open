// Solo páginas locales de Hilván. No se lee el portapapeles ni se recorre la biblioteca.
(()=>{
 const id=name=>document.getElementById(name);
 const show=id('showProduct'),dialog=id('product'),options=id('productOptions');
 if(!show||!options||!dialog||!id('productPrompt'))return;
 show.dataset.bridge='ready';
 show.title='Preparar boceto en ChatGPT · Requiere sesión iniciada en OpenAI';
 options.hidden=false;
 for(const kind of ['photo','piece']){
  const draft=id(kind+'Draft'),fetchButton=id(kind+'Fetch'),status=id(kind+'ChatStatus');
  if(!draft||!fetchButton||!status)continue; // Versiones anteriores de la mesa.
  const photo=kind==='photo',picture=id('picture');
  const original=photo?'Adjuntá la foto para comparar bases y ajustes.':'Prepará la ficha sin adjuntar la foto.';
  id(kind+'Chat').hidden=false;
  id(kind+'Install').hidden=true;
  let job=null,working=false;
  function reset(){
   job=null;
   fetchButton.hidden=true;
   status.textContent=original+' Requiere sesión en OpenAI.'
  }
  reset();
  for(const field of photo?['garment','garmentDetail','lotPrompt']:['aiTask']){
   id(field).addEventListener('input',reset)
  }
  if(photo)new MutationObserver(reset).observe(picture,{attributes:true,attributeFilter:['src']});
  else id('aiTools').addEventListener('close',reset);
  function request(){
   delete draft.dataset.prompt;
   delete draft.dataset.ticket;
   draft.dispatchEvent(new Event('hilvan-request'));
   const text=draft.dataset.prompt,ticket=draft.dataset.ticket;
   delete draft.dataset.prompt;
   delete draft.dataset.ticket;
   return {text,ticket}
  }
  const errors={
   failed:'No se pudo acceder al chat. Usá la copia manual.',
   busy:'El chat ya tenía un borrador. Lo conservamos. Usá la copia manual.',
   login:'Iniciá sesión en ChatGPT y volvé a preparar el pedido.',
   partial:'Revisá el borrador y completá a mano lo que falte.',
   waiting:'Esperá a que ChatGPT termine de responder y tocá Traer respuesta de ChatGPT de nuevo.',
   noRequest:'No se encontró el mensaje enviado. Comprobá el envío en la pestaña original. Si ya se ve, pegá la respuesta a mano.',
   noReply:'Se reconoció tu pedido. Todavía no se encontró la respuesta. Si está completa, pegala a mano.',
   noText:'Se encontró la respuesta sin texto legible. Si ya terminó, copiá el JSON a mano.',
   unfinished:'No se pudo confirmar el final de la respuesta. Esperá el botón Copiar del chat o pegá el JSON a mano.',
   mismatch:'El chat o el pedido cambió. Revisá la respuesta y copiala a mano.',
   invalid:'No encontramos una única respuesta JSON válida. Revisá el chat y pegala a mano.'
  };
  window.addEventListener('click',async event=>{
   const btn=event.target.closest('button');
   if(!event.isTrusted||working||!btn||btn.disabled||btn.hidden||(btn!==draft&&btn!==fetchButton))return;
   const {text:prompt,ticket}=request();
   let revision=ticket;
   if(!prompt)return;
   const src=photo?picture.src:'';
   const current=()=>{
    const now=request();
    return prompt===now.text&&revision===now.ticket&&(!photo||picture.src===src)
   };
   working=true;
   draft.disabled=fetchButton.disabled=true;
   try{
    if(btn===fetchButton){
     if(!job||job.prompt!==prompt||job.src!==src||job.revision!==revision){reset();status.textContent=errors.mismatch;return}
     const ticket=job;
     status.textContent='Buscando el JSON del chat que abriste…';
     const result=await chrome.runtime.sendMessage({action:'read',kind,prompt,tabId:ticket.tabId});
     if(ticket!==job||!current())return;
     if(!result?.json){status.textContent=errors[result?.status]||errors.failed;return}
     fetchButton.dataset.answer=result.json;
     if(revision)fetchButton.dataset.ticket=revision;
     try{fetchButton.dispatchEvent(new Event('hilvan-json'))}
     finally{delete fetchButton.dataset.answer;delete fetchButton.dataset.ticket}
     if(fetchButton.hidden)job=null;
     return
    }
    const warning=photo?'Se adjuntará la foto completa a ChatGPT, junto con la consigna y la pista que escribiste. El sitio puede recibir la imagen al adjuntarla. No se incluyen tus moldes.':
     'Se copiarán a ChatGPT el pedido y las coordenadas de la pieza seleccionada, sin la foto ni el archivo original.';
    if(!window.confirm(warning+'\n\nUsá solo material autorizado. ¿Preparar el borrador sin enviarlo?'))return;
    if(!current())return;
    if(prompt.length>60000){status.textContent='La consigna es muy larga. Usá la copia manual.';return}
    draft.dispatchEvent(new Event('hilvan-start'));
    revision=request().ticket;
    const message={kind,prompt};
    if(photo){
     await picture.decode();
     if(!current())return;
     if(!/^data:image\/(jpeg|webp|png);base64,/.test(src)||picture.naturalWidth*picture.naturalHeight>32000000)throw Error();
     const canvas=document.createElement('canvas'),scale=Math.min(1,1600/Math.max(picture.naturalWidth,picture.naturalHeight));
     canvas.width=Math.max(1,Math.round(picture.naturalWidth*scale));
     canvas.height=Math.max(1,Math.round(picture.naturalHeight*scale));
     canvas.getContext('2d').drawImage(picture,0,0,canvas.width,canvas.height);
     message.png=canvas.toDataURL('image/png')
    }
    reset();
    status.textContent='Preparando el borrador en ChatGPT…';
    const result=await chrome.runtime.sendMessage(message);
    if(!current())return;
    if(result?.status!=='ready'){status.textContent=errors[result?.status]||errors.failed;return}
    job={prompt,src,revision,tabId:result.tabId};
    fetchButton.hidden=false;
    status.textContent='Revisá y enviá el mensaje en ChatGPT. Cuando termine, volvé y tocá Traer respuesta de ChatGPT.'
   }catch{status.textContent=errors.failed}
   finally{working=false;draft.disabled=fetchButton.disabled=false}
  })
 }
 let pending=false;
 function report(result){
  dialog.dataset.draft=result;
  dialog.dispatchEvent(new Event('hilvan-status'))
 }
 window.addEventListener('click',async event=>{
  const button=event.target.closest('button');
  if(!event.isTrusted||pending||!dialog.open||!button||button.disabled||
     (button!==show&&button!==id('productLaunch')))return;
  const img=id('productImage'),src=img.src,prompt=id('productPrompt').value;
  if(id('productProvider').value!=='chatgpt'||id('productSketch').getAttribute('aria-pressed')!=='true'||
     img.hidden||!src.startsWith('data:image/svg+xml;charset=utf-8,')||!prompt)return;
  const unchanged=()=>dialog.open&&img.src===src&&id('productPrompt').value===prompt&&id('productProvider').value==='chatgpt';
  pending=true;
  report('opening');
  try{
   await img.decode();
   if(!unchanged())return;
   if(img.naturalWidth!==1440||img.naturalHeight!==1440)throw Error();
   const canvas=document.createElement('canvas');
   canvas.width=canvas.height=1440;
   canvas.getContext('2d').drawImage(img,0,0);
   const status=await chrome.runtime.sendMessage({prompt,png:canvas.toDataURL('image/png')});
   if(unchanged())report(status||'failed')
  }catch{
   if(unchanged())report('failed')
  }finally{pending=false}
 })
})();
