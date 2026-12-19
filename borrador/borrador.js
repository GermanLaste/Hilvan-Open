// Se ejecuta en el mundo aislado de la pestaña que acabamos de crear.
async function prepareDraft(prompt,png,kind){
 const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 const home=()=>location.origin==='https://chatgpt.com'&&location.pathname==='/'&&!location.search&&!location.hash;
 const visible=node=>node&&node.getClientRects().length>0;
 const editor=()=>Array.from(document.querySelectorAll('#prompt-textarea,[contenteditable="true"].ProseMirror,textarea#mobile-composer-prompt,textarea[name="prompt-textarea"]')).find(visible);
 const login=()=>Array.from(document.querySelectorAll('button,a')).some(el=>visible(el)&&
  (el.dataset.testid==='login-button'||/^(iniciar sesión|inicia sesión|log in|sign in)$/i.test(el.textContent.trim())));
 const text=box=>(box.value??box.textContent).trim();
 const attachment=area=>area.querySelector('img[src^="blob:"],img[src^="data:image/png"],img[alt*="Hilvan-boceto"],img[alt*="Hilvan-referencia"],[data-testid*="remove-file"],[aria-label*="Quitar archivo"],[aria-label*="Remove file"],[aria-label*="Eliminar archivo"],[aria-label*="Remove attachment"]');
 const stop=reason=>{
  const label=document.createElement('div');
  label.setAttribute('role','status');
  label.style.cssText='position:fixed;top:62px;left:50%;transform:translateX(-50%);z-index:2147483647;max-width:85vw;padding:12px 18px;background:#272638;color:white;font:15px/1.45 system-ui;border-radius:12px;pointer-events:none';
  label.textContent='Hilván · '+({
   login:'Iniciá sesión con tu cuenta de OpenAI y volvé a Hilván.',
   busy:'Conservamos el borrador que ya tenías. Volvé a Hilván para copiar a mano.',
   partial:'Revisá el texto y el adjunto antes de enviar. Podés copiar lo que falte desde Hilván.',
   failed:'No se pudo preparar el chat. Volvé a Hilván para copiar a mano.'
  })[reason];
  document.body.append(label);
  setTimeout(()=>label.remove(),10500);
  return reason
 };
 // Dar tiempo a la página para restaurar borradores y cargar el editor.
 for(let i=0;i<55&&!editor()&&home();i++)await pause(200);
 await pause(900);
 if(!home())return 'failed';
 if(login())return stop('login');
 const box=editor();
 if(!box)return stop('failed');
 const area=box.closest('form')||box.closest('[data-testid="composer"]')||box.parentElement.parentElement;
 if(text(box)||attachment(area)||document.querySelector('[data-message-author-role]'))return stop('busy');
 box.focus();
 if(!home()||text(box)||editor()!==box)return stop('busy');
 // Solo edición. No se simulan teclas, clics en el chat ni envíos de formulario.
 if(box instanceof HTMLTextAreaElement){
  Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set.call(box,prompt);
  box.dispatchEvent(new Event('input',{bubbles:true}))
 }else document.execCommand('insertText',false,prompt);
 await pause(240);
 if(!home()||editor()!==box||text(box)!==prompt||attachment(area))return stop('partial');
 if(kind==='piece')return 'ready';
 const bytes=Uint8Array.from(atob(png.split(',')[1]),ch=>ch.charCodeAt(0));
 const data=new DataTransfer();
 data.items.add(new File([bytes],kind==='photo'?'Hilvan-referencia.png':'Hilvan-boceto.png',{type:'image/png'}));
 box.dispatchEvent(new ClipboardEvent('paste',{clipboardData:data,bubbles:true,cancelable:true}));
 for(let i=0;i<32;i++){
  await pause(200);
  if(!home()||!box.isConnected||text(box)!==prompt)return stop('partial');
  if(attachment(area))return 'ready'
 }
 return stop('partial')
}

