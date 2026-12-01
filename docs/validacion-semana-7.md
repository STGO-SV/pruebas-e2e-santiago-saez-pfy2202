# PFY2202 · Experiencia 3 · Semana 7 · Forma B

## Fase 1. Línea base y preparación de Cypress

El repositorio de origen `C:\Dev\Duoc\DFEII\pruebas-unitarias-santiago-saez-pfy2202` se inspeccionó en `main`, con árbol limpio y el commit solicitado `71c82073557c1fd3c6fe939fc7898a91a0f67688`. Su remoto `origin` era `https://github.com/STGO-SV/pruebas-unitarias-santiago-saez-pfy2202.git`.

El proyecto de Semana 7 se creó en `C:\Dev\Duoc\DFEII\pruebas-e2e-santiago-saez-pfy2202`. La importación mediante `git archive` quedó en el commit inicial `2194bc675b1b62f9fbcdca3c7c1582b7aaac0b1a`, con 51 archivos y el mismo árbol Git (`713bfaee3a4b86c93ae7036824cae9153dee38f6`) que el origen. El nuevo repositorio local usa `main` y carece de remotos. La identidad npm y la subruta de producción se actualizaron en el destino. El [informe de Semana 6](validacion-semana-6.md) conserva los resultados históricos.

El workflow heredado es de ejecución manual y usa Node.js 24 en Ubuntu. Ejecuta las pruebas heredadas, Jest con cobertura, linting, formato y compilación antes de empaquetar `dist/` para Pages. Su ejecución y publicación corresponden a una fase posterior.

## Línea base heredada

Node.js `24.11.0` y npm `11.20.0` en Windows x64. El lockfile heredado fija Vite `8.3.5`, Jest y Babel-Jest `30.5.2`, RTL `16.3.3`, DOM Testing Library `10.4.2`, Jest DOM `6.9.1`, User Event `14.6.13`, MSW `3.0.5`, ESLint `10.13.0` y Prettier `3.9.10`.

Las siete suites de Jest cubren arranque correcto y fallido, entorno, catálogo, fichas, navegación y lógica unitaria. Las cuatro suites de Node Test Runner cubren carga, integración MSW, navegación y REST. Jest usa jsdom y Babel con un transformador de la ruta base de Vite. Se conservó el perímetro de cobertura `src/**/*.{js,jsx}` y se elevó el umbral de sentencias, funciones y líneas de 51 % a 90 %, conforme al nivel Completamente Logrado de la pauta. Las instrucciones específicas exigen un mínimo de 60 % para esas métricas.

| Comando                 | Resultado en Semana 7                                               |
| ----------------------- | ------------------------------------------------------------------- |
| `npm ci --offline`      | 513 paquetes instalados con el lockfile y la caché local de Windows |
| `npm run test:legacy`   | 14/14 aprobadas                                                     |
| `npm test`              | 30/30 aprobadas en siete suites                                     |
| `npm run test:coverage` | 30/30 aprobadas y umbrales globales superados                       |
| `npm run test:all`      | 44/44 aprobadas                                                     |
| `npm run lint`          | Sin errores ni advertencias                                         |
| `npm run format:check`  | Formato conforme                                                    |
| `npm run build`         | Compilación exitosa                                                 |

La cobertura global coincide con Semana 6: **96,77 %** en sentencias, **94,44 %** en funciones, **97,84 %** en líneas y **97,50 %** en ramas. Vite mantuvo la advertencia por el módulo de MSW de 520,95 kB. Jest emitió el aviso de Node.js por el uso de módulos VM experimentales. La instalación informó dependencias transitivas deprecadas (`whatwg-encoding@3.1.1` y `glob@10.5.0`) y un script de instalación de `@parcel/watcher` sin aprobación registrada en npm.

El HTML compilado apunta al JavaScript y CSS bajo la subruta de Semana 7. Ambos archivos existen en `dist/assets/`. El worker de `dist/` coincide por SHA-256 con el archivo de `public/`.

