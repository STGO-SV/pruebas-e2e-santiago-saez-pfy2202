# Reproducción controlada de Cypress en Linux

## Referencia

La ejecución [46721765027](https://github.com/STGO-SV/pruebas-e2e-santiago-saez-pfy2202/actions/runs/46721765027) corresponde al commit `a5c038974ca9101c4ae87d1134aaaa93da55917b`. Los registros descargados del job `build` confirman este entorno.

| Componente      | Valor observado                                                                                                                                                                                                                                                               |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Runner e imagen | Actions Runner `2.338.2`, imagen `ubuntu-24.04` versión `20261122.23.1`, Ubuntu `24.04.5 LTS`.                                                                                                                                                                                |
| Node y npm      | Node `24.22.3` y npm `11.19.1`.                                                                                                                                                                                                                                               |
| Cypress         | Paquete y binario `16.4.0`, binario verificado. Electron integrado `43.8.4` y Node integrado `24.22.1`.                                                                                                                                                                       |
| Navegador       | Google Chrome `158.0.8127.36`. Cypress informó Chrome 158 en modo headless.                                                                                                                                                                                                   |
| Configuración   | Vite Preview en `http://127.0.0.1:4173`, cuatro specs bajo `cypress/e2e/**/*.cy.js` y timeout de carga observado de `60000 ms`. El checkout no sobrescribe `testIsolation` ni `forceHttp1`; se aplican los valores predeterminados de Cypress. No hay archivo de soporte E2E. |

El 1 de diciembre de 2026, `arranque.cy.js` aprobó la recarga. `entorno.cy.js` registró cero solicitudes observadas por `cy.intercept()` en cada una de las dos API y aprobó el recorrido a las 16:03:35 de Chile. `navegacion.cy.js` comenzó a las 16:03:35 y reportó el primer fallo a las 16:04:36. La captura de E2E-03 muestra las aserciones aprobadas antes de `cy.reload()`. El log no contiene eventos de DevTools, de red ni del Service Worker para el intervalo. No se registraron advertencias de esas capas que expliquen el primer timeout. Los cuatro `cy.visit()` siguientes fallaron y `ofertas.cy.js` aprobó al final.

El incidente Cypress #34969 se cerró como corregido en 16.4.0. El #34789 afectaba al documento del runner en modo interactivo con un Service Worker de alcance raíz. Latitud Sur falló en modo headless con un worker acotado a la subruta de producción. Son antecedentes diagnósticos. [#34969](https://github.com/cypress-io/cypress/issues/34969) · [#34789](https://github.com/cypress-io/cypress/issues/34789) · [Intercepción nativa de Cypress](https://docs.cypress.io/app/guides/native-network-interception)

## Ejecución

El workflow **Diagnóstico E2E en Linux** tiene activación manual y permisos `contents: read`. Cada job ejecuta `npm ci`, verifica el binario Cypress y compila una vez el aplicativo sin modificaciones. Usa `ubuntu-24.04` y Node `24.22.3`. La imagen y Chrome son los instalados por GitHub en el momento de la nueva ejecución, por lo que sus versiones se registran para detectar diferencias con la referencia. El paso experimental tiene un límite de nueve minutos y el job, de quince. Los archivos de diagnóstico se retienen siete días fuera del repositorio.

| ID  | Selección                                                                                  | Pruebas esperadas |
| --- | ------------------------------------------------------------------------------------------ | ----------------: |
| D01 | Solo `navegacion.cy.js` en una invocación nueva de Cypress.                                |                 5 |
| D02 | Solo E2E-03, incluida la recarga.                                                          |                 1 |
| D03 | Solo E2E-04, sin la recarga anterior de E2E-03.                                            |                 1 |
| D04 | `arranque`, `entorno` y `navegacion` en una misma ejecución, en el orden de la referencia. |                 7 |
| D05 | Suite completa.                                                                            |                 9 |
| D06 | Escenario D01–D05 que haya reproducido el fallo, con `forceHttp1: true`.                   |   Según escenario |

El primer despacho debe seleccionar `referencias`, con `observar` desactivado. Ejecuta D01 y D05 en jobs independientes. Para D06 se debe elegir el escenario que falló en `referencia_d06` y mantener la misma selección de observación para que cambie solo el mecanismo de intercepción. D02 y D03 extraen la declaración original de la prueba a un spec efímero fuera del patrón habitual, con los mismos helpers y aserciones. No se usa `it.only` ni se altera la suite versionada.

También se puede ejecutar desde una copia con dependencias y binario instalados. El lanzador informa el directorio de evidencia temporal. En GitHub Actions, cada artefacto identifica el experimento, la ejecución y el intento.

```sh
npm run build
node scripts/diagnostico-e2e.mjs D01
node scripts/diagnostico-e2e.mjs D05
node scripts/diagnostico-e2e.mjs D02 --observar
node scripts/diagnostico-e2e.mjs D06 D02 --observar
```

## Observación e interpretación

Incluso con `observar` desactivado, se guardan las versiones, configuración efectiva, orden de specs, salida y resumen de Cypress y las capturas automáticas que se generen. Con `observar` activado, una segunda sesión CDP se conecta en paralelo al puerto local que Cypress ya abrió. Registra solicitudes del origen, respuestas, caché, procedencia del Service Worker, cancelaciones y solicitudes pendientes al cerrar. Registra la URL de los frames, `DOMContentLoaded`, `load` y lecturas puntuales de `document.readyState` y del controlador. Los eventos de `ServiceWorker` aportan el estado de registros, versiones y errores. No se habilita el dominio `Fetch` ni se ajusta la caché, el timeout de carga o la navegación. [Eventos de ciclo de vida de Chrome](https://chromedevtools.github.io/devtools-protocol/tot/Page/#event-lifecycleEvent)

La conexión de observación puede tardar en establecerse o perder eventos iniciales. Los frames en otro target de Chrome pueden quedar fuera de la sesión. Las consultas de estado solo se realizan si hay un contexto de JavaScript accesible. Una solicitud pendiente al cierre puede haber sido cancelada por el propio final de la prueba. CDP añade una sesión y evaluaciones de lectura, por lo que la observación se mantiene opcional y se compara siempre con una ejecución sin ella.

| Resultado                                                                      | Interpretación inicial                                                                                                                  |
| ------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------- |
| D01 pasa y D05 falla                                                           | Investigar el contexto de ejecución combinado. D04 comprueba la secuencia previa sin `ofertas`.                                         |
| D02 falla y D03 pasa                                                           | La recarga merece prioridad. D01 permite observar si los `visit` vuelven a fallar en el mismo spec después del timeout.                 |
| D03 también falla en un proceso nuevo                                          | La recarga previa no es requisito para ese fallo. Investigar el primer documento y sus recursos.                                        |
| Chrome registra `load` del iframe y del `loaderId` correctos antes del timeout | Investigar el enlace entre Cypress y el evento. Un `load` del frame del runner o del documento anterior no prueba esta hipótesis.       |
| El documento o un recurso queda pendiente o falla y falta `load` del iframe    | Investigar la solicitud concreta y si se sirvió desde el Service Worker. Una cancelación posterior al timeout no establece la causa.    |
| D06 pasa con el mismo escenario que falló                                      | El modo de intercepción influye en la reproducción. Se requiere evidencia adicional antes de atribuir el fallo a Cypress, Chrome o MSW. |
| D01 y D05 pasan                                                                | Comparar versiones y conservar la referencia. La ausencia del fallo en ese intento no establece una causa.                              |

La validación local comprobó el YAML, ESLint y Prettier. Se simularon las seis selecciones de Cypress, la limpieza de los specs efímeros y la captura de eventos CDP. D01 real no produjo un resultado de Cypress en el entorno local restringido. La conexión observadora con Chrome y la reproducción en Linux quedan por comprobar en GitHub Actions.
