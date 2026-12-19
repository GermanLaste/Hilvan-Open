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
 p.on('pageerror',e=>errors.push(e.message))
 p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
 await p.addInitScript(()=>{window.showSaveFilePicker=undefined})
 await p.goto(base)
 assert.match(await p.locator('footer').innerText(),/© 2026 Autores y colaboradores de Hilván/)
 const source=await p.getByRole('link',{name:'Código fuente',exact:true}).getAttribute('href')
 const ref=source.split('/').pop()
 assert.match(ref,/^(main|[a-f0-9]{40})$/)
 if(process.env.VERCEL_GIT_COMMIT_SHA)assert.equal(ref,process.env.VERCEL_GIT_COMMIT_SHA)
 for(const file of ['NOTICE.md','LICENSE']){
  assert.equal(await p.locator('footer a[href="https://github.com/GermanLaste/Hilvan-Open/blob/'+ref+'/'+file+'"]').count(),1)
 }
 const shot=async name=>{if(shots)await p.screenshot({path:path.join(shots,name+'.png')})}
 for (const width of [1440,1024,820,390,320]){
  await p.setViewportSize({width,height:width===390?844:900})
  await p.evaluate(()=>document.fonts.ready)
  await shot('web'+width)
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'ancho '+width)
 }
 await p.click('#toggle')
 assert(await p.isVisible('#menu'))
 await p.keyboard.press('Escape')
 await p.click('[data-value="0"]')
 assert.equal(await p.inputValue('input'),'0')
 await p.press('input','ArrowRight')
 assert.equal(await p.inputValue('input'),'1')
 assert.equal(await p.locator('a[href$=".zip"]').count(),2)
 await p.click('.intro a.btn')
 await p.waitForSelector('#homeJacket')
 console.log('OK portada, menú, comparación y entrada a la mesa')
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
 assert.deepEqual(errors,[])
 }finally{server?.close();await browser.close()}
}
run().catch(e=>{console.error(e.message.slice(0,480),e.stack.split('\n').slice(-2));process.exitCode=1})
