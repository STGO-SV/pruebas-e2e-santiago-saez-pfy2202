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

## Matriz preliminar de Fase 2

| ID     | Escenario                                        | Evidencia prevista                                                                                                                                      |
| ------ | ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| E2E-01 | Descubrimiento de destinos y consulta de ofertas | Prueba de humo implementada. Valida catálogo, ficha de Cusco y regreso.                                                                                 |
| E2E-02 | Filtrado reversible por disponibilidad           | En Torres del Paine, ocultar ofertas agotadas y recuperarlas al desmarcar el filtro.                                                                    |
| E2E-03 | Acceso directo a Cusco y recarga                 | Abrir el fragmento directo y comprobar que la ficha y sus ofertas se renderizan después de recargar.                                                    |
| E2E-04 | Navegación entre destinos                        | Ir de Cusco a Torres del Paine y comprobar las ofertas propias de cada ficha.                                                                           |
| E2E-05 | Estados vacíos en Bariloche                      | Verificar vuelos vacíos al entrar y hoteles vacíos al aplicar el filtro de disponibilidad.                                                              |
| E2E-06 | Destino inexistente, ruta 404 y recuperación     | Verificar por separado una ficha inexistente y una ruta de interfaz desconocida, con recuperación mediante navegación.                                  |
| E2E-07 | Teclado y gestión del foco                       | Activar el acceso al contenido con el teclado y verificar el foco después de navegar.                                                                   |
| E2E-08 | Arranque de producción y Service Worker          | Comprobar el alcance del worker y la carga de recursos en un perfil limpio y tras recargar. La prueba de humo ya cubre el alcance y la hoja de estilos. |

La primera ampliación debería cubrir E2E-02, E2E-03 y E2E-04 para alcanzar cuatro flujos junto con E2E-01. Bariloche tiene una oferta de hotel agotada y ningún vuelo en los datos simulados, por lo que el estado vacío de hoteles se comprueba con el filtro aplicado.

## Comandos para PowerShell directo

Para repetir las comprobaciones en Windows, ejecutar cada etapa en orden y conservar la salida. Cypress ya figura en el lockfile, por lo que una copia limpia usa `npm ci`.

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
