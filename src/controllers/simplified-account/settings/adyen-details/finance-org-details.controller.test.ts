import ControllerTestBuilder from '@test/test-helpers/simplified-account/controllers/ControllerTestBuilder.class'
import { GatewayAccountFixture } from '@test/fixtures/gateway-account/gateway-account.fixture'
import { PaymentProvider } from '@models/constants/payment-provider'
import { UserFixture } from '@test/fixtures/user/user.fixture'
import { ServiceFixture } from '@test/fixtures/service/service.fixture'
import sinon from 'sinon'
import formatServiceAndAccountPathsFor from '@utils/simplified-account/format/format-service-and-account-paths-for'
import paths from '@root/paths'
import { CredentialFixture } from '@test/fixtures/gateway-account/credential.fixture'
import { expect } from 'chai'
import { GatewayAccountCredentialFixture } from '@test/fixtures/gateway-account/gateway-account-credential.fixture'
import { ADYEN } from '@models/constants/payment-providers'

const SERVICE_EXTERNAL_ID = 'service123abc'
const SERVICE_TYPE = 'live'
const serviceFixture = new ServiceFixture({
  externalId: SERVICE_EXTERNAL_ID,
})
const ORGANISATION_LEGAL_ENTITY_ID = 'LE_ORG_123'

const SWITCHING_GATEWAY_ACCOUNT = GatewayAccountFixture.forSwitchingPsp(
  PaymentProvider.STRIPE,
  PaymentProvider.ADYEN,
  [],
  [{ credentials: CredentialFixture.forAdyen({ legalEntityId: ORGANISATION_LEGAL_ENTITY_ID }) }],
  {
    type: 'live',
  }
).toGatewayAccount()
const ONBOARDING_GATEWAY_ACCOUNT = GatewayAccountFixture.forAdyen({
  type: 'live',
  gatewayAccountCredentials: [new GatewayAccountCredentialFixture({ paymentProvider: ADYEN, credentials: CredentialFixture.forAdyen({ legalEntityId: ORGANISATION_LEGAL_ENTITY_ID }) })],
}).toGatewayAccount()

const mockResponse = sinon.stub()
const updateFinanceOrgDetails = sinon.stub().resolves()
const markTaskAsComplete = sinon.stub().resolves()

