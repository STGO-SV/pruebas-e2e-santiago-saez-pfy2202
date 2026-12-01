import { rutaProduccion } from '../../ruta-produccion.js'

const filtroDisponibilidad = 'Solo ofertas disponibles'

describe('Disponibilidad de las ofertas', () => {
  it('E2E-02 muestra, filtra y restaura las ofertas agotadas de Torres del Paine', () => {
    cy.visit(`${rutaProduccion}#/destinos/torres-del-paine`)
    cy.contains('main h1', /^Torres del Paine$/).should('be.visible')
    cy.contains('main li', 'Austral Vuelos')
      .contains('p', /^Disponible$/)
      .should('be.visible')
    cy.contains('main li', 'Lodge Viento Sur')
      .contains('p', /^Disponible$/)
      .should('be.visible')
    cy.contains('main li', 'Cielo Patagón')
      .contains('p', /^Sin disponibilidad$/)
      .should('be.visible')
    cy.contains('main li', 'Refugio Lago Azul')
      .contains('p', /^Sin disponibilidad$/)
      .should('be.visible')

    cy.contains('label', filtroDisponibilidad).find('input').check()
    cy.contains('main h3', /^Cielo Patagón$/).should('not.exist')
    cy.contains('main h3', /^Refugio Lago Azul$/).should('not.exist')
    cy.contains('main h3', /^Austral Vuelos$/).should('be.visible')
    cy.contains('main h3', /^Lodge Viento Sur$/).should('be.visible')

    cy.contains('label', filtroDisponibilidad).find('input').uncheck()
    cy.contains('main h3', /^Cielo Patagón$/).should('be.visible')
    cy.contains('main h3', /^Refugio Lago Azul$/).should('be.visible')
    cy.contains('main h3', /^Austral Vuelos$/).should('be.visible')
    cy.contains('main h3', /^Lodge Viento Sur$/).should('be.visible')
  })

  it('E2E-05 muestra los estados vacíos de Bariloche al filtrar', () => {
    cy.visit(`${rutaProduccion}#/destinos/bariloche`)
    cy.contains('main h1', /^Bariloche$/).should('be.visible')
    cy.contains(
      '[role="status"]',
      /^No hay vuelos para este destino\.$/,
    ).should('be.visible')
    cy.contains('main li', 'Hostería del Lago')
      .contains('p', /^Sin disponibilidad$/)
      .should('be.visible')

    cy.contains('label', filtroDisponibilidad).find('input').check()
    cy.contains('main h3', /^Hostería del Lago$/).should('not.exist')
    cy.contains('[role="status"]', /^No hay vuelos disponibles\.$/).should(
      'be.visible',
    )
    cy.contains('[role="status"]', /^No hay hoteles disponibles\.$/).should(
      'be.visible',
    )
  })
})
