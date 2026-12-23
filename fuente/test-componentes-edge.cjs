// SPDX-License-Identifier: MPL-2.0
// Recorrido desde Inicio y controles aislados. La muestra existe solo en esta prueba.
const assert = require('node:assert/strict')
const path = require('node:path')
const {pathToFileURL} = require('node:url')
const {mkdirSync} = require('node:fs')
const {chromium} = require('playwright-core')

function muestra() {
  const icono = nombre => `<svg class="hv-icono" aria-hidden="true"><use href="#hv-${nombre}"/></svg>`
  const grupo = (titulo, contenido) => `<section>
    <h2 class="hv-titulo">${titulo}</h2>${contenido}</section>`
  const banco = document.createElement('div')
  banco.id = 'muestra'
  banco.className = 'hv'
  banco.innerHTML = `
    <style>
      #muestra {position:fixed;inset:0;z-index:99999;overflow:auto;background:var(--hv-lienzo)}
      #muestra .franja {padding:16px 32px;gap:16px}
      #muestra .franja strong {margin-right:auto}
      #muestra .ejemplos {display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,480px),1fr));gap:24px;padding:32px}
      #muestra section {display:grid;gap:24px;align-content:start;min-width:0;padding:32px;border-radius:8px;background:var(--hv-panel)}
      #muestra label:has(input.hv-campo) {display:grid;gap:8px;min-width:0}
      #muestra input.hv-campo {width:136px}
      #muestra .hv-titulo {letter-spacing:normal}
      #muestra .hv-aviso {line-height:1.6}
    </style>
    <div class="hv hv-barra hv-grupo franja">
      <strong class="hv-titulo">Hilván · Componentes base</strong>
      <label for="unidad">Unidad</label>
      <select class="hv-campo" id="unidad"><option>cm</option><option>mm</option></select>
      <button class="hv-boton" id="guardar">${icono('save')} Guardar</button>
      <button class="hv-boton hv-plano">${icono('review')} Revisar</button>
      <button class="hv-boton hv-plano">${icono('export')} Exportar</button>
    </div>
    <div class="ejemplos">
      ${grupo('Herramientas y acciones', `
        <div class="hv-grupo">
          <button class="hv-boton" aria-pressed="true">${icono('move')} Mover</button>
          <button class="hv-boton hv-plano">${icono('points')} Puntos</button>
          <button class="hv-boton hv-plano">${icono('measure')} Medir</button>
          <button class="hv-boton hv-plano">${icono('seams')} Uniones</button>
        </div>
        <div class="hv-grupo">
          <button class="hv-boton hv-principal">Aplicar medidas</button>
          <button class="hv-boton">Cancelar</button>
          <button class="hv-boton" disabled>Quitar</button>
        </div>
        <div class="hv-grupo">
          <button class="hv-boton hv-plano" aria-label="Alejar">${icono('minus')}</button>
          <span class="hv-cifra">107 %</span>
          <button class="hv-boton hv-plano" aria-label="Acercar">${icono('plus')}</button>
          <button class="hv-boton hv-plano">${icono('fit')} Todas</button>
        </div>`)}
      ${grupo('Medidas y ajuste', `
        <div>Delantero x2 <span class="hv-nota"> · 42 puntos · Perímetro ≈ 194,43 cm</span></div>
        <div class="hv-grupo">
          <label>Ancho (cm)<input class="hv-campo" id="ancho" inputmode="decimal" value="30,20"></label>
          <label>Alto (cm)<input class="hv-campo" inputmode="decimal" value="72,40"></label>
        </div>
        <div id="ajuste-muestra"></div>`)}
      ${grupo('Estado y recuperación', `
        <div class="hv-grupo"><span role="status">Sin cambios pendientes</span>
          <button class="hv-boton" disabled aria-busy="true">Guardando…</button></div>
        <label>Alto (cm)<input class="hv-campo" aria-invalid="true" aria-describedby="error-medida" value="—"></label>
        <div id="error-medida" class="hv-aviso hv-error" role="alert">${icono('alert')} Ingresá una medida válida.</div>`)}
      ${grupo('Avisos del taller', `
        <div class="hv-aviso" role="status">${icono('alert')}<div><strong>Faltan datos del taller</strong><br>
        7 de 7 piezas · 181 bordes sin margen informado.</div></div>
        <div class="hv-aviso">${icono('alert')} Verificá la escala y las costuras. No usar para corte.</div>`)}
    </div>`
  document.body.append(banco)
  // Reutilizar los botones, el rango y el valor físico que ya genera syncTuning.
  const fila = document.querySelector('#controls input[data-adjustment^="w"]').parentElement
  fila.classList.add('hv-ajuste')
  banco.querySelector('#ajuste-muestra').append(fila)
}

