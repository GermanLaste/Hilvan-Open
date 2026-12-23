// SPDX-License-Identifier: MPL-2.0
// El recorrido por defecto se comparte con GitHub Actions y no requiere paquetes.
const { readdirSync, readFileSync } = require('node:fs')
const { join, resolve } = require('node:path')
const { Script, compileFunction } = require('node:vm')
const { spawnSync } = require('node:child_process')
const root = resolve(__dirname, '..')
const [mode, ...requested] = process.argv.slice(2)
const auto = mode === '--auto'
const preview = auto && requested[0] === '--plan'
if (mode === '--caso') {
  run('fuente/test.js', '--fuentes', '--caso', ...requested)
  process.exit(0)
}
const edgeTests = new Map()
for (const entry of readdirSync(__dirname, { withFileTypes: true })) {
  const match = /^test-([a-z0-9-]+)-edge\.cjs$/.exec(entry.name)
  if (entry.isFile() && match) edgeTests.set(match[1], entry.name)
}
const paths = requested.slice(preview ? 1 : 0).map(file => file.replaceAll('\\', '/').replace(/^\.\//, ''))
const invalidPath = file => !file || file.startsWith('-') || /^(\/|[a-z]:)|(^|\/)\.\.(\/|$)/i.test(file)
if (auto ? paths.some(invalidPath) :
    mode !== undefined && (mode !== '--edge' || !requested.length || requested.some(name => !edgeTests.has(name)))) {
  const help = mode === '--ayuda' && !requested.length
  if (!help) console.error('Revisá las opciones. No se ejecutó ninguna prueba.')
  console.log('node fuente/test-rapido.cjs                 · Pruebas rápidas sin paquetes')
  console.log('node fuente/test-rapido.cjs --auto [--plan] [RUTA…] · Elegir por cambios de Git o rutas del proyecto. --plan sólo muestra la selección')
  console.log('node fuente/test-rapido.cjs --caso NOMBRE…  · Sólo los casos elegidos de la mesa simulada')
  console.log('node fuente/test-rapido.cjs --edge NOMBRE…  · Suma pruebas sobre la plantilla local con Edge y playwright-core')
  console.log('node fuente/test.js --fuentes              · Mesa simulada completa sin compilar')
  console.log('Pruebas disponibles en Edge · ' + [...edgeTests.keys()].sort().join(', '))
  if (help) run('fuente/test.js', '--fuentes', '--listar')
  process.exit(help ? 0 : 1)
}
function run(...args) {
  console.log('▶ node ' + args.join(' '))
  if (preview) return
  const result = spawnSync(process.execPath, args, { cwd: root, stdio: 'inherit' })
  if (result.error) throw result.error
  if (result.status !== 0) process.exit(result.status || 1)
}
const scripts = { recorte: 'test-recorte.js', borrador: 'test-borrador.js',
  'validar-fotos': 'test-validar-fotos.cjs', comandos: 'test-comandos.cjs' }
const basic = ['recorte', 'borrador', 'validar-fotos']
const { plan, changedFiles } = require('./pruebas-por-cambio.cjs')
const chosen = auto ? plan(paths.length ? paths : changedFiles(root), edgeTests)
  : { quick: true, jobs: [], cases: new Set(), edge: new Set(requested) }
if (auto) {
  console.log('Selección automática · ' + (paths.length ? 'rutas indicadas' : 'cambios locales'))
  for (const reason of chosen.reasons) console.log('  ' + reason)
  if (chosen.windows) console.log('Pendiente de Windows · ejecutá ./fuente/compilar.ps1 para probar el conector y las cuatro variantes.')
}
for (const name of chosen.edge) {
  if (!edgeTests.has(name)) throw Error('Falta la prueba de Edge · ' + name)
}
if (preview) console.log('▶ Sintaxis de fuente, borrador y web')
else syntax()
const jobs = new Set([...(chosen.quick ? basic : []), ...chosen.jobs])
for (const job of jobs) run('fuente/' + scripts[job])
if (chosen.quick || chosen.cases.size) {
  run('fuente/test.js', '--fuentes', chosen.quick ? '--rapido' : '--caso', ...chosen.cases)
}
if (!auto) console.log('OK · Pruebas rápidas de Hilván')
for (const name of chosen.edge) run('fuente/' + edgeTests.get(name), 'fuente/plantilla.html')
if (chosen.web) {
  const out = preview ? '<carpeta temporal>' : require('node:fs').mkdtempSync(join(require('node:os').tmpdir(), 'hilvan-web-'))
  run('web/preparar.cjs', out)
  run('web/test-web.cjs', out)
}
if (auto && !preview) console.log('OK · Selección local de Hilván')

function syntax() {
  let count = 0
  // Compilar sin ejecutar. Los scripts del navegador se cargan al nivel superior.
  // Los módulos de Node reciben los parámetros de CommonJS.
  for (const folder of ['fuente', 'borrador', 'web']) {
    const directory = join(root, folder)
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      if (!entry.isFile() || !/\.c?js$/.test(entry.name)) continue
      const filename = join(folder, entry.name)
      const code = readFileSync(join(root, filename), 'utf8')
      if (entry.name.endsWith('.cjs') || (folder === 'fuente' && /^test[-.]/.test(entry.name))) {
        compileFunction(code, ['exports', 'require', 'module', '__filename', '__dirname'], { filename })
      } else {
        new Script(code, { filename })
      }
      count++
    }
  }
  console.log('OK · Sintaxis de', count, 'archivos')
}
