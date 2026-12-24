// node web/preparar.cjs [directorio de salida]
const fs = require('node:fs')
const path = require('node:path')
const src = path.resolve(__dirname, '../fuente')
const out = path.resolve(process.argv[2] || path.join(__dirname, '../dist'))
const copy = (from, to) => fs.copyFileSync(path.join(__dirname, from), path.join(out, to))
for (const folder of ['recursos','app','en']) fs.mkdirSync(path.join(out,folder),{recursive:true})
for (const file of ['sitio.css','sitio.js']) copy(file,file)
const sha = process.env.VERCEL_GIT_COMMIT_SHA
const ref = /^[a-f0-9]{40}$/.test(sha) ? sha : 'main'
for (const [file,target,download] of [
 ['index.html','index.html','ZIP de esta revisión web · en desarrollo'],
 ['en.html','en/index.html','Download this development build (ZIP)']
]){
 const home = fs.readFileSync(path.join(__dirname,file),'utf8')
  .replaceAll('Hilvan-Open/tree/main','Hilvan-Open/tree/'+ref)
  .replaceAll('Hilvan-Open/blob/main/','Hilvan-Open/blob/'+ref+'/')
  .replace('<!-- Descarga de esta revisión -->',ref==='main'?'':`<a class="link" href="https://github.com/GermanLaste/Hilvan-Open/archive/${ref}.zip">${download} <svg><use href="#download"/></svg></a>`)
 fs.writeFileSync(path.join(out,target),home)
}
for (const file of ['campera.webp','marca.svg','trazo.svg','dm-sans.woff2','newsreader.woff2','italic.woff2','dm-sans-LICENSE.txt','newsreader-LICENSE.txt']) copy('recursos/'+file,'recursos/'+file)
copy('../docs/mesa-nocturna.png','recursos/mesa.png')
copy('../LICENSE','LICENSE.txt')
copy('../NOTICE.md','NOTICE.md')
let html = fs.readFileSync(path.join(src,'plantilla.html'),'utf8')
const modules = [...html.split('<!-- Fuentes locales -->')[1].matchAll(/<script src="([\w-]+\.js)"><\/script>/g)].map(m=>m[1])
if (modules.at(-1)!=='inicio.js' || modules[0]!=='motor.js') throw Error('Orden de módulos desconocido')
const styles = ['tipografia.css','mesa.css']
for (const file of [...modules,...styles]) copy('../fuente/'+file,'app/'+file)
for (const file of styles) html = html.replace('href="'+file+'"','href="/app/'+file+'"')
copy('practica.js','app/practica.js')
// La política de la mesa solo admite imágenes embebidas o generadas en la sesión.
const icon = fs.readFileSync(path.join(__dirname,'recursos/marca.svg'),'base64')
html = html.replaceAll('<script src="','<script src="/app/')
  .replace('<title>', '<link rel="icon" href="data:image/svg+xml;base64,'+icon+'"><title>')
  .replace('<li id="productFolder">','<li id="productFolder">La extensión requiere la versión local. <a href="https://github.com/GermanLaste/Hilvan-Open/archive/refs/tags/v0.24.0-beta.1.zip">Descargá el ZIP</a>, extraelo y abrí Abrir Hilván.html. ')
  .replace('</html>', '<script src="/app/practica.js"></script></html>')
fs.writeFileSync(path.join(out,'app/index.html'),html)
// Atajo local con las mismas fuentes de la web, sin iniciar un servidor.
if(ref==='main'){
 const demo=html.replace('<html lang="es">','<html lang="es" data-practica="buzo">')
   .replaceAll('="/app/','="./app/')
 fs.writeFileSync(path.join(out,'demo-buzo.html'),demo)
}
console.log('Mesa preparada con '+modules.length+' módulos en '+out)