function revisar() {
  const problemas = []
  const luz = rgb => rgb.match(/\d+/g).slice(0,3).reduce((s,n,i) => {
    const v = n/255
    return s + [.2126,.7152,.0722][i]*(v <= .04045 ? v/12.92 : ((v+.055)/1.055)**2.4)
  }, .05)
  for (const el of document.querySelectorAll('#muestra, #muestra *')) {
    if (!el.clientWidth) continue
    if (el.scrollWidth > el.clientWidth+1) problemas.push('Desborde '+el.className)
    if (el.matches('svg, use, option, input[type=range]')) continue
    const cs = getComputedStyle(el)
    if (parseFloat(cs.fontSize)<13) problemas.push('Texto chico '+el.className)
    let fondo = el
    while (fondo && getComputedStyle(fondo).backgroundColor==='rgba(0, 0, 0, 0)') fondo = fondo.parentElement
    const ratio = luz(cs.color)/luz(getComputedStyle(fondo).backgroundColor)
    if (Math.max(ratio,1/ratio)<4.5) problemas.push('Contraste '+el.className)
  }
  for (const svg of document.querySelectorAll('#muestra svg')) {
    if (!svg.getBBox().width) problemas.push('Icono sin dibujo')
  }
  return problemas
}

async function probar() {
  const url = pathToFileURL(path.resolve(process.argv[2] || path.join(__dirname,'plantilla.html'))).href
  const salida = process.argv[3]
  if (salida) mkdirSync(salida,{recursive:true})
  const browser = await chromium.launch({channel:'msedge',headless:true})
  try {
    for (const width of [1440,1280]) {
      const page = await browser.newPage({viewport:{width,height:900},offline:true,colorScheme:'dark'})
      const errores = []
      page.on('pageerror',e=>errores.push(e.message))
      page.setDefaultTimeout(6000)
      const foto = nombre => salida && page.screenshot({path:path.join(salida,nombre+'-'+width+'.png')})
      await page.goto(url)
      await page.locator('#homeSearch').fill('Campera de entrenamiento')
      await page.locator('#sampleDrawing button').filter({hasText:'Campera de entrenamiento'}).click()
      await page.waitForSelector('#partsList .active')
      await foto('prenda')
      await page.locator('#shapeScope').click()
      const estado = () => page.evaluate(()=>JSON.stringify([saveState(),piece,dirty]))
      const antes = await estado()
      await foto('app-actual')
      const l = selector => page.locator(selector)
      assert(await l('#actions #openExports').isVisible())
      assert(await l('#deskUnit').isVisible())
      assert(await l('#pieceSizing').isVisible())
      assert(await l('.foot #compareMeasures').isVisible())
      assert(await l('.foot #scaleAction').isVisible())
      assert(await l('.hud .scaleBox').isHidden())
      assert(await l('.foot').evaluate(el=>el.offsetHeight<=52 && el.scrollWidth<=el.clientWidth+1))
      assert.match(await l('#precisionPanel .boxSize').innerText(),/42 puntos.*194,43 cm/)
      assert(await l('#inspector > strong').isHidden())
      assert(await l('#tools').evaluate(el=>el.getBoundingClientRect().right <= $('partsList').getBoundingClientRect().left))
      await l('#deskUnit').selectOption('mm')
      assert.equal(await l('#displayUnit').inputValue(),'mm')
      assert.equal(await l('#sizeWidth').inputValue(),'302')
      assert.match(await l('#controls label b').first().innerText(),/mm/)
      await l('#deskUnit').selectOption('cm')
      await l('#openExports').click()
      assert(await l('#exports').isVisible())
      await l('#closeExports').click()
      assert(await l('#openExports').evaluate(el=>document.activeElement===el))
      await l('#deskMore summary').first().click()
      await foto('archivo')
      await l('#fileExport').click()
      assert(await l('#exports').isVisible())
      await l('#closeExports').click()
      assert(await l('#deskMore summary').first().evaluate(el=>document.activeElement===el))
      await l('#deskLayout').click()
      await foto('avanzado')
      await l('#deskLayout').click()
      assert.equal(await estado(),antes)
      await l('#textSize').click()
      assert.equal(await l('#textSize').innerText(),'A−')
      await l('#textSize').click()
      assert.equal(await l('#textSize').innerText(),'A+')
      await l('#more').click()
      await l('#less').click()
      await l('#fit').click()
      assert.equal(await estado(),antes)
      await page.evaluate(muestra)
      const familias = await page.evaluate(async () => {
        await document.fonts.ready
        return Array.from(document.fonts).filter(f=>f.status==='loaded').map(f=>f.family.replace(/['"]/g,'')).sort()
      })
      assert.deepEqual(familias,['IBM Plex Mono','IBM Plex Sans','Lora'])
      const control = selector => page.locator('#muestra '+selector)
      await control('#unidad').focus()
      await page.keyboard.press('Tab')
      assert.equal(await page.evaluate(()=>document.activeElement.id),'guardar')
      assert.equal(await control('#guardar').evaluate(e=>getComputedStyle(e).outlineWidth),'3px')
      await control('button[aria-pressed]').hover()
      assert.deepEqual(await page.evaluate(revisar),[])
      await foto('componentes')
      await control('#ancho').click()
      await control('#ancho').fill('30,25')
      assert.equal(await control('#ancho').inputValue(),'30,25')
      const barra = control('.hv-ajuste input')
      const valor = control('.hv-ajuste b')
      assert.equal(await valor.textContent(),'0 cm')
      await control('.stepUp').click()
      assert.equal(await barra.inputValue(),'1')
      assert.match(await valor.textContent(),/^\+\d+(,\d+)? cm$/)
      assert.equal(await valor.textContent(),await barra.getAttribute('aria-valuetext'))
      await control('.stepDown').click()
      assert.equal(await valor.textContent(),'0 cm')
      await barra.press('ArrowLeft')
      assert.match(await valor.textContent(),/^-\d+(,\d+)? cm$/)
      await barra.press('ArrowRight')
      assert.equal(await valor.textContent(),'0 cm')
      assert(await control('[aria-busy]').isDisabled())
      await page.evaluate(()=>document.documentElement.style.fontSize='125%')
      assert.deepEqual(await page.evaluate(revisar),[])
      await page.evaluate(()=>{
        const fila = document.querySelector('#muestra .hv-ajuste')
        fila.classList.remove('hv-ajuste')
        document.querySelector('#controls').prepend(fila)
        document.querySelector('#muestra').remove()
        document.documentElement.style.fontSize=''
      })
      assert.equal(await estado(),antes)
      assert.deepEqual(errores,[])
      const controlReal = l('#controls input[data-adjustment^="w"]').first()
      const inicial = Number(await controlReal.inputValue())
      await l('#controls .stepUp').first().click()
      assert.equal(Number(await controlReal.inputValue()),inicial+1)
      await l('#controls .stepDown').first().click()
      assert.equal(Number(await controlReal.inputValue()),inicial)
      await l('#sizeWidth').fill('31,2')
      await l('#sizeApply').click()
      assert.equal(await l('#sizeWidth').inputValue(),'31,2')
      assert(await l('#widthChange').isVisible())
      assert.equal(await l('#widthChange').innerText(),'+1,00')
      assert.match(await l('#saveStatus').innerText(),/Cambios sin guardar/)
      await foto('medidas')
      await l('#undo').click()
      assert.equal(await l('#sizeWidth').inputValue(),'30,2')
      assert.deepEqual(errores,[])
      await page.close()
      console.log('OK componentes · '+width+' px · contraste, foco, texto al 125 % y proyecto intacto')
    }
  } finally { await browser.close() }
}
probar().catch(e=>{console.error(e);process.exitCode=1})
