# PFY2202 · Experiencia 3 · Semana 7 · Forma B

## Resultados definitivos

Latitud Sur se validó en la rama `main` a partir del commit de implementación `f578f4e`. La [validación de Semana 6](validacion-semana-6.md) conserva la línea base. El proyecto de Semana 7 se importó desde `71c8207` en el commit `2194bc6`. La configuración inicial de Cypress se registró en `0e9940c` y la primera prueba de humo aprobada, en `7096d28`.

| Verificación                   |                      Resultado |
| ------------------------------ | -----------------------------: |
| Jest con React Testing Library |          30/30 en siete suites |
| Node Test Runner               |                          14/14 |
| Cypress                        | 9/9 en cuatro especificaciones |
| Total                          |                      **53/53** |
| ESLint                         |                       Correcto |
| Prettier                       |                       Correcto |
| Compilación de producción      |                        Exitosa |

| Cobertura global de Jest | Resultado | Umbral configurado |
| ------------------------ | --------: | -----------------: |
| Sentencias               |   96,77 % |               90 % |
| Funciones                |   94,44 % |               90 % |
| Líneas                   |   97,84 % |               90 % |
| Ramas                    |   97,50 % |                  — |

La cobertura mide JavaScript y JSX en todo `src/` y coincide con Semana 6. El umbral de las tres métricas exigidas por la pauta supera el mínimo del 60 % y alcanza el umbral del 90 % para logro completo. Las nueve pruebas E2E superan el mínimo de cuatro.

## Entorno y reproducibilidad

En Windows x64 se comprobó Node.js `24.11.0`, npm `11.20.0` y Cypress `16.4.0` como paquete y binario. El comando de versión de Cypress informó Electron `43.8.4` y Node.js integrado `24.22.1`. Los scripts seleccionan Google Chrome. Durante la auditoría se detectó Chrome `158.0.8127.38` instalado en Windows. El resumen aportado de las dos ejecuciones no incluye la versión efectiva del navegador.

El lockfile fija además Vite `8.3.5`, Jest y Babel-Jest `30.5.2`, RTL `16.3.3`, DOM Testing Library `10.4.2`, Jest DOM `6.9.1`, User Event `14.6.13`, MSW `3.0.5`, ESLint `10.13.0` y Prettier `3.9.10`. Se comprobaron la identidad, el requisito de Node.js y las dependencias directas entre el manifiesto y la entrada raíz del lockfile, incluida la declaración exacta de Cypress.

Para una instalación limpia se usa `npm ci`. La descarga explícita y la verificación del binario se pueden reproducir con los siguientes comandos.

```sh
npm ci
npm exec -- cypress install
npm exec -- cypress verify
npm exec -- cypress version
```

En una copia independiente de `f578f4e` extraída con `git archive`, `npm ci --offline` instaló 650 paquetes desde el lockfile y la caché de npm de Windows. Se separó la instalación del binario mediante `CYPRESS_INSTALL_BINARY=0`. `cypress version` confirmó el paquete recién instalado y el binario 16.4.0 disponible en la caché de Windows. `cypress verify` devolvió `EPERM` al actualizar el estado en esa caché. Al verificar una copia del binario en una caché temporal escribible, el ejecutable no completó su prueba de arranque en el entorno restringido. Las dos ejecuciones directas en Windows aportan la evidencia de funcionamiento de Cypress. La instalación independiente se realizó con la configuración de red existente y las versiones exactas del lockfile.

## Configuración y validación E2E

Jest usa jsdom y Babel para JSX, y limita el descubrimiento a `tests/jest/**/*.test.jsx`. Node Test Runner ejecuta `tests/*.test.js`. Cypress usa ESM y descubre `cypress/e2e/**/*.cy.js`. El catálogo REST y las ofertas GraphQL usan controladores compartidos de MSW. En navegador responde el Service Worker versionado en `public/mockServiceWorker.js`.

`npm run test:e2e:preview` compila y ejecuta Cypress en Chrome en modo headless contra Vite Preview. El script comprueba la disponibilidad de la subruta de producción antes de abrir Chrome y cierra el servidor al finalizar. El puerto predeterminado es `4173` y se puede cambiar con `E2E_PORT`. `npm run test:e2e:dist` usa una compilación existente.

| Ejecución confirmada desde PowerShell directo de Windows | Resultado                                                               |
| -------------------------------------------------------- | ----------------------------------------------------------------------- |
| `npm run test:e2e:preview`                               | Compilación exitosa y Cypress 9/9 en cuatro especificaciones.           |
| `npm run test:quality`                                   | Pipeline completo aprobado, con Cypress 9/9 en cuatro especificaciones. |

Ambas ejecuciones corresponden a la suite de `f578f4e`. La evidencia aportada consiste en la confirmación de los resultados y carece de tiempos, registros de consola y capturas adjuntas. Los intentos previos desde el entorno restringido se detuvieron antes de abrir Chrome porque la conexión de bucle local devolvió `EACCES`. Vite Preview liberó el puerto en los intentos comprobados. Las ejecuciones aprobadas en Windows corroboran que la restricción pertenece al entorno.

### Matriz E2E

