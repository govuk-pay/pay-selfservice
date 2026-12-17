'use strict'

const utils = require('../../utils/request-to-go-live-utils')
const { userExternalId, gatewayAccountId, serviceExternalId } = utils.variables
const gatewayAccountStubs = require('../../stubs/gateway-account-stubs')
const userStubs = require('../../stubs/user-stubs')
const goLiveRequestStubs = require('../../stubs/go-live-request-stubs')
const serviceStubs = require('../../stubs/service-stubs')
const zendeskStubs = require('../../stubs/zendesk-stubs')

const requestToGoLiveAgreementUrl = `/service/${serviceExternalId}/request-to-go-live/agreement`

function getStubsForPageSubmission(chosenPspGoLiveStage, termsAgreedGoLiveStage) {
  return [
    userStubs.getUserSuccessRespondDifferentlySecondTime(
      userExternalId,
      { gatewayAccountId, serviceExternalId, goLiveStage: chosenPspGoLiveStage, merchantName: 'GDS' },
      { gatewayAccountId, serviceExternalId, goLiveStage: termsAgreedGoLiveStage, merchantName: 'GDS' }
    ),
    gatewayAccountStubs.getGatewayAccountSuccess({ gatewayAccountId }),
    serviceStubs.patchUpdateServiceGoLiveStageSuccess({
      serviceExternalId,
      gatewayAccountId,
      currentGoLiveStage: termsAgreedGoLiveStage,
    }),
    goLiveRequestStubs.postGovUkPayAgreement({ userExternalId, serviceExternalId }),
    goLiveRequestStubs.postStripeAgreementIpAddress(serviceExternalId),
    zendeskStubs.createTicketSuccess(),
  ]
}