// Solo por pedido explícito, en la pestaña que se creó para esta consulta.
function readDraftJSON(prompt,kind){
 const waiting={status:'waiting'},mismatch={status:'mismatch'},invalid={status:'invalid'};
 if(location.origin!=='https://chatgpt.com'||!/^\/(?:c\/[A-Za-z0-9-]+\/?)?$/.test(location.pathname))return mismatch;
 // Algunas vistas identifican al autor en el turno y otras en el mensaje.
 const messages=role=>{
  const nodes=document.querySelectorAll('[data-message-author-role="'+role+'"]');
  return nodes.length?nodes:document.querySelectorAll('[data-turn="'+role+'"]')
 };
 const users=messages('user');
 const normalized=value=>value.replace(/\s+/g,' ').trim();
 if(document.querySelector('[data-testid="stop-button"],[data-is-streaming="true"]'))return waiting;
 const replies=messages('assistant');
 if(users.length>1||replies.length>1)return mismatch;
 let request=users[0],reply=replies[0];
 if(!request){
  // La vista con títulos accesibles no siempre incluye los atributos de autor.
  // Leer exclusivamente el par de turnos de una conversación terminada.
  const titles=[...document.querySelectorAll('h1,h2,h3,h4,h5,h6,[role="heading"]')];
  const label=h=>normalized(h.getAttribute?.('aria-label')||h.textContent||'');
  const author=h=>label(h).replace(/[:：]$/,'').trim();
  const sent=h=>/^(Tú dijiste|You said)$/i.test(author(h));
  const received=h=>/^(ChatGPT dijo|ChatGPT said)$/i.test(author(h));
  const pair=titles.filter(h=>sent(h)||received(h));
  if(pair.length===1&&sent(pair[0]))return {status:'noReply'};
  if(pair.length&&(pair.length!==2||!sent(pair[0])||!received(pair[1])))return mismatch;
  const region=pair[0]?.closest('[role="region"],section[aria-label],main')||
   document.querySelector('[aria-label="Conversación"],[aria-label="Conversation"],main')||document;
  if(pair.length&&!region.contains(pair[1]))return mismatch;
  const buttons=[...region.querySelectorAll('button')].filter(b=>!b.closest('pre'));
  const copies=buttons.filter(b=>/^(Copiar mensaje|Copy message)$/i.test(label(b)));
  const ends=buttons.filter(b=>/^(Copiar|Copy|Copiar respuesta|Copy response)$/i.test(label(b)));
  if(copies.length>1||ends.length>1)return mismatch;
  if(!pair.length&&!copies.length)return {status:'noRequest'};
  if(!ends.length)return {status:'unfinished'};
  const split=pair[1]||copies[0],end=ends[0];
  if(!(split.compareDocumentPosition(end)&4))return mismatch;
  function contents(start,finish){
   const range=document.createRange();
   if(start)range.setStartAfter(start);
   else range.selectNodeContents(region);
   range.setEndBefore(finish);
   const content=range.cloneContents();
   for(const el of content.querySelectorAll('button,svg,style,script,[role="button"],h1,h2,h3,h4,h5,h6,[role="heading"]'))el.remove();
   return content
  }
  request=contents(pair[0],split);reply=contents(split,end)
 }
 const body=request.querySelector('.whitespace-pre-wrap')||request;
 if(normalized(body.innerText??body.textContent)!==normalized(prompt))return mismatch;
 if(!reply)return {status:'noReply'};
 if(reply.matches?.('.result-streaming')||reply.closest?.('.result-streaming')||reply.querySelector('.result-streaming'))return waiting;
 const blocks=reply.querySelectorAll('pre code');
 if(blocks.length>1)return invalid;
 const message=reply.querySelector('.markdown')||reply;
 const json=(blocks.length?blocks[0].textContent:(message.innerText??message.textContent)).trim();
 if(!json)return {status:'noText'};
 if(json.length>(kind==='piece'?12000:2500))return invalid;
 try{
  const obj=JSON.parse(json);
  if(!obj||typeof obj!=='object'||Array.isArray(obj))return invalid;
  if(kind==='piece'){
   if(obj.format!=='HilvanCambios1'||obj.ref!==JSON.parse(prompt).ref)return mismatch
  }else if(!Object.hasOwn(obj,'prenda')&&!Object.hasOwn(obj,'supported'))return invalid;
  return {json}
 }catch{return invalid}
}

async function newDraft(windowId,{prompt,png,kind='product'}){
 const url='https://chatgpt.com/';
 const tab=await chrome.tabs.create({windowId,url,active:true});
 for(let i=0;i<60;i++){
  await new Promise(resolve=>setTimeout(resolve,200));
  const current=await chrome.tabs.get(tab.id);
  if(current.status!=='complete'||current.url==='about:blank')continue;
  if(current.url!==url)return 'failed';
  const [output]=await chrome.scripting.executeScript({
   target:{tabId:tab.id},func:prepareDraft,args:[prompt,png||'',kind]
  });
  const status=output?.result||'failed';
  return kind==='product'?status:{status,tabId:tab.id}
 }
 return 'failed'
}

function validRequest({kind='product',prompt}){
 if(typeof prompt!=='string'||prompt.length>60000)return false;
 if(kind==='photo')return /^(Identificá una sola prenda en la foto\.|Analizá solo esta prenda de la foto: )/.test(prompt);
 if(kind==='piece'){
  try{
   const sheet=JSON.parse(prompt);
   return sheet.format==='HilvanFicha1'&&sheet.unidad==='mm'&&/^H[a-f0-9]{8}$/.test(sheet.ref)&&
    typeof sheet.pedido==='string'&&!!sheet.pedido.trim()&&Array.isArray(sheet.vertices)
  }catch{return false}
 }
 return kind==='product'&&prompt.startsWith('Generá una única fotografía')&&prompt.length<=4096
}
chrome.runtime.onMessage.addListener((data,sender,reply)=>{
 if(!sender.tab||sender.frameId!==0||!/^file:\/\/\/.*\/(?:Hilvan(?:-[a-f0-9]{32})?|fuente\/plantilla)\.html(?:[?#].*)?$/.test(sender.url)||
    !data||!validRequest(data))return false;
 if(data.action==='read'){
  if(!['piece','photo'].includes(data.kind)||!Number.isInteger(data.tabId))return false;
  chrome.scripting.executeScript({target:{tabId:data.tabId},func:readDraftJSON,args:[data.prompt,data.kind]})
   .then(([out])=>reply(out?.result||{status:'failed'}),()=>reply({status:'failed'}));
  return true
 }
 if(data.action!==undefined)return false;
 if(data.kind==='piece'?data.png!==undefined:
    typeof data.png!=='string'||!data.png.startsWith('data:image/png;base64,iVBORw0KGgo')||data.png.length>(data.kind==='photo'?15000000:6000000))return false;
 newDraft(sender.tab.windowId,data).then(reply,()=>reply('failed'));
 return true
});
