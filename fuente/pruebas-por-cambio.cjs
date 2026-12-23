// SPDX-License-Identifier: MPL-2.0
// Selección local para iterar. La integración final se mantiene aparte.
const { spawnSync } = require('node:child_process')

function changedFiles(root, run = spawnSync) {
  // Sin detección de renombres, Git entrega origen y destino por separado.
  const result = run('git', ['--no-optional-locks', 'status', '--porcelain=v1', '-z',
    '--untracked-files=all', '--no-renames', '--', '.'], { cwd: root, encoding: 'utf8' })
  if (result.error || result.status !== 0) return null
  return result.stdout.split('\0').filter(Boolean).map(entry => entry.slice(3))
}

// Archivo de fuente, casos de mesa, pruebas de Edge. Un cambio puede tocar varios grupos.
const rules = [
  ['sewformer', 'sewformer', 'sewformer'],
  ['sam2', 'foto silueta', 'sam2 vision-local'],
  ['vision-local', 'foto seleccion silueta', 'vision-local'],
  ['diseno-foto', 'foto detalles', 'diseno-foto recorte-color'],
  ['ficha-ia', 'ficha-ia escala'],
  ['ficha-tecnica', 'escala', 'ficha-tecnica'],
  ['taller', 'mesa escala', 'ficha-tecnica archivos'],
  ['revision avisos-trazo', 'referencia escala', 'avisos-trazo ficha-tecnica'],
  ['ads cad', 'escala', 'archivos'],
  ['motor moldes mesa', 'escala referencia ajustes ficha-ia', 'archivos medidas-pieza'],
  ['interfaz inicio ayuda', 'mesa referencia', 'interfaz biblioteca'],
  ['preferencias', 'mesa escala', 'tema'],
  ['ajuste-costuras', 'referencia costuras punos', 'costuras'],
  ['costuras costuras-catalogo', 'referencia costuras', 'costuras'],
  ['ajustes torso deportiva entrenamiento catalogo freesewing sharewear', 'ajustes costuras', 'catalogo'],
  ['campera', 'campera tramos', 'delantero doble'],
  ['recorte-manga manga-mesa', 'manga tramos', 'pares-manga doble marcas-doble'],
  ['foco-recortes', 'mesa', 'foco'],
  ['paneles', 'paneles campera', 'traslado'],
  ['uniones tramos', 'tramos referencia', 'tramos pares'],
  ['detalles', 'detalles', 'detalles'],
  ['medidas-pieza', 'escala', 'medidas-pieza'],
  ['piezas', 'escala', 'piezas recorte-color'],
  ['foto-dxf foto-lote geometria-lote prendas lectura-visual construccion silueta referencia', 'foto seleccion detalles silueta', 'foto-molde'],
  ['producto', 'detalles', 'boceto'],
  ['boceto-color', 'detalles', 'boceto-color recorte-color'],
  ['recorte-color', 'detalles', 'recorte-color'],
  ['boceto-bolsillos', 'detalles', 'boceto-bolsillos'],
  ['boceto-mangas', 'manga', 'boceto-mangas'],
  ['boceto-recortes', 'campera', 'boceto-recortes']
]
const modules = new Map()
for (const [files, cases, edge = ''] of rules) {
  for (const name of files.split(' ')) modules.set('fuente/' + name + '.js', { cases, edge })
}

function selection(file, edgeTests) {
  if (modules.has(file)) return modules.get(file)
  const test = /^fuente\/test-([a-z0-9-]+)-edge\.cjs$/.exec(file)
  if (test && edgeTests.has(test[1])) return { edge: test[1] }
  if (file === 'fuente/mesa.css') return { cases: 'mesa', edge: 'tema interfaz componentes' }
  if (file === 'fuente/tipografia.css') return { edge: 'componentes' }
  if (file === 'fuente/plantilla.html' || file === 'Abrir Hilván.html') return { cases: 'mesa', edge: 'interfaz componentes' }
  if (/^fuente\/(recorte-plano|test-recorte)\.js$/.test(file)) return { cases: 'campera', job: 'recorte' }
  if (/^fuente\/(test-)?validar-fotos\.cjs$/.test(file)) return { job: 'validar-fotos' }
  if (file.startsWith('borrador/') || file === 'fuente/test-borrador.js' || file === 'PROMPTS.md')
    return { cases: 'ficha-ia foto', job: 'borrador' }
  if (/^fuente\/(test-rapido|test-comandos|pruebas-por-cambio)\.cjs$/.test(file) ||
      file === '.github/workflows/pruebas.yml') return { quick: true, job: 'comandos' }
  if (file === 'fuente/test.js') return { quick: true }
  if (/^fuente\/.*\.(cs|ps1|txt)$/.test(file) || file.endsWith('.cmd'))
    return { cases: 'foto ficha-ia escala', windows: true }
  if (/\.md$/i.test(file) || file.startsWith('docs/')) return { docs: true }
  if (file.startsWith('web/') || file === 'vercel.json') return { web: true }
  return { quick: true, fallback: true }
}

function plan(files, edgeTests) {
  const cases = new Set(), edge = new Set(), jobs = new Set(), reasons = []
  let quick = !files?.length, web = false, windows = false
  if (quick) reasons.push((files ? 'Sin cambios visibles' : 'Git no disponible') + ' → pruebas rápidas')
  for (const file of new Set(files || [])) {
    const rule = selection(file, edgeTests)
    const why = []
    if (rule.quick) {
      quick = true
      why.push(rule.fallback ? 'sin regla específica, pruebas rápidas' : 'pruebas rápidas')
    }
    if (rule.cases) {
      rule.cases.split(' ').forEach(name => cases.add(name))
      why.push('mesa · ' + rule.cases)
    }
    if (rule.edge) {
      rule.edge.split(' ').forEach(name => edge.add(name))
      why.push('Edge · ' + rule.edge)
    }
    if (rule.job) { jobs.add(rule.job); why.push(rule.job) }
    if (rule.web) { web = true; why.push('demo web local') }
    if (rule.windows) { windows = true; why.push('integración de Windows al cierre') }
    if (rule.docs) why.push('documentación, sin pruebas de mesa')
    reasons.push(JSON.stringify(file) + ' → ' + why.join(' / '))
  }
  return { cases, edge, jobs, reasons, quick, web, windows }
}

module.exports = { changedFiles, plan, modules }
