import { rutaProduccion } from '../../ruta-produccion.js'

describe('Latitud Sur en producción', () => {
  it('explora el catálogo, consulta las ofertas de Cusco y vuelve a destinos', () => {
    cy.intercept('GET', `${rutaProduccion}api/destinos`).as('catalogo')
    cy.intercept('POST', `${rutaProduccion}api/graphql`).as('ofertas')

    cy.visit(rutaProduccion)
    cy.location('pathname').should('eq', rutaProduccion)
    cy.contains('main h1', 'Viaja por Sudamérica').should('be.visible')
    cy.get(`link[rel="stylesheet"][href^="${rutaProduccion}assets/"]`).should(
      ($enlace) => expect($enlace[0].sheet).to.exist,
    )
    cy.window().should((ventana) => {
      const worker = ventana.navigator.serviceWorker.controller
      expect(worker, 'Service Worker que controla la página').to.exist
      expect(worker.state).to.equal('activated')
      expect(new URL(worker.scriptURL).pathname).to.equal(
        `${rutaProduccion}mockServiceWorker.js`,
      )
    })
    cy.window().then(async (ventana) => {
      const registro = await ventana.navigator.serviceWorker.getRegistration()
      expect(registro.scope).to.equal(ventana.location.origin + rutaProduccion)
    })

    cy.contains('main a', 'Explorar destinos').click()
    cy.location('hash').should('eq', '#/destinos')
    cy.contains('main h1', /^Destinos$/).should('be.visible')
    cy.contains('main a', /^Torres del Paine$/).should('be.visible')
    cy.contains('main a', /^Bariloche$/).should('be.visible')
    cy.contains('main a', /^Cusco$/).click()

    cy.location('hash').should('eq', '#/destinos/cusco')
    cy.contains('main h1', /^Cusco$/).should('be.visible')
    cy.get('section[aria-labelledby="vuelos"]').within(() => {
      cy.contains('h2', /^Vuelos$/).should('be.visible')
      cy.contains('h3', /^Andes del Sol$/).should('be.visible')
      cy.contains('h3', /^Austral Vuelos$/).should('not.exist')
    })
    cy.get('section[aria-labelledby="hoteles"]').within(() => {
      cy.contains('h2', /^Hoteles$/).should('be.visible')
      cy.contains('h3', /^Posada del Valle$/).should('be.visible')
      cy.contains('h3', /^Lodge Viento Sur$/).should('not.exist')
    })

    cy.contains('main a', 'Volver al catálogo').click()
    cy.location('hash').should('eq', '#/destinos')
    cy.contains('main h1', /^Destinos$/).should('be.visible')
    cy.contains('main a', /^Cusco$/).should('be.visible')

    // Se informa lo observable después del recorrido, sin esperar tráfico del worker.
    cy.get('@catalogo.all').then((catalogo) => {
      cy.get('@ofertas.all').then((ofertas) => {
        cy.task('registrarTraficoMsw', {
          'GET catálogo': catalogo.length,
          'POST GraphQL': ofertas.length,
        })
      })
    })
  })
})
