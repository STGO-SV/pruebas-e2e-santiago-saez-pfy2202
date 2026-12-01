import { appendFileSync } from 'node:fs'
import { join } from 'node:path'
import { defineConfig } from 'cypress'
import original from './cypress.config.js'
import { observarChrome } from './scripts/observar-cdp.mjs'

export default defineConfig({
  ...original,
  e2e: {
    ...original.e2e,
    setupNodeEvents(on, config) {
      original.e2e.setupNodeEvents(on, config)
      const directorio = process.env.DIAGNOSTICO_E2E_DIR
      const guardar = (archivo, dato) => {
        if (directorio) {
          appendFileSync(join(directorio, archivo), `${JSON.stringify(dato)}\n`)
        }
      }
      const escribir = (tipo, datos) =>
        guardar('cypress-eventos.jsonl', {
          hora: new Date().toISOString(),
          tipo,
          datos,
        })

      on('before:run', () => {
        const {
          baseUrl,
          pageLoadTimeout,
          testIsolation,
          retries,
          specPattern,
          forceHttp1,
        } = config
        escribir('config', {
          baseUrl,
          pageLoadTimeout,
          testIsolation,
          retries,
          specPattern,
          forceHttp1,
        })
      })
      on('before:spec', (spec) => escribir('spec', spec.relative))

      if (process.env.DIAGNOSTICO_E2E_OBSERVAR === '1') {
        const parar = new Set()
        on('before:browser:launch', (browser, opciones) => {
          const bandera = opciones.args.find((arg) =>
            arg.startsWith('--remote-debugging-port='),
          )
          const port = Number(bandera?.split('=')[1])
          escribir('chrome', {
            name: browser.name,
            version: browser.version,
            port,
          })
          if (
            browser.family === 'chromium' &&
            Number.isInteger(port) &&
            port > 0
          ) {
            parar.add(
              observarChrome(port, new URL(config.baseUrl).origin, (dato) =>
                guardar('cdp.jsonl', dato),
              ),
            )
          } else {
            escribir(
              'cdp-no-disponible',
              'El navegador no expuso un puerto de depuración compatible.',
            )
          }
        })
        on('after:run', () => {
          for (const detener of parar) detener()
        })
      }
    },
  },
})
