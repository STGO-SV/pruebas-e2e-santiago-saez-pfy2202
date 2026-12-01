import { rutaProduccion } from '../../ruta-produccion.js'

function comprobarWorkerActivo() {
  cy.window().should((ventana) => {
    const worker = ventana.navigator.serviceWorker.controller
    expect(worker, 'Service Worker que controla la página').to.exist
    expect(worker.state).to.equal('activated')
    expect(worker.scriptURL).to.equal(
      `${ventana.location.origin}${rutaProduccion}mockServiceWorker.js`,
    )
  })
  cy.window().then(async (ventana) => {
    const registro = await ventana.navigator.serviceWorker.getRegistration()
    expect(registro.scope).to.equal(ventana.location.origin + rutaProduccion)
    expect(registro.active.state).to.equal('activated')
  })
}

describe('Arranque de producción con MSW', () => {
  it('E2E-08 registra el worker desde cero y vuelve a servir las ofertas tras recargar', () => {
    // El aislamiento de Cypress no elimina los registros del Service Worker.
    cy.then(() =>
      Cypress.automation('remote:debugger:protocol', {
        command: 'Storage.clearDataForOrigin',
        params: {
          origin: new URL(Cypress.config('baseUrl')).origin,
          storageTypes: 'service_workers',
        },
      }),
    )

    let registroInicial
    cy.visit(rutaProduccion, {
      onBeforeLoad(ventana) {
        const workers = ventana.navigator.serviceWorker
        expect(workers.controller, 'controlador al iniciar').to.equal(null)
        registroInicial = workers.getRegistration()
      },
    })
    cy.then(async () => {
      expect(registroInicial, 'consulta del registro antes de montar React').to
        .exist
      expect(await registroInicial, 'registro antes de montar React').to.equal(
        undefined,
      )
    })
    cy.location('pathname').should('eq', rutaProduccion)
    cy.contains('main h1', /^Viaja por Sudamérica$/).should('be.visible')
    comprobarWorkerActivo()

    cy.contains('main a', /^Explorar destinos$/).click()
    cy.contains('main a', /^Cusco$/).click()
    cy.contains('main h3', /^Andes del Sol$/).should('be.visible')
    cy.contains('main h3', /^Posada del Valle$/).should('be.visible')

    cy.reload()
    cy.location('hash').should('eq', '#/destinos/cusco')
    cy.contains('main h1', /^Cusco$/).should('be.visible')
    comprobarWorkerActivo()
    cy.contains('main h3', /^Andes del Sol$/).should('be.visible')
    cy.contains('main h3', /^Posada del Valle$/).should('be.visible')
  })
})