## Infraestructura y estado de Cypress

| Comprobación                       | Resultado                                                                                                                                                                                                                                                                     |
| ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Procesos                           | Git, Node.js, npm y los comandos de comprobación local se ejecutaron en el entorno de trabajo.                                                                                                                                                                                |
| Resolución de `registry.npmjs.org` | `Resolve-DnsName` devolvió acceso denegado. `npm ping` y `npm view cypress` devolvieron `ENOTFOUND`.                                                                                                                                                                          |
| Caché npm                          | La caché aislada devolvió `ENOTCACHED`. Se instaló la línea base desde la caché local de Windows. Cypress devolvió `ENOTCACHED` durante el intento inicial. La instalación posterior quedó registrada en el manifiesto y en el lockfile.                                      |
| Servidor de binarios               | La solicitud al endpoint de Cypress para Windows x64 falló por resolución de `download.cypress.io`.                                                                                                                                                                           |
| Caché de binarios                  | La búsqueda inicial no encontró el binario. Tras la instalación, la caché de Windows contiene Cypress 16.4.0.                                                                                                                                                                 |
| HTTP local                         | Tanto el servidor de control de Node como Vite Preview iniciaron en 127.0.0.1. Las peticiones HTTP de comprobación devolvieron `EACCES`. El reintento de `test:e2e:preview` desde este entorno volvió a fallar al conectar con el puerto 4173, antes de iniciar el navegador. |
| Navegadores instalados             | Chrome `158.0.8127.38`, Edge `158.0.4370.45` y Firefox `159.0` se detectaron por sus ejecutables. La configuración del proyecto selecciona Chrome para las pruebas E2E.                                                                                                       |

