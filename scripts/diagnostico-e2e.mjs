import {
  mkdir,
  mkdtemp,
  readFile,
  rmdir,
  rm,
  writeFile,
} from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import process from 'node:process'
import { parseSync } from '@babel/core'
import cypress from 'cypress'
import { preview } from 'vite'
import { rutaProduccion } from '../ruta-produccion.js'

const navegacion = 'cypress/e2e/navegacion.cy.js'
const escenarios = {
  D01: { spec: navegacion, total: 5 },
  D02: { spec: navegacion, prueba: 'E2E-03', total: 1 },
  D03: { spec: navegacion, prueba: 'E2E-04', total: 1 },
  D04: {
    spec: [
      'cypress/e2e/arranque.cy.js',
      'cypress/e2e/entorno.cy.js',
      navegacion,
    ],
    total: 7,
  },
  D05: { total: 9 },
}
const parametros = process.argv.slice(2)
const observar = parametros.includes('--observar')
const [id, referencia, ...extras] = parametros.filter(
  (arg) => arg !== '--observar',
)
const escenario = escenarios[id === 'D06' ? referencia : id]
if (
  !Object.hasOwn(escenarios, id === 'D06' ? referencia : id) ||
  extras.length ||
  (id !== 'D06' && referencia)
) {
  throw new Error(
    'Uso: node scripts/diagnostico-e2e.mjs D01..D05 [--observar] o D06 D01..D05 [--observar]',
  )
}

const port = Number(process.env.E2E_PORT ?? 4173)
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('E2E_PORT debe ser un puerto TCP entre 1 y 65535.')
}

const directorio = process.env.DIAGNOSTICO_E2E_DIR
  ? resolve(process.env.DIAGNOSTICO_E2E_DIR)
  : await mkdtemp(join(tmpdir(), `latitud-sur-${id}-`))
await mkdir(directorio, { recursive: true })
const baseUrl = `http://127.0.0.1:${port}`
const config = { baseUrl, screenshotsFolder: join(directorio, 'capturas') }
if (id === 'D06') config.forceHttp1 = true
process.env.DIAGNOSTICO_E2E_DIR = directorio
process.env.DIAGNOSTICO_E2E_OBSERVAR = observar ? '1' : '0'

// Las pruebas individuales conservan sus declaraciones y aserciones originales.
async function seleccionarPrueba(nombre, spec) {
  const fuente = await readFile(navegacion, 'utf8')
  const ast = parseSync(fuente, { babelrc: false, configFile: false })
  const suite = ast.program.body.find(
    (nodo) => nodo.expression?.callee?.name === 'describe',
  )
  const pruebas = suite?.expression.arguments[1].body.body
  if (!pruebas?.every((nodo) => nodo.expression?.callee?.name === 'it')) {
    throw new Error(
      'La estructura del spec cambió y la selección requiere revisión.',
    )
  }
  const seleccion = pruebas.filter((nodo) =>
    nodo.expression.arguments[0].value.startsWith(`${nombre} `),
  )
  if (seleccion.length !== 1)
    throw new Error(`Selección no inequívoca para ${nombre}.`)
  await writeFile(
    spec,
    fuente.slice(0, pruebas[0].start) +
      fuente.slice(seleccion[0].start, seleccion[0].end) +
      fuente.slice(pruebas.at(-1).end),
  )
}

let carpetaTemporal
let specTemporal
let servidor
// Un cierre prematuro del proceso de Cypress no equivale a una ejecución aprobada.
process.exitCode = 1
try {
  let { spec } = escenario
  if (escenario.prueba) {
    carpetaTemporal = await mkdtemp('cypress/seleccion-diagnostico-')
    specTemporal = `${carpetaTemporal.replaceAll('\\', '/')}/navegacion-${escenario.prueba}.cy.js`
    await seleccionarPrueba(escenario.prueba, specTemporal)
    spec = specTemporal
    config.specPattern = spec
  }

  globalThis.console.log(
    JSON.stringify({ id, referencia, spec, observar, config, directorio }),
  )
  servidor = await preview({
    preview: { host: '127.0.0.1', port, strictPort: true },
  })
  const respuesta = await globalThis.fetch(baseUrl + rutaProduccion, {
    signal: globalThis.AbortSignal.timeout(5000),
  })
  if (!respuesta.ok || !(await respuesta.text()).includes('id="root"')) {
    throw new Error(
      `Vite Preview no sirvió la aplicación en ${rutaProduccion}.`,
    )
  }

  const resultado = await cypress.run({
    testingType: 'e2e',
    browser: 'chrome',
    configFile: 'cypress.diagnostico.config.js',
    config,
    ...(spec ? { spec } : {}),
  })
  const resumen = resultado.runs?.map((run) => ({
    spec: run.spec.relative,
    stats: run.stats,
    error: run.error,
    tests: run.tests?.map(({ title, state, displayError }) => ({
      title,
      state,
      displayError,
    })),
  }))
  await writeFile(
    join(directorio, 'resultado.json'),
    JSON.stringify(
      {
        id,
        referencia,
        observar,
        totalEsperado: escenario.total,
        version: resultado.cypressVersion,
        navegador: resultado.browserVersion,
        fallos: resultado.failures,
        mensaje: resultado.message,
        total: resultado.totalTests,
        resumen,
      },
      null,
      2,
    ),
  )
  if (resultado.failures) globalThis.console.error(resultado.message)
  if (resultado.totalTests !== escenario.total)
    globalThis.console.error(`Se esperaban ${escenario.total} pruebas.`)
  if (
    !resultado.failures &&
    !resultado.totalFailed &&
    resultado.totalPassed === escenario.total &&
    resultado.totalTests === escenario.total
  )
    process.exitCode = 0
} finally {
  try {
    await servidor?.close()
  } finally {
    if (specTemporal) await rm(specTemporal, { force: true })
    if (carpetaTemporal) await rmdir(carpetaTemporal)
  }
}
