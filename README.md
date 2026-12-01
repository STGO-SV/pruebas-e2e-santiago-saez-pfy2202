# Latitud Sur

Latitud Sur es una aplicación de catálogo turístico. Permite explorar destinos de Sudamérica, consultar sus actividades y revisar ofertas de vuelos y hoteles con un filtro de disponibilidad. El catálogo y las ofertas utilizan datos simulados.

Actividad formativa de PFY2202, Experiencia 3, Semana 7, Forma B. El proyecto continúa el trabajo de [Latitud Sur, Semana 6](https://github.com/STGO-SV/pruebas-unitarias-santiago-saez-pfy2202/tree/71c82073557c1fd3c6fe939fc7898a91a0f67688).

## Arquitectura e integraciones

- React 19 y React Router organizan el inicio, el catálogo y las fichas por destino. Las rutas se resuelven mediante fragmentos como `#/destinos/cusco`.
- El catálogo consulta `GET api/destinos` mediante Fetch. La vista muestra la carga, los resultados, el estado vacío y los errores recuperables.
- La ficha consulta `POST api/graphql` mediante Apollo Client y usa el identificador de la ruta para cargar vuelos y hoteles. El filtro de disponibilidad opera sobre los datos cargados, sin solicitudes adicionales.
- MSW intercepta ambas API con controladores compartidos. En navegador se utiliza el Service Worker incluido en `public/`. Vite compila la aplicación y configura su ruta base.

## Instalación y ejecución

Se utiliza Node.js 24 y npm. En la raíz del proyecto:

```sh
npm ci
npm run dev
```

Para compilar y abrir la vista previa de producción:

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

La línea base de Semana 6 consta de 30 pruebas en siete suites de Jest y 14 pruebas heredadas en cuatro suites de Node Test Runner. La cobertura de referencia es la siguiente.

| Métrica    | Cobertura |
| ---------- | --------: |
| Sentencias |   96,77 % |
| Funciones  |   94,44 % |
| Líneas     |   97,84 % |
| Ramas      |   97,50 % |

Se mide todo el código JavaScript y JSX de `src/`. Jest exige un 90 % global de sentencias, funciones y líneas. Los informes HTML y JSON se generan en `coverage/`.

## Prueba E2E de producción

La prueba de humo recorre Inicio, el catálogo y la ficha de Cusco en Chrome. Vite Preview sirve la compilación y el Service Worker de MSW responde al catálogo REST y a la consulta GraphQL.

```sh
npm run test:e2e:preview
npm run test:quality
```

El puerto predeterminado es `4173`. Para cambiarlo se usa `E2E_PORT`. Con una vista previa activa en el mismo puerto, `npm run test:e2e` ejecuta Cypress en modo headless y `npm run test:e2e:open` abre el modo interactivo.

El estado de instalación y los resultados se detallan en el [informe de Semana 7](docs/validacion-semana-7.md). La [validación de Semana 6](docs/validacion-semana-6.md) conserva el historial técnico.
