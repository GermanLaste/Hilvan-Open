// Servicio, editor y carga simulados. Nunca abre el navegador ni consulta una cuenta.
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=file=>fs.readFileSync((process.argv[2]||__dirname+'/../borrador')+'/'+file,'utf8');
const manifest=JSON.parse(source('manifest.json'));
assert.deepEqual(manifest.host_permissions,['https://chatgpt.com/*']);
assert.deepEqual(manifest.permissions,['scripting']);
const prompt='Generá una única fotografía de prueba',png='data:image/png;base64,iVBORw0KGgo=';
const sender={url:'file:///C:/ejemplo/Hilvan.html',tab:{windowId:9},frameId:0};
let worker,login,busy,attached,missing,tabs=0;
const box={isConnected:true,textContent:'',getClientRects:()=>[1],focus(){},closest:()=>({querySelector:s=>attached&&(!box.textContent.startsWith('Identificá')||s.includes('Hilvan-referencia'))}),
 dispatchEvent(event){
  assert.equal(event.type,'paste');
  assert.equal(event.clipboardData.file.name,box.textContent.startsWith('Identificá')?'Hilvan-referencia.png':'Hilvan-boceto.png');
  attached=!missing
 }};
const context=vm.createContext({
 chrome:{runtime:{onMessage:{addListener(fn){worker=fn}}},tabs:{
  async create({url,windowId}){tabs++;assert.equal(url,'https://chatgpt.com/');assert.equal(windowId,9);return {id:73}},
  async get(){return {url:'https://chatgpt.com/',status:'complete'}}
 },scripting:{async executeScript({target,func,args}){assert.equal(target.tabId,73);return [{result:await func(...args)}]}}},
 document:{querySelectorAll:s=>s==='button,a'?(login?[{getClientRects:()=>[1],dataset:{testid:'login-button'}}]:[]):[box],
  querySelector:()=>busy,body:{append(){}},createElement:()=>({style:{},setAttribute(){},remove(){}}),
  execCommand(cmd,_,value){assert.equal(cmd,'insertText');box.textContent=value}},
 location:new URL('https://chatgpt.com/'),setTimeout:fn=>fn(),atob,HTMLTextAreaElement:class {},
 File:class {constructor(_,name){this.name=name}},
 DataTransfer:class {items={add:f=>this.file=f}},
 ClipboardEvent:class {constructor(type,opts){this.type=type;Object.assign(this,opts)}}
});
vm.runInContext(source('borrador.js'),context);
new vm.Script(source('mesa.js'));
const run=()=>new Promise(resolve=>assert.equal(worker({prompt,png},sender,resolve),true));
(async()=>{
 for(const url of ['https://example.org/Hilvan.html','file:///C:/otro.html'])
  assert.equal(worker({prompt,png},{...sender,url}),false);
 assert.equal(worker({prompt,png:'data:image/jpeg;base64,AA=='},sender),false);
 assert.equal(tabs,0);
 login=true;assert.equal(await run(),'login');login=false;
 box.textContent='conservar';assert.equal(await run(),'busy');assert.equal(box.textContent,'conservar');
 box.textContent='';attached=true;assert.equal(await run(),'busy');assert.equal(box.textContent,'');
 attached=false;missing=true;assert.equal(await run(),'partial');
 missing=false;box.textContent='';assert.equal(await run(),'ready');assert.equal(box.textContent,prompt);
 assert(attached);assert.equal(tabs,5);
 const send=msg=>new Promise(resolve=>assert.equal(worker(msg,sender,resolve),true));
 const photo={kind:'photo',prompt:'Identificá una sola prenda en la foto. Solo JSON.'};
 const piece={kind:'piece',prompt:JSON.stringify({format:'HilvanFicha1',ref:'H123ab012',unidad:'mm',pedido:'Largo +5 mm',vertices:[]})};
 assert.equal(worker(photo,sender),false);
 assert.equal(worker({...piece,png},sender),false);
 assert.equal(worker({...piece,prompt:piece.prompt.replace('mm','u')},sender),false);
 box.textContent='';attached=false;
 assert.equal((await send({...photo,png})).tabId,73);
 assert(attached&&box.textContent===photo.prompt);
 box.textContent='';attached=false;
 assert.equal((await send(piece)).status,'ready');
 assert(!attached&&box.textContent===piece.prompt);
 const read=job=>send({...job,action:'read',tabId:73});
 const user={innerText:'Hilvan-referencia.webp',querySelector:()=>({innerText:photo.prompt})},reply={innerText:'{"prenda":"Buzo"}',querySelectorAll:()=>[],querySelector:()=>null};
 let users=[user],answers=[reply];
 context.document.querySelectorAll=s=>s.includes('user')?users:answers;
 context.location=new URL('https://chatgpt.com/c/1234');
 assert.equal((await read(photo)).json,reply.innerText);
 const byRole=context.document.querySelectorAll;
 context.document.querySelectorAll=s=>s.includes('data-turn')?byRole(s):[];
 assert.equal((await read(photo)).json,reply.innerText);
 users=[];assert.equal((await read(photo)).status,'noRequest');users=[user];
 answers=[];assert.equal((await read(photo)).status,'noReply');answers=[reply];
 reply.matches=()=>true;assert.equal((await read(photo)).status,'waiting');
 delete reply.matches;
 const heading=textContent=>({textContent,closest:()=>null,compareDocumentPosition:()=>4});
 const titles=[heading('Tú dijiste:'),heading('ChatGPT dijo:')];
 const end={getAttribute:()=>'Copiar',closest:()=>null};
 let finished=true;
 context.document.contains=()=>true;
 context.document.querySelectorAll=s=>s.startsWith('h1')?titles:s.startsWith('button')&&finished?[end]:[];
 context.document.createRange=()=>({
  setStartAfter(start){this.start=start},setEndBefore(){},
  cloneContents(){return {querySelector:()=>null,querySelectorAll:()=>[],
   textContent:this.start===titles[0]?photo.prompt:reply.innerText}}
 });
 assert.equal((await read(photo)).json,reply.innerText);
 assert.equal((await read(piece)).status,'mismatch');
 finished=false;assert.equal((await read(photo)).status,'unfinished');
 titles.push(heading('Tú dijiste:'));assert.equal((await read(photo)).status,'mismatch');
 const copy={...heading('Copiar mensaje')};
 let buttons=[copy,end];
 context.document.querySelectorAll=s=>s==='button'?buttons:[];
 context.document.createRange=()=>({
  selectNodeContents(){this.request=true},setStartAfter(start){assert.equal(start,copy)},setEndBefore(){},
  cloneContents(){return {querySelector:()=>null,querySelectorAll:()=>[],
   textContent:this.request?photo.prompt:reply.innerText}}
 });
 assert.equal((await read(photo)).json,reply.innerText);
 assert.equal((await read(piece)).status,'mismatch');
 buttons=[copy];assert.equal((await read(photo)).status,'unfinished');
 buttons=[copy,end,copy];assert.equal((await read(photo)).status,'mismatch');
 buttons=[copy,end];copy.compareDocumentPosition=()=>2;
 assert.equal((await read(photo)).status,'mismatch');
 context.document.querySelectorAll=byRole;
 assert.equal((await read(piece)).status,'mismatch');
 users=[user,user];assert.equal((await read(photo)).status,'mismatch');
 users=[user];busy=true;assert.equal((await read(photo)).status,'waiting');busy=false;
 reply.innerText='No hay datos';assert.equal((await read(photo)).status,'invalid');
 user.querySelector=()=>null;user.innerText=piece.prompt;
 const block={textContent:'{"format":"HilvanCambios1","ref":"H123ab012"}'};
 reply.querySelectorAll=()=>[block];
 assert.equal((await read(piece)).json,block.textContent);
 block.textContent=block.textContent.replace('H123ab012','otra');
 assert.equal((await read(piece)).status,'mismatch');
 reply.querySelectorAll=()=>[block,block];assert.equal((await read(piece)).status,'invalid');
 context.location=new URL('https://otro.example/c/1234');
 assert.equal((await read(piece)).status,'mismatch');
 console.log('OK consulta de foto y pieza · separación de adjuntos, lectura explícita, identidad de chat y JSON simulados')
 console.log('OK complemento · origen, sesión, borrador previo, adjunto, texto y pestaña nueva simulados')
})().catch(e=>{console.error(e);process.exitCode=1});
