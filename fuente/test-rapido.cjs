// SPDX-License-Identifier: MPL-2.0
// Mismo recorrido local y en GitHub Actions. No requiere red ni paquetes.
const { readdirSync } = require('node:fs')
const { join, relative, resolve } = require('node:path')
const { spawnSync } = require('node:child_process')
const root = resolve(__dirname, '..')
function run(...args) {
  const result = spawnSync(process.execPath, args, { cwd: root, stdio: 'inherit' })
  if (result.error) throw result.error
  if (result.status !== 0) process.exit(result.status || 1)
}
let count = 0
for (const folder of ['fuente', 'borrador']) {
  const directory = join(root, folder)
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    if (!entry.isFile() || !/\.c?js$/.test(entry.name)) continue
    run('--check', relative(root, join(directory, entry.name)))
    count++
  }
}
console.log('OK · Sintaxis de', count, 'archivos')
run('fuente/test-recorte.js')
run('fuente/test-borrador.js')
run('fuente/test-validar-fotos.cjs')
console.log('OK · Pruebas rápidas de Hilván')
