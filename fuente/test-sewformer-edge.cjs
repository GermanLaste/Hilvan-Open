// SPDX-License-Identifier: MPL-2.0
// Dos paneles sintéticos. Ninguna descarga de modelo ni foto del taller.
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict'),path=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
  const page=await browser.newPage(),errors=[];
  page.setDefaultTimeout(7000);
  page.on('pageerror',e=>errors.push(e.stack));
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
  await page.context().setOffline(true);
  const loc=id=>page.locator('#'+id),status=loc('sewStatus');
  const photo=async color=>{
   const png=await page.evaluate(color=>{
    const c=document.createElement('canvas');c.width=c.height=256;
    const ctx=c.getContext('2d');ctx.fillStyle=color;ctx.fillRect(0,0,256,256);
    return c.toDataURL().split(',')[1]
   },color);
   await loc('file').setInputFiles({name:'prueba.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')});
   await page.waitForFunction(data=>currentPhoto.endsWith(data),png)
  };
  const state=()=>page.evaluate(()=>JSON.stringify([params,ops,mm,dirty,currentPhoto,pattern]));
  const read=async text=>{
   await loc('sewFile').setInputFiles({name:'prueba.json',mimeType:'application/json',buffer:Buffer.from(text)});
   await page.waitForFunction(()=>$('sewStatus').textContent&&!$('sewStatus').textContent.startsWith('Leyendo'))
  };
  const panel=w=>({vertices:[[0,0],[w,0],[w,20],[0,20]],
   edges:[{endpoints:[0,1],curvature:[.5,.1]},{endpoints:[1,2]},{endpoints:[2,3]},{endpoints:[3,0]}]});
  const data=JSON.stringify({properties:{curvature_coords:'relative',units_in_meter:100},
   pattern:{panels:{top_back:panel(20),top_front:panel(18)},panel_order:['top_front','top_back'],
    stitches:[[{panel:'top_front',edge:2},{panel:'top_back',edge:2}]]}});
  for(const width of [1366,390]){
   await page.setViewportSize({width,height:840});
   await page.goto(pathToFileURL(path.resolve(process.argv[2]||'fuente/plantilla.html')).href);
   await photo('#dfdfdf');
   await loc('morePhoto').click();
   await page.locator('#sewReview summary').click();
   const before=await state();
   await read(data);
   assert(await loc('sewMap').isVisible(),await status.innerText());
   const map=()=>page.evaluate(()=>$('sewMap').toDataURL());
   const first=await map();
   await loc('sewChoice').selectOption({index:2});
   assert.notEqual(first,await map());assert.match(await loc('sewDetail').innerText(),/10,0 %/);
   assert(await page.evaluate(()=>$('dialog').scrollWidth<=$('dialog').clientWidth+1));
   await loc('sewClear').click();
   assert(await loc('sewMap').isHidden());assert(await page.evaluate(()=>document.activeElement===$('sewOpen')));
   await read('{"incompleto"');assert.match(await status.innerText(),/JSON/);
   await read(' '.repeat(256*1024+1));assert.match(await status.innerText(),/256 KiB/);
   await read(data);
   assert.equal(await state(),before);
   await photo('#001122');assert(await loc('sewMap').isHidden());assert.equal(await status.textContent(),'')
  }
  assert.deepEqual(errors,[]);
  console.log('OK SewFormer en Edge · paneles, comparación sin escala, descarga bloqueada, descarte y cambio de foto')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
