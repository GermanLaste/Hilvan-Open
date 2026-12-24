// node web/test-web.cjs <URL o directorio> [directorio para capturas]
const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),http=require('node:http')
const input=process.argv[2]||'dist', shots=process.argv[3]
const types={html:'text/html',css:'text/css',js:'text/javascript',svg:'image/svg+xml',webp:'image/webp',png:'image/png',woff2:'font/woff2'}
async function run(){
 let server,base=input
 const browser=await chromium.launch({channel:'msedge',headless:true})
 try{
 if(!input.startsWith('https://')){
  const dir=path.resolve(input)
  server=http.createServer((req,res)=>{
   let name=new URL(req.url,'http://localhost').pathname
   if(name.endsWith('/'))name+='index.html'
   const file=path.resolve(dir,'.'+name)
   if(!file.startsWith(dir+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile())return res.writeHead(404).end()
   res.writeHead(200,{'Content-Type':types[file.split('.').pop()]||'text/plain'})
   fs.createReadStream(file).pipe(res)
  })
  await new Promise(r=>server.listen(0,'127.0.0.1',r))
  base='http://127.0.0.1:'+server.address().port
 }
 const p=await browser.newPage(), errors=[]
 p.setDefaultTimeout(8500)
 async function checkAssets(){
  const icon=await p.getAttribute('link[rel="icon"]','href')
  assert.match(icon,/^data:image\/svg\+xml;base64,/)
  assert.equal(Buffer.from(icon.split(',')[1],'base64').toString(),fs.readFileSync(path.join(__dirname,'recursos/marca.svg'),'utf8'))
  const missing=await p.evaluate(async()=>{
   const fonts=['IBM Plex Sans','IBM Plex Mono','Lora'], missing=[]
   for(const family of fonts){
    const faces=await document.fonts.load('16px "'+family+'"')
    if(!faces.length)missing.push(family)
   }
   return missing
  })
  assert.deepEqual(missing,[],'Faltan tipografías en '+p.url()+' · '+missing.join(', '))
 }
 p.on('pageerror',e=>errors.push(e.message))
 p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
 await p.addInitScript(()=>{window.showSaveFilePicker=undefined})
 await p.goto(base)
 const shot=async name=>{if(shots)await p.screenshot({path:path.join(shots,name+'.png')})}
 const site='https://hilvan-open.vercel.app/'
 for (const en of [false,true]){
  const suffix=en?'en/':''
  assert.equal(await p.getAttribute('html','lang'),en?'en':'es-AR')
  assert.equal(await p.getAttribute('link[rel="canonical"]','href'),site+suffix)
  for(const lang of ['es','en','x-default']){
   assert.equal(await p.getAttribute('link[hreflang="'+lang+'"]','href'),site+(lang==='en'?'en/':''))
  }
  assert.equal(await p.getAttribute('.language','aria-label'),en?'Español':'English')
  assert.equal(await p.getAttribute('.logo','href'),'/'+suffix)
  assert.deepEqual(await p.locator('#menu a[href^="#"]').evaluateAll(links=>links.filter(link=>!document.querySelector(link.hash)).map(link=>link.hash)),[])
  for (const width of [1440,1024,920,820,430,390,366,320]){
   await p.setViewportSize({width,height:width===390?844:900})
   await p.evaluate(()=>document.fonts.ready)
   await shot((en?'english':'web')+width)
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'ancho '+width)
   assert(await p.isVisible('.language'))
  }
  await p.click('#toggle')
  assert(await p.isVisible('#menu'))
  await p.keyboard.press('Escape')
  await p.click('[data-value="0"]')
  assert.equal(await p.inputValue('input'),'0')
  await p.press('input','ArrowRight')
  assert.equal(await p.inputValue('input'),'1')
  assert.equal(await p.getAttribute('input','aria-valuetext'),en?'1% of garment visible':'1% de la prenda visible')
  await p.locator('.language').focus()
  await p.keyboard.press('Enter')
  await p.waitForURL(new URL(en?'/':'/en/',base).href)
 }
 assert.match(await p.locator('footer').innerText(),/© 2026 Autores y colaboradores de Hilván/)
 const source=await p.getByRole('link',{name:'Código fuente',exact:true}).getAttribute('href')
 const ref=source.split('/').pop()
 assert.match(ref,/^(main|[a-f0-9]{40})$/)
 if(process.env.VERCEL_GIT_COMMIT_SHA)assert.equal(ref,process.env.VERCEL_GIT_COMMIT_SHA)
 for(const file of ['NOTICE.md','LICENSE']){
  assert.equal(await p.locator('footer a[href="https://github.com/GermanLaste/Hilvan-Open/blob/'+ref+'/'+file+'"]').count(),1)
 }
 const downloads=await p.locator('a[href$=".zip"]').evaluateAll(links=>links.map(link=>link.href))
 const archive='https://github.com/GermanLaste/Hilvan-Open/archive/'
 assert.deepEqual(downloads,[archive+'refs/tags/v0.24.0-beta.1.zip',...ref==='main'?[]:[archive+ref+'.zip']])
 await p.click('.language')
 await p.waitForURL(new URL('/en/',base).href)
 assert.equal(await p.getAttribute('nav a[href^="https:"]','href'),'https://github.com/GermanLaste/Hilvan-Open/blob/'+ref+'/README.en.md')
 assert.deepEqual(await p.locator('a[href$=".zip"]').evaluateAll(links=>links.map(link=>link.href)),downloads)
 assert.deepEqual(await p.locator('#practicas a[href^="/app/"]').evaluateAll(links=>links.map(link=>link.search)),['?practica=buzo','?practica=campera','?practica=camisa','?practica=pantalon'])
 await p.click('.intro a.btn')
 await p.waitForSelector('#homeJacket',{timeout:server?8500:30000})
 await checkAssets()
 console.log('OK portadas ES/EN, menú, comparación y entrada a la mesa')
 await p.setViewportSize({width:1380,height:880})
 await p.goto(base)
 await p.click('a[href$="=buzo"]')
 await p.waitForSelector('#photoFacts')
 assert.match(await p.innerText('#observedFacts'),/Espalda desconocida/)
 assert((await p.locator('#matches button').count())<=3)
 await p.locator('#matches button').filter({hasText:'Buzo canguro de entrenamiento'}).click()
 assert.match(await p.evaluate(()=>saveState().photo),/^data:image\/png;base64,/)
 await p.locator('#partsList button').filter({hasText:'Bolsillo canguro'}).click()
 await p.click('#showSketch')
 await p.waitForSelector('#liveSketch[src]')
 const sketch=await p.getAttribute('#liveSketch','src')
 await p.fill('#sizeWidth','38')
 await p.click('#sizeApply')
 await p.waitForFunction(previous=>$('liveSketch').src!==previous,sketch)
 assert.equal(await p.evaluate(()=>Math.round(box(points(selectedShape().nodes)).w*mm)),380)
 await p.click('#fit')
 const mark=await p.locator('[data-placement]').boundingBox()
 await p.mouse.move(mark.x+mark.width/2,mark.y+mark.height*.68)
 await p.mouse.down()
 assert.equal(await p.evaluate(()=>drag?.kind),'placement')
 await p.mouse.move(mark.x+mark.width/2+6,mark.y+mark.height*.68-12,{steps:5})
 await p.mouse.up()
 assert.equal(await p.evaluate(()=>saveState().placements?.length),1)
 await shot('buzo')
 console.log('OK demo del buzo, lectura simulada, ancho, boceto y ubicación')
 for(const [i,name] of ['campera','camisa','pantalon'].entries()){
  await p.setViewportSize({width:i===1?390:1380,height:880})
  await p.goto(base)
  await p.click('a[href$="='+name+'"]')
  await p.waitForSelector('#lessonNext')
  await p.click('#lessonNext')
  await p.click('#seamGrow')
  assert.equal(await p.locator('#seamChoice option:checked').innerText(),['Boca de manga y puño','Escote, pie y cuello','Cintura y pretina'][i])
  await p.click('#seamApply')
  const dl=p.waitForEvent('download')
  await p.click('#lessonNext')
  const project=await (await dl).path()
  const read=()=>p.evaluate(()=>JSON.stringify(saveState()))
  const saved=await read()
  assert.equal(fs.readFileSync(project,'utf8'),saved)
  await p.reload()
  await p.setInputFiles('#load',{name:'prueba.json',mimeType:'application/json',buffer:Buffer.from(saved)})
  await p.waitForFunction(()=>Object.keys(ops).length>0)
  assert.equal(await read(),saved)
  console.log('OK '+name+', ajuste, guardado y reapertura')
 }
 if(server&&ref==='main'){
  await p.goto(require('node:url').pathToFileURL(path.resolve(input,'demo-buzo.html')).href)
  await p.waitForSelector('#photoFacts')
  await checkAssets()
  assert.match(await p.locator('#matches').innerText(),/Buzo canguro de entrenamiento/)
  console.log('OK demo local sin servidor')
 }
 assert.deepEqual(errors,[])
 }finally{server?.close();await browser.close()}
}
run().catch(e=>{console.error(e.message.slice(0,480),e.stack.split('\n').slice(-2));process.exitCode=1})
