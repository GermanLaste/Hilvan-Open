// SPDX-License-Identifier: MPL-2.0
// Prueba externa del selector. Los ejemplos de --auto usan rutas explícitas para evitar recursión.
const assert = require('node:assert/strict')
const { spawnSync } = require('node:child_process')
const { join } = require('node:path')

function check(status, ...args) {
  const result = spawnSync(process.execPath, [join(__dirname, 'test-rapido.cjs'), ...args], {
    encoding: 'utf8', timeout: 30000
  })
  if (result.error) throw result.error
  const output = result.stdout + result.stderr
  assert.equal(result.status, status, output)
  return output
}

const help = check(0, '--ayuda')
assert.match(help, /Casos de mesa .*ficha-ia.*escala/)
assert.match(help, /Pruebas disponibles en Edge .*ficha-tecnica/)
assert.doesNotMatch(help, /^OK /m)

// Un error al final de la lista debe frenar antes del primer caso válido.
for (const args of [['--caso'], ['--caso', 'mesa', 'inexistente'], ['--caso', 'd82'],
  ['--edge'], ['--edge', 'ficha-tecnica', '../inexistente'], ['--casos']]) {
  const output = check(1, ...args)
  assert.match(output, /No se ejecutó ninguna prueba/)
  assert.doesNotMatch(output, /^OK /m)
}

const selected = check(0, '--caso', 'escala', 'ficha-ia', 'escala')
const times = [...selected.matchAll(/^  ([a-z-]+) · \d+ ms\r?$/gm)]
assert.deepEqual(times.map(match => match[1]), ['escala', 'ficha-ia'], selected)
assert.match(selected, /^OK escala /m)
assert.match(selected, /^OK ficha IA /m)
assert.doesNotMatch(selected, /^OK (D82|inicio|· Sintaxis)/m)
console.log('OK selector · ayuda, argumentos inválidos, orden, aislamiento y duplicados')

const { readFileSync, readdirSync } = require('node:fs')
const { changedFiles, plan, modules } = require('./pruebas-por-cambio.cjs')
const dirty = changedFiles(__dirname, (command, args) => {
  assert.equal(command, 'git')
  for (const flag of ['status', '--porcelain=v1', '-z', '--untracked-files=all', '--no-renames'])
    assert(args.includes(flag))
  return { status: 0, stdout: ' M fuente/mesa.css\0D  fuente/paneles.js\0A  fuente/manga-mesa.js\0?? Abrir Hilván.html\0' }
})
assert.deepEqual(dirty, ['fuente/mesa.css', 'fuente/paneles.js', 'fuente/manga-mesa.js', 'Abrir Hilván.html'])
assert.equal(changedFiles(__dirname, () => ({ status: 128 })), null)
assert.deepEqual(changedFiles(__dirname, () => ({ status: 0, stdout: '' })), [])
const edge = new Set(readdirSync(__dirname).filter(f => /^test-.*-edge\.cjs$/.test(f))
  .map(f => f.slice(5, -9)))
const known = new Set(help.match(/Casos de mesa · ([^\r\n]+)/)[1].split(', '))
const template = readFileSync(join(__dirname, 'plantilla.html'), 'utf8')
for (const [, file] of template.matchAll(/<script src="([\w-]+\.js)"><\/script>/g)) {
  const rule = plan(['fuente/' + file], edge)
  assert(!rule.quick && (rule.cases.size || rule.edge.size || rule.jobs.size), 'Falta una regla para ' + file)
}
const all = plan([...modules.keys(), 'fuente/mesa.css', 'fuente/plantilla.html'], edge)
for (const name of all.cases) assert(known.has(name), 'Caso desconocido · ' + name)
for (const name of all.edge) assert(edge.has(name), 'Prueba de Edge desconocida · ' + name)
for (const files of [null, [], ['fuente/nuevo.js']]) assert(plan(files, edge).quick)
assert(plan(['web/practica.js'], edge).web)
assert(plan(['fuente/Conector.cs'], edge).windows)
assert(plan(['PROMPTS.md'], edge).jobs.has('borrador'))
assert.equal(plan(['docs/guia.md'], edge).cases.size, 0)
const preview = check(0, '--auto', '--plan', '.\\fuente\\ficha-tecnica.js',
  'fuente/test-ficha-tecnica-edge.cjs', 'fuente/ficha-ia.js')
assert.equal(preview.match(/▶ node fuente\/test-ficha-tecnica-edge.cjs/g)?.length, 1)
assert.match(preview, /--caso escala ficha-ia\r?$/m)
assert.doesNotMatch(preview, /^OK /m)
assert.doesNotMatch(check(1, '--auto', '--desconocido'), /^OK /m)
const automatic = check(0, '--auto', 'fuente/ficha-ia.js')
assert.match(automatic, /^OK ficha IA /m)
assert.match(automatic, /^OK escala /m)
assert.doesNotMatch(automatic, /--rapido|-edge\.cjs/)
console.log('OK selección automática · módulos, rutas, casos, Edge, deduplicación y vista previa')