describe('Controller: settings/adyen-details/finance-org-details', () => {
  describe('A migrating service', () => {
    const { req, res, call, nextRequest } = new ControllerTestBuilder(
      '@controllers/simplified-account/settings/adyen-details/finance-org-details.controller'
    )
      .withServiceExternalId(SERVICE_EXTERNAL_ID)
      .withAccount(SWITCHING_GATEWAY_ACCOUNT
      )
      .withUser(UserFixture.asServiceAdmin([serviceFixture]).toUser())
      .withStubs({
        '@utils/response': { response: mockResponse },
        '@services/adyen-details.service': { updateFinanceOrgDetails },
        '@services/adyen-setup.service': { markTaskAsComplete },
      })
      .build()

    describe('get', () => {
      it('should call the response function with req, res, and the template path', async () => {
        await call('get')

        mockResponse.should.have.been.calledOnce
        mockResponse.should.have.been.calledWith(
          req,
          res,
          'simplified-account/settings/adyen-details/finance-org-details'
        )
      })

      it('should call the response method with the backLink', async () => {
        await call('get')

        mockResponse.should.have.been.calledOnce
        const context = mockResponse.firstCall.lastArg as { backLink: string }
        sinon.assert.match(context, {
          backLink: formatServiceAndAccountPathsFor(
            paths.simplifiedAccount.settings.switchPsp.switchToAdyen.index,
            SERVICE_EXTERNAL_ID,
            SERVICE_TYPE
          ),
        })
      })
    })

    describe('post', () => {
      context('when a legalEntityId does not exist', () => {
        beforeEach(() => {
          nextRequest({
            account: GatewayAccountFixture.forSwitchingPsp(
              PaymentProvider.STRIPE,
              PaymentProvider.ADYEN,
              [],
              [{ credentials: CredentialFixture.forAdyen({ legalEntityId: null }) }],
              {
                type: 'live',
              }
            ).toGatewayAccount(),
          })
        })

        it('should throw if legalEntityId is not available', async () => {
          await expect(call('post')).to.be.rejectedWith(
            'Cannot add finance org details: no Adyen legal entity ID on the switching credential'
          )
        })
      })

      context('when a legalEntityId does exist', () => {
        beforeEach(() => {
          nextRequest({
            account: GatewayAccountFixture.forSwitchingPsp(
              PaymentProvider.STRIPE,
              PaymentProvider.ADYEN,
              [],
              [{ credentials: CredentialFixture.forAdyen({ legalEntityId: ORGANISATION_LEGAL_ENTITY_ID }) }],
              {
                type: 'live',
              }
            ).toGatewayAccount(),
            body: {
              annualTurnover: '500000',
              employeeCount: '125',
              financeDay: '12',
              financeMonth: '06',
              financeYear: '2012',
            },
          })
        })

        it('should call createFitnanceOrgDetails with correct values', async () => {
          await call('post')

          sinon.assert.calledOnceWithExactly(
            updateFinanceOrgDetails,
            {
              annualTurnover: '500000',
              employeeCount: '125',
              financeDay: '12',
              financeMonth: '06',
              financeYear: '2012',
            },
            ORGANISATION_LEGAL_ENTITY_ID
          )
        })

        it('should mark the sizeOfOrganisation task as complete', async () => {
          await call('post')

          sinon.assert.calledOnceWithExactly(
            markTaskAsComplete,
            SERVICE_EXTERNAL_ID,
            SERVICE_TYPE,
            SWITCHING_GATEWAY_ACCOUNT.getSwitchingCredential().externalId,
            'sizeOfOrganisation'
          )
        })

        it('should redirect to the adyen index page', async () => {
          await call('post')

          sinon.assert.calledOnceWithExactly(
            res.redirect,
            formatServiceAndAccountPathsFor(
              paths.simplifiedAccount.settings.switchPsp.switchToAdyen.index,
              SERVICE_EXTERNAL_ID,
              SERVICE_TYPE
            )
          )
        })
      })

      context('with an empty form', () => {
        beforeEach(async () => {
          nextRequest({ body: {} })
          await call('post')
        })

        it('should not update the finance org details, complete the task or redirect', () => {
          sinon.assert.notCalled(updateFinanceOrgDetails)
          sinon.assert.notCalled(markTaskAsComplete)
          sinon.assert.notCalled(res.redirect)
        })

        it('should show the page with an error for every field', () => {
          mockResponse.should.have.been.calledOnce
          mockResponse.should.have.been.calledWith(
            sinon.match.any,
            sinon.match.any,
            'simplified-account/settings/adyen-details/finance-org-details'
          )
          sinon.assert.match(mockResponse.firstCall.lastArg, {
            errors: {
              summary: [
                { text: 'Select your operating budget', href: '#annual-turnover' },
                { text: 'Enter the date these figures relate to', href: '#finance-day' },
                { text: 'Select how many people worked for your organisation', href: '#employee-count' },
              ],
              formErrors: {
                annualTurnover: 'Select your operating budget',
                financeDate: 'Enter the date these figures relate to',
                employeeCount: 'Select how many people worked for your organisation',
              },
            },
            backLink: formatServiceAndAccountPathsFor(
              paths.simplifiedAccount.settings.switchPsp.switchToAdyen.index,
              SERVICE_EXTERNAL_ID,
              SERVICE_TYPE
            ),
          })
        })
      })

      context('with an invalid day', () => {
        beforeEach(async () => {
          nextRequest({
            body: {
              annualTurnover: '500000',
              employeeCount: '125',
              financeDay: '31',
              financeMonth: '02',
              financeYear: '2012',
            },
          })
          await call('post')
        })

        it('should not update the finance org details', () => {
          sinon.assert.notCalled(updateFinanceOrgDetails)
        })

        it('should render the template with the error and the submitted values', () => {
          sinon.assert.match(mockResponse.firstCall.lastArg, {
            errors: {
              summary: [{ text: 'Date must be a real date', href: '#finance-day' }],
              formErrors: { financeDate: 'Date must be a real date' },
            },
            annualTurnover: '500000',
            employeeCount: '125',
            financeDate: {
              financeDay: '31',
              financeMonth: '02',
              financeYear: '2012',
            },
          })
        })
      })
    })
  })

  describe('An onboarding service', () => {
    const { res, call, nextRequest } = new ControllerTestBuilder(
      '@controllers/simplified-account/settings/adyen-details/finance-org-details.controller'
    )
      .withServiceExternalId(SERVICE_EXTERNAL_ID)
      .withAccount(ONBOARDING_GATEWAY_ACCOUNT
      )
      .withUser(UserFixture.asServiceAdmin([serviceFixture]).toUser())
      .withStubs({
        '@utils/response': { response: mockResponse },
        '@services/adyen-details.service': { updateFinanceOrgDetails },
        '@services/adyen-setup.service': { markTaskAsComplete },
      })
      .build()

    describe('get', () => {
      it('should call the response method with the backLink', async () => {
        await call('get')

        mockResponse.should.have.been.calledOnce
        const context = mockResponse.firstCall.lastArg as { backLink: string }
        sinon.assert.match(context, {
          backLink: formatServiceAndAccountPathsFor(
            paths.simplifiedAccount.settings.adyenDetails.index,
            SERVICE_EXTERNAL_ID,
            SERVICE_TYPE
          ),
        })
      })
    })

    describe('post', () => {
      context('when a legalEntityId does exist', () => {
        beforeEach(() => {
          nextRequest({
            account: ONBOARDING_GATEWAY_ACCOUNT,
            body: {
              annualTurnover: '500000',
              employeeCount: '125',
              financeDay: '12',
              financeMonth: '06',
              financeYear: '2012',
            },
          })
        })

        it('should redirect to the adyen index page', async () => {
          await call('post')

          sinon.assert.calledOnceWithExactly(
            res.redirect,
            formatServiceAndAccountPathsFor(
              paths.simplifiedAccount.settings.adyenDetails.index,
              SERVICE_EXTERNAL_ID,
              SERVICE_TYPE
            )
          )
        })
      })

      context('with an empty form', () => {
        beforeEach(async () => {
          nextRequest({ body: {} })
          await call('post')
        })

        it('should show the page with an error for every field', () => {
          mockResponse.should.have.been.calledOnce
          mockResponse.should.have.been.calledWith(
            sinon.match.any,
            sinon.match.any,
            'simplified-account/settings/adyen-details/finance-org-details'
          )
          sinon.assert.match(mockResponse.firstCall.lastArg, {
            errors: {
              summary: [
                { text: 'Select your operating budget', href: '#annual-turnover' },
                { text: 'Enter the date these figures relate to', href: '#finance-day' },
                { text: 'Select how many people worked for your organisation', href: '#employee-count' },
              ],
              formErrors: {
                annualTurnover: 'Select your operating budget',
                financeDate: 'Enter the date these figures relate to',
                employeeCount: 'Select how many people worked for your organisation',
              },
            },
            backLink: formatServiceAndAccountPathsFor(
              paths.simplifiedAccount.settings.adyenDetails.index,
              SERVICE_EXTERNAL_ID,
              SERVICE_TYPE
            ),
          })
        })
      })
    })
  })
})