Se seleccionó Cypress **16.4.0**. La versión fue publicada el 25 de noviembre de 2026 y la rama 16 admite Node.js 24 y Windows 11 x64. La compatibilidad documental está verificada. Se confirmó Cypress `16.4.0` como dependencia de desarrollo fijada en `package.json` y `package-lock.json`, tanto instalada en `node_modules` como en el binario de la caché de Windows. El comando `cypress version` informó además Electron `43.8.4` y Node.js integrado `24.22.1`. El lockfile de Cypress añadió 137 rutas de dependencias y conservó las versiones y rutas heredadas. [Requisitos oficiales](https://docs.cypress.io/app/get-started/install-cypress) · [Historial de versiones](https://docs.cypress.io/app/references/changelog#16-4-0)

## Configuración y prueba de humo

`cypress.config.js` usa ESM y descubre los archivos `cypress/e2e/**/*.cy.js`. Jest sigue limitado a `tests/jest/**/*.test.jsx` y Node Test Runner a `tests/*.test.js`. El spec inicial usa comandos estándar de Cypress, datos de MSW y selectores semánticos. Se añadieron los globales de Cypress solo a sus pruebas. Capturas, vídeos y descargas se excluyen del repositorio y de las comprobaciones de estilo.

`npm run test:e2e:preview` compila con Vite y usa su API de Preview en `127.0.0.1`, puerto `4173` por defecto y configurable con `E2E_PORT`. La ejecución comprueba la respuesta HTTP de la subruta con un límite de cinco segundos, ejecuta Cypress en Chrome headless y cierra el servidor al finalizar. También se prepararon `test:e2e` para un servidor activo, `test:e2e:open` para modo interactivo y `test:quality` para la validación completa.

`entorno.cy.js` corresponde a **E2E-01**. El recorrido abre Inicio bajo la subruta de producción, comprueba la hoja de estilos y el Service Worker activo en el alcance esperado, muestra los tres destinos, abre `#/destinos/cusco`, valida «Andes del Sol» y «Posada del Valle» en sus respectivas secciones y vuelve al catálogo. El usuario confirmó que todos los specs pasaron en su ejecución local. El repositorio contiene un spec con una única prueba, E2E-01. El modo de ejecución, la versión efectiva del navegador, la duración, las advertencias y los conteos de tráfico no se registraron en el resultado compartido.

## Interoperabilidad Cypress–MSW e incidente de Semana 6

El spec escucha `GET api/destinos` y `POST api/graphql` mediante `cy.intercept()` sin sustituir las respuestas, y registra en la terminal los conteos observados después del recorrido. Las aserciones verifican datos visibles en pantalla y el worker activo. Según la documentación, una respuesta producida por el Service Worker puede quedarse dentro del navegador y quedar fuera del alcance de `cy.intercept()`. Los conteos experimentales para ambas rutas requieren la salida de la terminal de una ejecución local. El resultado aprobado confirma las aserciones sobre el worker activo, su alcance y los datos renderizados. [Documentación de `cy.intercept()` y Service Workers](https://docs.cypress.io/api/commands/intercept#cyintercept-and-service-worker-responses)

Para investigar `TypeError: Failed to fetch` en `passthrough()` y `getResponse()`, se debe preservar el registro de Console y Network de Chrome. Probar con un registro de MSW limpio, recargar Inicio con el worker activo, navegar Cusco → catálogo → Torres del Paine → catálogo → Cusco, y recargar la ficha con el fragmento directo. Si aparece el error, registrar hora, URL, tipo de recurso, iniciador, estado o motivo de cancelación, y si el fallo afectó el renderizado. Revisar por separado el documento, JS/CSS, API y solicitudes canceladas. La reproducción específica del incidente queda pendiente de una inspección de Console y Network. El script generado del worker y los controladores de producción se conservaron.

Para un escenario negativo determinístico en Fase 2, evaluar `worker.use()` con un handler de un solo uso y `resetHandlers()` al terminar. Ya existe un precedente en `scripts/escenarios-navegador.js` para el servidor de desarrollo. La ejecución contra Preview requerirá definir cómo exponer ese control en una compilación de pruebas sin incorporarlo al artefacto de publicación.

## Fase 2. Suite E2E e integración continua

La fase parte de `7096d28` en `main`. Se verificaron Cypress `16.4.0` como paquete y binario, Electron `43.8.4`, Node.js integrado `24.22.1`, y los ejecutables de Chrome `158.0.8127.38`, Edge `158.0.4370.45` y Firefox `159.0` en Windows. Los scripts seleccionan Chrome. La instalación y las versiones de las dependencias del proyecto se conservaron. La confirmación de Fase 1 corresponde a `npm run test:e2e:preview` ejecutado desde PowerShell directo.

### Matriz implementada

| ID     | Spec               | Evidencia de la prueba                                                                                                                                |
| ------ | ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| E2E-01 | `entorno.cy.js`    | Inicio, catálogo, vuelos y hoteles de Cusco, y regreso. Conserva el diagnóstico pasivo de `cy.intercept()`.                                           |
| E2E-02 | `ofertas.cy.js`    | Torres del Paine conserva las ofertas disponibles, oculta las agotadas y las restaura al desactivar el filtro.                                        |
| E2E-03 | `navegacion.cy.js` | El enlace directo de Cusco conserva subruta, fragmento, vuelo con USD 280 y hotel con PEN 240 al recargar.                                            |
| E2E-04 | `navegacion.cy.js` | El catálogo enlaza a Torres del Paine, Cusco y Bariloche. La lista completa de ofertas corresponde a su ficha incluso al regresar a Torres del Paine. |
| E2E-05 | `ofertas.cy.js`    | Bariloche informa que carece de vuelos, muestra un hotel agotado y expone los dos estados vacíos al aplicar el filtro.                                |
| E2E-06 | `navegacion.cy.js` | Dos pruebas comprueban la recuperación a Inicio desde la página 404 y al catálogo desde una ficha inexistente.                                        |
| E2E-07 | `navegacion.cy.js` | Tab y Enter activan el salto al contenido y la navegación. Se verifica el foco sobre `main` y el estado `aria-current`.                               |
| E2E-08 | `arranque.cy.js`   | Arranque sin registro previo, montaje de React, activación y alcance de MSW, navegación, recarga y datos de Cusco.                                    |

Se definieron **9 pruebas en 4 specs**. Cada prueba parte de una visita explícita y comprueba resultados de la interfaz con las aserciones reintentables de Cypress. E2E-08 usa el protocolo de DevTools de Chrome para limpiar exclusivamente los registros de Service Worker del origen de pruebas. Al empezar la visita, comprueba de forma explícita que no haya controlador ni registro. Después comprueba el script, el alcance y el estado del worker antes y después de recargar. [Cypress y el protocolo de DevTools](https://github.com/cypress-io/cypress/discussions/26221) · [Storage.clearDataForOrigin](https://chromedevtools.github.io/devtools-protocol/tot/Storage/#method-clearDataForOrigin)

| Spec               | Pruebas definidas | Resultado disponible                                                                                   |
| ------------------ | ----------------: | ------------------------------------------------------------------------------------------------------ |
| `entorno.cy.js`    |                 1 | 1/1 en PowerShell directo según la confirmación de Fase 1. Duración y conteos de tráfico sin registro. |
| `navegacion.cy.js` |                 5 | Sin ejecución en navegador registrada en Fase 2.                                                       |
| `ofertas.cy.js`    |                 2 | Sin ejecución en navegador registrada en Fase 2.                                                       |
| `arranque.cy.js`   |                 1 | Sin ejecución en navegador registrada en Fase 2.                                                       |

### Integración continua

El workflow `pages.yml` conserva `workflow_dispatch`. Usa Ubuntu 24.04 y Node.js 24. La instalación con `npm ci` precede a la instalación y verificación explícitas del binario de Cypress. Los pasos registran las versiones de Cypress y Chrome. A continuación se ejecutan Node Test Runner, Jest con cobertura, ESLint, Prettier y un único build. `npm run test:e2e:dist` sirve ese build con Vite Preview y ejecuta Cypress en Chrome. Si Cypress falla, se guardan las capturas que se hayan generado como artefacto de diagnóstico. El artefacto de Pages se empaqueta tras superar las verificaciones y el job de despliegue depende del de compilación y solo se habilita en `main`.

Se conservaron `checkout@v6` y `setup-node@v6`. `configure-pages@v6` y `deploy-pages@v5` actualizan el runtime de las acciones de Pages a Node.js 24. `upload-pages-artifact@v5` usa `upload-artifact@v7`, que se usa también para las capturas. La imagen de Ubuntu documenta la disponibilidad de Chrome. [Imagen Ubuntu 24.04](https://github.com/actions/runner-images/blob/main/images/ubuntu/Ubuntu2404-Readme.md) · [configure-pages](https://github.com/actions/configure-pages/releases/tag/v6.0.0) · [deploy-pages](https://github.com/actions/deploy-pages/releases/tag/v5.0.0) · [upload-pages-artifact](https://github.com/actions/upload-pages-artifact/releases/tag/v5.0.0)

### Interoperabilidad e incidencias

E2E-01 instrumenta las solicitudes que Cypress puede observar. Las fichas y el catálogo usan los handlers de MSW y la suite principal verifica los datos renderizados. No se obtuvieron nuevos conteos ni trazas de navegador en esta fase. E2E-03, E2E-04 y E2E-08 cubren recarga, enlace directo, visitas repetidas y registro inicial para observar el incidente transitorio cuando se ejecute la suite. La recuperación de errores REST y GraphQL y el descarte de respuestas tardías siguen cubiertos por las pruebas heredadas. Probar una inyección determinística de fallos en el navegador requiere un mecanismo de control de MSW disponible en la compilación de pruebas.

### Resultados de Fase 2 en el entorno de trabajo

| Comando                           | Resultado medido                                                                                                                                |
| --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run test:legacy`             | 14/14 aprobadas en 6,97 s.                                                                                                                      |
| `npm test`                        | 30/30 aprobadas en siete suites. Jest informó 13,634 s.                                                                                         |
| `npm run test:coverage`           | 30/30 aprobadas. Jest informó 15,992 s. Los cuatro porcentajes de cobertura coinciden con la línea base.                                        |
| `npm run lint`                    | Aprobado, sin errores ni advertencias.                                                                                                          |
| `npm run format:check`            | Aprobado.                                                                                                                                       |
| `npm run test:e2e:preview`        | Vite compiló en 479 ms. El proceso terminó en 5,49 s con `EACCES` al conectar a `127.0.0.1:4173`, antes de iniciar Chrome.                      |
| `npm run test:quality`            | Las pruebas heredadas, cobertura, ESLint, Prettier y build pasaron. El paso E2E se detuvo por el mismo `EACCES`. El comando terminó en 35,78 s. |
| `git diff --check` y `git status` | Diff válido. Los cambios se limitaron al workflow, los scripts npm, las pruebas E2E nuevas, el README y este informe.                           |

Tras cada fallo de la conexión HTTP, una nueva escucha TCP confirmó que Vite Preview había liberado el puerto. Se obtuvo el mismo `EACCES` con `test:e2e:dist` desde el puerto alternativo 4174, cuyo cierre también se verificó. Las dos compilaciones mantuvieron la advertencia por el módulo de MSW de 520,95 kB. La validación estática del YAML confirmó el único disparador manual, el orden de los pasos, la compilación única, la entrega de `dist/` y la dependencia del job de despliegue. Quedan por verificar la estabilidad de la suite completa en Chrome y la ejecución en el runner Linux de GitHub.

### Correspondencia preliminar con la pauta

| Criterio                        | Evidencia                                                                                                                                              |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Jest y React Testing Library    | 30 pruebas en siete suites que verifican componentes, interacciones, navegación e integración REST y GraphQL.                                          |
| Cobertura                       | 96,77 % de sentencias, 94,44 % de funciones y 97,84 % de líneas. Se supera el 90 % requerido para logro completo en las tres métricas. Ramas: 97,50 %. |
| Uso de Cypress y escenarios E2E | 9 pruebas implementadas, sobre el mínimo de 4. La ejecución aprobada de la prueba de humo está documentada. Resta comprobar los demás casos en Chrome. |

## Comandos para PowerShell directo

En el proyecto ya instalado, ejecutar primero la validación completa y luego repetir Cypress con otro puerto para usar un origen separado. La segunda ejecución reutiliza `dist/`. Conservar ambas salidas para registrar el navegador, los resultados por spec, los tiempos y los conteos de `cy.intercept()`.

```powershell
Set-Location 'C:\Dev\Duoc\DFEII\pruebas-e2e-santiago-saez-pfy2202'
npm run test:quality
if ($LASTEXITCODE -ne 0) { throw 'Falló la validación completa.' }

$puertoE2eAnterior = $env:E2E_PORT
try {
  $env:E2E_PORT = '4174'
  npm run test:e2e:dist
  if ($LASTEXITCODE -ne 0) { throw 'Falló la segunda ejecución de Cypress.' }
} finally {
  $env:E2E_PORT = $puertoE2eAnterior
}
```

Para diagnosticar la instalación en una copia limpia, ejecutar en orden y conservar la salida. Cypress ya figura en el lockfile.

```powershell
Set-Location 'C:\Dev\Duoc\DFEII\pruebas-e2e-santiago-saez-pfy2202'
Resolve-DnsName registry.npmjs.org
npm ping
npm view cypress@16.4.0 version engines
curl.exe -IL 'https://download.cypress.io/desktop/16.4.0?platform=win32&arch=x64'

npm ci

npx cypress install
npx cypress version
npx cypress cache list
npx cypress verify
npx cypress info
npm run test:quality
```

Para modo interactivo, iniciar `npm run preview -- --host 127.0.0.1 --port 4173 --strictPort` en una terminal después de compilar, y `npm run test:e2e:open` en otra. El destino para la inspección manual es `http://127.0.0.1:4173/pruebas-e2e-santiago-saez-pfy2202/`.
