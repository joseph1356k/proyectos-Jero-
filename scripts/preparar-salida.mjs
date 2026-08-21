/**
 * Arma la carpeta que Vercel publica.
 *
 * El repo tiene dos cosas que conviven: la landing de Pike (un proyecto Vite
 * dentro de pike-landing/) y la herramienta de referentes (HTML suelto en la
 * raíz). Vercel sirve una sola carpeta, así que aquí se juntan:
 *
 *   dist/                 ← la landing, en la raíz del dominio
 *   dist/referentes.html  ← la herramienta de la Etapa 2
 *   dist/referentes/
 */
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs'
import { join } from 'node:path'

const SALIDA = 'dist'
const LANDING = join('pike-landing', 'dist')
const EXTRAS = ['referentes.html', 'referentes']

if (!existsSync(LANDING)) {
  console.error(
    'No existe ' + LANDING + '. El build de la landing no corrió o falló antes de llegar aquí.',
  )
  process.exit(1)
}

rmSync(SALIDA, { recursive: true, force: true })
mkdirSync(SALIDA, { recursive: true })

cpSync(LANDING, SALIDA, { recursive: true })
console.log('landing → ' + SALIDA)

for (const extra of EXTRAS) {
  if (!existsSync(extra)) {
    console.log('se omite ' + extra + ': no está en el repo')
    continue
  }
  cpSync(extra, join(SALIDA, extra), { recursive: true })
  console.log(extra + ' → ' + join(SALIDA, extra))
}

console.log('contenido publicado: ' + readdirSync(SALIDA).join(', '))