| ID                         | Especificación     | Comprobación                                                                                                        |
| -------------------------- | ------------------ | ------------------------------------------------------------------------------------------------------------------- |
| E2E-01                     | `entorno.cy.js`    | Inicio, catálogo, vuelos y hoteles de Cusco, y regreso al catálogo.                                                 |
| E2E-02                     | `ofertas.cy.js`    | Se ocultan las ofertas agotadas de Torres del Paine y se restauran al desactivar el filtro.                         |
| E2E-03                     | `navegacion.cy.js` | La ficha directa de Cusco conserva subruta, fragmento y precios en USD y PEN tras recargar.                         |
| E2E-04                     | `navegacion.cy.js` | Las ofertas corresponden a Torres del Paine, Cusco y Bariloche al alternar destinos y al volver a Torres del Paine. |
| E2E-05                     | `ofertas.cy.js`    | Bariloche muestra vuelos vacíos y un hotel agotado. Con el filtro activo, ambos grupos quedan vacíos.               |
| E2E-06 · página 404        | `navegacion.cy.js` | Una ruta desconocida muestra la página 404 y permite volver a Inicio.                                               |
| E2E-06 · ficha inexistente | `navegacion.cy.js` | Un identificador inexistente muestra el estado de error correspondiente y permite volver al catálogo.               |
| E2E-07                     | `navegacion.cy.js` | Tab y Enter activan el salto al contenido y la navegación. Se comprueban el foco de `main` y `aria-current`.        |
| E2E-08                     | `arranque.cy.js`   | Arranque sin registro previo, montaje de React, activación y alcance de MSW, y datos correctos después de recargar. |

El resultado global abarca `entorno.cy.js` (1 prueba), `ofertas.cy.js` (2), `navegacion.cy.js` (5) y `arranque.cy.js` (1). E2E-08 limpia los registros del Service Worker del origen de pruebas mediante el protocolo de DevTools de Chrome y comprueba el registro, el script y el alcance del controlador.

### Observaciones complementarias de MSW

E2E-01 registra las solicitudes REST y GraphQL observables mediante `cy.intercept()`. Las aserciones usan el estado del worker y los datos renderizados. El resultado aportado carece de conteos de interceptación. La documentación indica que las respuestas que el Service Worker construye dentro del navegador pueden quedar fuera del alcance de `cy.intercept()`. [Documentación de Cypress](https://docs.cypress.io/api/commands/intercept#cyintercept-and-service-worker-responses)

En Semana 6 se observó de forma transitoria `TypeError: Failed to fetch` en la ruta de `passthrough()` del worker. Para Semana 7 no se cuenta con evidencia de reproducción ni de causa. El diagnóstico complementario de ambas observaciones queda abierto y carece de efecto sobre el resultado aprobado de la suite.

## Auditoría previa a la publicación

### Workflow y subruta

| Control                  | Configuración inspeccionada                                                                                                                                             |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Activación               | `workflow_dispatch` como único disparador.                                                                                                                              |
| Entorno e instalación    | Ubuntu 24.04 y Node.js 24. `npm ci` instala desde el lockfile. Cypress se instala y verifica explícitamente antes de ejecutar las pruebas.                              |
| Validación               | Node Test Runner, Jest con cobertura, ESLint y Prettier. Jest exige 90 % en sentencias, funciones y líneas.                                                             |
| Compilación y Cypress    | Una compilación de producción. `test:e2e:dist` ejecuta Cypress contra el mismo `dist/` que se empaqueta.                                                                |
| Evidencia de fallos      | Se suben las capturas disponibles cuando falla el paso de Cypress.                                                                                                      |
| Condición de publicación | El artefacto de Pages depende del éxito de las comprobaciones previas. El despliegue requiere que el job de compilación termine correctamente y que la rama sea `main`. |
| Subruta                  | Vite usa `/pruebas-e2e-santiago-saez-pfy2202/` en producción y en la vista previa. El HTML compilado enlaza los recursos bajo esa subruta.                              |

La revisión del YAML y del encadenamiento de scripts fue estática. La ejecución efectiva de GitHub Actions se comprobará en el repositorio remoto.

### Archivos y verificaciones de cierre

Se revisaron el manifiesto, el lockfile, las configuraciones, las pruebas, los scripts, el código de la aplicación y el Service Worker versionado. La auditoría del índice comprobó la exclusión de dependencias instaladas, compilaciones, cobertura, capturas, vídeos, temporales y configuraciones locales. No se detectaron patrones conocidos de claves privadas o tokens ni rutas absolutas de sistema de archivos en configuraciones ejecutables. La subruta de Vite es una ruta web.

En el cierre se ejecutaron `npm run test:all`, `npm run test:coverage`, `npm run lint`, `npm run format:check` y `npm run build`, junto con las comprobaciones de diff, estado y remotos de Git. El primer intento de Jest en el entorno restringido registró tiempos de espera con el proxy heredado. En la repetición se excluyeron únicamente los dos dominios ficticios de prueba, `viajes.invalid` y `viajes.example`, mediante `NO_PROXY` en el proceso de validación. Pasaron las 44 pruebas heredadas y se reprodujeron los cuatro porcentajes de cobertura. La excepción temporal no formó parte de la instalación independiente ni de la configuración versionada.

ESLint, Prettier y la compilación pasaron. Vite conservó la advertencia por el módulo de MSW de 520,95 kB. También se comprobó que el worker incluido en `dist/` coincide byte a byte con el archivo versionado.
