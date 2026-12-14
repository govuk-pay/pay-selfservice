import gatewayAccountStubs from '@test/cypress/stubs/gateway-account-stubs'
import userStubs from '@test/cypress/stubs/user-stubs'

const userExternalId = 'user-external-id'
const gatewayAccountId = '42'

describe('services/create/pause', () => {
  beforeEach(() => {
    cy.setEncryptedCookies(userExternalId)

    cy.task('setupStubs', [
      userStubs.getUserSuccess({ userExternalId, gatewayAccountId }),
      gatewayAccountStubs.getGatewayAccountsSuccess({ gatewayAccountId }),
    ])
  })

  it('should show the pause page', () => {
    cy.visit('/services/create/pause')
    cy.get('h1').should('have.text', 'Sorry, you cannot create a new service at the moment')
    cy.a11yCheck()
  })
})
