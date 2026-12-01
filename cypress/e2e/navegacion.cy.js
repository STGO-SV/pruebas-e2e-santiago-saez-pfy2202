import { rutaProduccion } from '../../ruta-produccion.js'

function comprobarFichaCusco() {
  cy.location('pathname').should('eq', rutaProduccion)
  cy.location('hash').should('eq', '#/destinos/cusco')
  cy.contains('main h1', /^Cusco$/).should('be.visible')
  cy.contains('main li', 'Andes del Sol')
    .contains('p', /^USD\s+280 por persona, ida y vuelta$/)
    .should('be.visible')
  cy.contains('main li', 'Posada del Valle')
    .contains('p', /^PEN\s+240 por noche$/)
    .should('be.visible')
}

function comprobarOfertasDe(nombre, titulos) {
  cy.contains('main h1', nombre).should('be.visible')
  cy.get('main section[aria-labelledby] h3').should(($titulos) => {
    expect(
      Array.from($titulos, ({ textContent }) => textContent),
    ).to.deep.equal(titulos)
  })
}

describe('Navegación entre el catálogo y las fichas', () => {
  it('E2E-03 conserva la ficha directa de Cusco y sus monedas al recargar', () => {
    cy.visit(`${rutaProduccion}#/destinos/cusco`)
    comprobarFichaCusco()

    cy.reload()
    comprobarFichaCusco()
  })

  it('E2E-04 muestra las ofertas propias al alternar destinos y volver a uno visitado', () => {
    cy.visit(`${rutaProduccion}#/destinos`)
    cy.contains('main a', /^Torres del Paine$/).click()
    comprobarOfertasDe('Torres del Paine', [
      'Austral Vuelos',
      'Cielo Patagón',
      'Lodge Viento Sur',
      'Refugio Lago Azul',
    ])

    cy.contains('main a', 'Volver al catálogo').click()
    cy.contains('main a', /^Cusco$/).click()
    comprobarOfertasDe('Cusco', ['Andes del Sol', 'Posada del Valle'])

    cy.contains('main a', 'Volver al catálogo').click()
    cy.contains('main a', /^Bariloche$/).click()
    comprobarOfertasDe('Bariloche', ['Hostería del Lago'])

    cy.contains('main a', 'Volver al catálogo').click()
    cy.contains('main a', /^Torres del Paine$/).click()
    comprobarOfertasDe('Torres del Paine', [
      'Austral Vuelos',
      'Cielo Patagón',
      'Lodge Viento Sur',
      'Refugio Lago Azul',
    ])
  })

  it('E2E-06 recupera Inicio desde una página no encontrada', () => {
    cy.visit(`${rutaProduccion}#/ruta-inexistente`)
    cy.contains('main h1', /^Página no encontrada$/).should('be.visible')
    cy.contains('main a', /^Volver al inicio$/).click()
    cy.location('hash').should('eq', '#/')
    cy.contains('main h1', /^Viaja por Sudamérica$/).should('be.visible')
  })

  it('E2E-06 vuelve a destinos desde una ficha con identificador inexistente', () => {
    cy.visit(`${rutaProduccion}#/destinos/id-inexistente`)
    cy.contains('main h1', /^Destino inexistente$/).should('be.visible')
    cy.contains(
      '[role="status"]',
      /^No se encontró el destino solicitado\.$/,
    ).should('be.visible')
    cy.contains('main a', 'Volver al catálogo').click()
    cy.location('hash').should('eq', '#/destinos')
    cy.contains('main a', /^Cusco$/).should('be.visible')
  })

  it('E2E-07 activa el salto y la navegación con teclado y conserva el foco principal', () => {
    cy.visit(rutaProduccion)
    cy.contains('main h1', /^Viaja por Sudamérica$/).should('be.visible')
    cy.contains('nav a', /^Inicio$/).should('have.attr', 'aria-current', 'page')
    cy.contains('nav a', /^Destinos$/).should('not.have.attr', 'aria-current')

    cy.press(Cypress.Keyboard.Keys.TAB)
    cy.contains('a', /^Saltar al contenido$/).should('have.focus')
    cy.press(Cypress.Keyboard.Keys.ENTER)
    cy.get('main#contenido-principal').should('have.focus')

    cy.press(Cypress.Keyboard.Keys.TAB)
    cy.contains('main a', /^Explorar destinos$/).should('have.focus')
    cy.press(Cypress.Keyboard.Keys.ENTER)
    cy.contains('main h1', /^Destinos$/).should('be.visible')
    cy.get('main#contenido-principal').should('have.focus')
    cy.contains('nav a', /^Destinos$/).should(
      'have.attr',
      'aria-current',
      'page',
    )
    cy.contains('nav a', /^Inicio$/).should('not.have.attr', 'aria-current')

    cy.contains('nav a', /^Inicio$/).focus()
    cy.press(Cypress.Keyboard.Keys.ENTER)
    cy.contains('main h1', /^Viaja por Sudamérica$/).should('be.visible')
    cy.get('main#contenido-principal').should('have.focus')
    cy.contains('nav a', /^Inicio$/).should('have.attr', 'aria-current', 'page')
    cy.contains('nav a', /^Destinos$/).should('not.have.attr', 'aria-current')
  })
})
