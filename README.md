# Latitud Sur

Latitud Sur es una aplicación de catálogo turístico. Permite explorar destinos de Sudamérica, consultar sus actividades y revisar ofertas de vuelos y hoteles con un filtro de disponibilidad. El catálogo y las ofertas utilizan datos simulados.

Actividad formativa de PFY2202, Experiencia 3, Semana 7, Forma B. El proyecto continúa el trabajo de [Latitud Sur, Semana 6](https://github.com/STGO-SV/pruebas-unitarias-santiago-saez-pfy2202/tree/71c82073557c1fd3c6fe939fc7898a91a0f67688).

## Arquitectura e integraciones

- React 19 y React Router organizan el inicio, el catálogo y las fichas por destino. Las rutas se resuelven mediante fragmentos como `#/destinos/cusco`.
- El catálogo consulta `GET api/destinos` mediante Fetch. La vista muestra la carga, los resultados, el estado vacío y los errores recuperables.
- La ficha consulta `POST api/graphql` mediante Apollo Client y usa el identificador de la ruta para cargar vuelos y hoteles. El filtro de disponibilidad opera sobre los datos cargados, sin solicitudes adicionales.
- MSW intercepta ambas API con controladores compartidos. En navegador se utiliza el Service Worker incluido en `public/`. Vite compila la aplicación y configura su ruta base.

## Instalación y ejecución

Se requiere Node.js 24 y npm. Las pruebas E2E usan Google Chrome. Desde la raíz del proyecto, se instalan las dependencias según el lockfile y se arranca el servidor de desarrollo.

```sh
npm ci
npm run dev
```

Los siguientes comandos compilan y sirven la vista previa de producción.

```sh
npm run build
npm run preview
```

El servidor de desarrollo utiliza la ruta raíz. La vista previa de producción utiliza `/pruebas-e2e-santiago-saez-pfy2202/`.

## Pruebas y cobertura

Jest 30 ejecuta las pruebas de `tests/jest/` en jsdom, con Babel para JSX y React Testing Library para consultas e interacciones de usuario. MSW usa `setupServer` con los mismos controladores del navegador. El servidor restablece los controladores entre pruebas y rechaza solicitudes sin controlador. Node Test Runner ejecuta, por separado, las cuatro suites heredadas.

```sh
npm test
npm run test:legacy
npm run test:all
npm run test:coverage
npm run lint
npm run format:check
```

La validación final aprobó **53/53 pruebas**.

| Ejecutor         | Resultado |
| ---------------- | --------: |
| Jest con RTL     |     30/30 |
| Node Test Runner |     14/14 |
| Cypress          |       9/9 |

La cobertura global de Jest coincide con la línea base de Semana 6.

| Métrica    | Cobertura |
| ---------- | --------: |
| Sentencias |   96,77 % |
| Funciones  |   94,44 % |
| Líneas     |   97,84 % |
| Ramas      |   97,50 % |

Se mide todo el código JavaScript y JSX de `src/`. Jest exige un 90 % global de sentencias, funciones y líneas. Los informes HTML y JSON se generan en `coverage/`.

## Pruebas E2E de producción

Cypress 16.4.0 carga cuatro especificaciones desde `cypress/e2e/` mediante `cypress.config.js`. La suite verifica el catálogo, las ofertas, el acceso directo y la recarga, los estados vacíos, la recuperación de rutas, la navegación con teclado y el arranque del Service Worker. Vite Preview sirve la compilación y MSW responde al catálogo REST y a las consultas GraphQL.

Tras `npm ci`, se puede asegurar la disponibilidad del binario de Cypress y verificarlo con estos comandos.

```sh
npm exec -- cypress install
npm exec -- cypress verify
npm exec -- cypress version
```

El primer comando siguiente compila, inicia Vite Preview, ejecuta Cypress en Chrome en modo headless y detiene el servidor. El segundo ejecuta el pipeline completo, que incluye Node Test Runner, Jest con cobertura, ESLint, Prettier, compilación y Cypress.

```sh
npm run test:e2e:preview
npm run test:quality
```

El puerto predeterminado es `4173`. Para cambiarlo se usa `E2E_PORT`. Con una vista previa activa en el mismo puerto, `npm run test:e2e` ejecuta Cypress en modo headless y `npm run test:e2e:open` abre el modo interactivo.

`npm run test:e2e:dist` ejecuta las pruebas contra una compilación existente. El workflow manual de GitHub Actions usa este comando para validar el mismo `dist/` que se empaqueta para GitHub Pages.

La matriz y las evidencias se detallan en el [informe técnico de Semana 7](docs/validacion-semana-7.md). La [validación de Semana 6](docs/validacion-semana-6.md) conserva el historial técnico.