describe('Request to go live: agreement', () => {
  beforeEach(() => {
    cy.setEncryptedCookies(userExternalId)
  })

  describe('User does not have permission', () => {
    it('should show an error when the user does not have enough permissions', () => {
      const serviceRole = utils.buildServiceRoleForGoLiveStage('CHOSEN_PSP_STRIPE')
      serviceRole.role = {
        permissions: [],
      }
      utils.setupGetUserAndGatewayAccountStubs(serviceRole)

      cy.visit(requestToGoLiveAgreementUrl, { failOnStatusCode: false })
      cy.get('h1').should('contain', 'An error occurred')
      cy.get('#errorMsg').should('contain', 'You do not have the administrator rights to perform this operation.')
    })
  })

  describe('The service has the wrong go live stage', () => {
    it('should redirect to "Request to go live: index" page when in wrong stage', () => {
      utils.setupGetUserAndGatewayAccountStubs(utils.buildServiceRoleForGoLiveStage('ENTERED_ORGANISATION_NAME'))
      cy.visit(requestToGoLiveAgreementUrl)

      cy.get('h1').should('contain', 'Request a live account')

      cy.location().should((location) => {
        expect(location.pathname).to.eq(`/service/${serviceExternalId}/request-to-go-live`)
      })
    })
  })

  describe('Stripe has been chosen as the PSP and service feature is disabled', () => {
    it('should display "Read and accept our legal terms" page when in CHOSEN_PSP_STRIPE', () => {
      utils.setupGetUserAndGatewayAccountStubs(utils.buildServiceRoleForGoLiveStage('CHOSEN_PSP_STRIPE'))

      cy.visit(requestToGoLiveAgreementUrl)

      cy.get('h1').should('contain', 'Read and accept our legal terms')

      cy.get('fieldset').should(
        'contain',
        'These include the legal terms of Stripe, GOV.UK Pay’s payment service provider.'
      )
      cy.get('fieldset').should(
        'contain',
        'You must also accept Stripe’s legal terms: Stripe Connected Account Agreement.'
      )
      cy.get('ul.govuk-list>li').eq(0).should('contain', 'Crown body memorandum of understanding')
      cy.get('ul.govuk-list>li').eq(1).should('contain', 'Non-Crown body contract')

      cy.get('#request-to-go-live-current-step').should('exist')
      cy.get('#request-to-go-live-agreement-form').should('exist')

      cy.get('#agreement').should('exist')
      cy.get('#agreement').should('not.be.checked')

      cy.get('#request-to-go-live-agreement-form > button').should('exist')
      cy.get('#request-to-go-live-agreement-form > button').should('contain', 'Continue')

      cy.log('Check that an error is displayed when checkbox is not checked')
      cy.get('#request-to-go-live-agreement-form > button').click()

      cy.get('h2').should('contain', 'There is a problem')
      cy.get('ul.govuk-error-summary__list > li:nth-child(1) > a').should(
        'contain',
        'You need to accept our legal terms to continue'
      )
      cy.get('ul.govuk-error-summary__list > li:nth-child(1) > a').should('have.attr', 'href', '#agreement')

      cy.get('.govuk-form-group--error')
        .should('exist')
        .within(() => {
          cy.get('.govuk-error-message').should('contain', 'You need to accept our legal terms to continue')
        })

      // set up new stubs where the first time we get the service it returns the go_live_stage as CHOSEN_PSP_STRIPE,
      // and the second time TERMS_AGREED_STRIPE so that the next page in the journey is loaded
      cy.task('clearStubs')
      cy.task('setupStubs', [
        ...getStubsForPageSubmission('CHOSEN_PSP_STRIPE', 'TERMS_AGREED_STRIPE'),
        goLiveRequestStubs.postStripeAgreementIpAddress(serviceExternalId, '127.0.0.1'),
      ])

      cy.get('#agreement').check()
      cy.get('#request-to-go-live-agreement-form > button').click()

      cy.location().should((location) => {
        expect(location.pathname).to.eq(`/service/${serviceExternalId}/request-to-go-live`)
      })
    })
  })

  describe('Adyen has been chosen as the PSP and service feature is enabled', () => {
    it('should display "Read and accept Adyen’s legal terms" page when in CHOSEN_PSP_ADYEN', () => {
      utils.setupGetUserAndGatewayAccountStubs(utils.buildServiceRoleForGoLiveStage('CHOSEN_PSP_ADYEN', true))
      cy.visit(requestToGoLiveAgreementUrl)

      cy.title().should('contain', 'Read and accept Adyen’s legal terms')
      cy.get('h1').should('contain', 'Read and accept Adyen’s legal terms')

      cy.get('main').should(
        'contain',
        'Your organisation must accept Adyen’s legal terms before it can use Adyen to process payments through GOV.UK Pay.'
      )
      cy.get('ul.govuk-list>li').eq(0).should('contain', 'Agreement for Crown and non-Crown Bodies (Adyen only)')
      cy.get('ul.govuk-list>li').eq(1).should('contain', 'Agreement: Schedule 7 (Adyen)')
      cy.get('main').should('contain', 'You can open or download both documents before continuing.')
      cy.get('main').should(
        'contain',
        'If you are not authorised to accept the agreement, ask an authorised person to complete this task.'
      )
      cy.get('main').should('not.contain', 'Crown body memorandum of understanding')
      cy.get('main').should('not.contain', 'These terms are confidential')

      cy.get('#request-to-go-live-current-step').should('contain', 'Step 3 of 3')
      cy.get('#request-to-go-live-agreement-form').should('exist')

      cy.get('legend').should('contain', 'Accept legal terms')
      cy.get('#agreement').should('exist')
      cy.get('#agreement').should('not.be.checked')
      cy.get('label[for="agreement"]').should(
        'contain',
        'I confirm that I am authorised to accept the legal terms on behalf of my organisation.'
      )

      cy.get('#request-to-go-live-agreement-form > button').should('exist')
      cy.get('#request-to-go-live-agreement-form > button').should('contain', 'Accept and continue')

      cy.log('Check that an error is displayed when checkbox is not checked')
      cy.get('#request-to-go-live-agreement-form > button').click()

      cy.get('h2').should('contain', 'There is a problem')
      cy.get('ul.govuk-error-summary__list > li:nth-child(1) > a').should(
        'contain',
        'You need to accept our legal terms to continue'
      )
      cy.get('ul.govuk-error-summary__list > li:nth-child(1) > a').should('have.attr', 'href', '#agreement')

      cy.get('.govuk-form-group--error')
        .should('exist')
        .within(() => {
          cy.get('.govuk-error-message').should('contain', 'You need to accept our legal terms to continue')
        })

      cy.log('Check the Adyen version of the page is still shown after the error')
      cy.get('h1').should('contain', 'Read and accept Adyen’s legal terms')

      cy.task('clearStubs')
      cy.task('setupStubs', [
        ...getStubsForPageSubmission('CHOSEN_PSP_ADYEN', 'TERMS_AGREED_ADYEN'),
        goLiveRequestStubs.postStripeAgreementIpAddress(serviceExternalId, '127.0.0.1'), //We don't currently have the equivalent for Adyen
      ])

      cy.get('#agreement').check()
      cy.get('#request-to-go-live-agreement-form > button').click()

      cy.location().should((location) => {
        expect(location.pathname).to.eq(`/service/${serviceExternalId}/request-to-go-live`)
      })
    })
  })

  describe('Government banking PSP - Takes payments over the phone stage has been completed', () => {
    it('should display "Read and accept our legal terms" page when service stage is GOV_BANKING_MOTO_OPTION_COMPLETED', () => {
      utils.setupGetUserAndGatewayAccountStubs(
        utils.buildServiceRoleForGoLiveStage('GOV_BANKING_MOTO_OPTION_COMPLETED')
      )

      cy.visit(requestToGoLiveAgreementUrl)
      cy.get('fieldset').should(
        'not.contain',
        'These include the legal terms of Stripe, GOV.UK Pay’s payment service provider.'
      )
      cy.get('fieldset').should(
        'not.contain',
        'These include the legal terms of Adyen, GOV.UK Pay’s payment service provider.'
      )
      cy.get('ul.govuk-list>li').eq(0).should('contain', 'Crown body memorandum of understanding')

      // set up new stubs where the first time we get the service it returns the go_live_stage as GOV_BANKING_MOTO_OPTION_COMPLETED,
      // and the second time TERMS_AGREED_GOV_BANKING_WORLDPAY so that the next page in the journey is loaded
      cy.task('clearStubs')
      cy.task(
        'setupStubs',
        getStubsForPageSubmission('GOV_BANKING_MOTO_OPTION_COMPLETED', 'TERMS_AGREED_GOV_BANKING_WORLDPAY')
      )

      cy.get('#agreement').check()
      cy.get('#request-to-go-live-agreement-form > button').click()
      cy.location().should((location) => {
        expect(location.pathname).to.eq(`/service/${serviceExternalId}/request-to-go-live`)
      })
    })
  })

  describe('Adminusers returns an error', () => {
    beforeEach(() => {
      cy.task('setupStubs', [
        userStubs.getUserSuccess({
          userExternalId,
          gatewayAccountId,
          serviceExternalId,
          goLiveStage: 'CHOSEN_PSP_STRIPE',
          merchantName: 'GDS',
        }),
        gatewayAccountStubs.getGatewayAccountSuccess({ gatewayAccountId }),
        goLiveRequestStubs.postGovUkPayAgreement({ userExternalId, serviceExternalId }),
        utils.patchUpdateGoLiveStageErrorStub('TERMS_AGREED_STRIPE'),
      ])
    })

    it('should show "An error occurred: There is a problem with the payments platform"', () => {
      cy.visit(requestToGoLiveAgreementUrl)

      cy.get('#agreement').click()
      cy.get('#request-to-go-live-agreement-form > button').click()

      cy.get('h1').should('contain', 'An error occurred')
      cy.get('#errorMsg').should('contain', 'There is a problem with the payments platform')
      cy.location().should((location) => {
        expect(location.pathname).to.eq(`/service/${serviceExternalId}/request-to-go-live/agreement`)
      })
    })
  })
})
