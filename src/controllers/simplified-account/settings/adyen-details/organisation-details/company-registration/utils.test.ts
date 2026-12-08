import { PaymentProvider } from '@models/constants/payment-provider'
import { GatewayAccountFixture } from '@test/fixtures/gateway-account/gateway-account.fixture'
import { ServiceFixture } from '@test/fixtures/service/service.fixture'
import { OrganisationDetailsSession } from '../constants'
import sinon from 'sinon'
import proxyquire from 'proxyquire'
import { MerchantDetailsFixture } from '@test/fixtures/service/merchant-details.fixture'
import { GatewayAccountCredentialFixture } from '@test/fixtures/gateway-account/gateway-account-credential.fixture'
import { ADYEN } from '@models/constants/payment-providers'

const TELEPHONE_NUMBER = '01234 567890'
const SERVICE = new ServiceFixture({
  externalId: 'service123abc',
  merchantDetails: new MerchantDetailsFixture({
    telephoneNumber: TELEPHONE_NUMBER,
  }),
}).toService()
const SWITCHING_GATEWAY_ACCOUNT = GatewayAccountFixture.forSwitchingPsp(
  PaymentProvider.STRIPE,
  PaymentProvider.ADYEN,
  [],
  [],
  {
    type: 'live',
  }
).toGatewayAccount()
const ONBOARDING_GATEWAY_ACCOUNT = GatewayAccountFixture.forAdyen({
  type: 'live',
  gatewayAccountCredentials: [new GatewayAccountCredentialFixture({ paymentProvider: ADYEN })],
}).toGatewayAccount()
const SWITCHING_CREDENTIAL_ID = SWITCHING_GATEWAY_ACCOUNT.getSwitchingCredential().externalId
const ONBOARDING_CREDENTIAL_ID = ONBOARDING_GATEWAY_ACCOUNT.getActiveCredential()!.externalId
const USER_EXTERNAL_ID = 'user123abc'
const SESSION = new OrganisationDetailsSession({
  organisationName: 'Test Org',
  governmentActivity: 'general-local',
  companyRegistrationNumber: '01234567',
})

const createOrganisation = sinon.stub().resolves({
  legalEntity: { id: 'LE123' },
  businessLine: { id: 'BL123' },
  accountHolder: { id: 'AH123' },
  balanceAccount: { id: 'BA123' },
})
const createStore = sinon.stub().resolves({ id: 'ST123' })
const markTaskAsComplete = sinon.stub().resolves()
const setAdyenStoreId = sinon.stub().resolves()
const getStripeStatementDescriptor = sinon.stub().resolves('TEST SERVICE')

const { submitOrganisationDetails } = proxyquire('./utils', {
  '@services/adyen-details.service': { createOrganisation, createStore, setAdyenStoreId },
  '@services/stripe-details.service': { getStripeStatementDescriptor },
  '@services/adyen-setup.service': { markTaskAsComplete },
}) as typeof import('./utils')

describe('submitOrganisationDetails', () => {
  beforeEach(() => {
    sinon.resetHistory()
  })
  describe('A migrating service', () => {
    it('should create Adyen legal entity and mark organisation details task as complete', async () => {
      await submitOrganisationDetails(
        SERVICE,
        SWITCHING_GATEWAY_ACCOUNT,
        USER_EXTERNAL_ID,
        SESSION,
        SWITCHING_CREDENTIAL_ID
      )

      sinon.assert.calledOnceWithExactly(
        createOrganisation,
        SESSION,
        SERVICE,
        SWITCHING_GATEWAY_ACCOUNT.type,
        SWITCHING_CREDENTIAL_ID,
        USER_EXTERNAL_ID
      )

      sinon.assert.calledOnceWithExactly(
        setAdyenStoreId,
        SERVICE.externalId,
        SWITCHING_GATEWAY_ACCOUNT.type,
        SWITCHING_CREDENTIAL_ID,
        USER_EXTERNAL_ID,
        'ST123'
      )

      sinon.assert.calledOnceWithExactly(
        markTaskAsComplete,
        SERVICE.externalId,
        SWITCHING_GATEWAY_ACCOUNT.type,
        SWITCHING_CREDENTIAL_ID,
        'organisationDetails'
      )

      sinon.assert.callOrder(
        createOrganisation,
        getStripeStatementDescriptor,
        createStore,
        setAdyenStoreId,
        markTaskAsComplete
      )
    })

    it('should create a store for the business line using the Stripe statement descriptor', async () => {
      await submitOrganisationDetails(
        SERVICE,
        SWITCHING_GATEWAY_ACCOUNT,
        USER_EXTERNAL_ID,
        SESSION,
        SWITCHING_CREDENTIAL_ID
      )

      sinon.assert.calledOnceWithExactly(getStripeStatementDescriptor, SWITCHING_GATEWAY_ACCOUNT)
      sinon.assert.calledOnceWithExactly(createStore, {
        businessLineId: 'BL123',
        balanceAccountId: 'BA123',
        serviceName: SERVICE.name,
        statementDescriptor: 'TEST SERVICE',
        organisationDetails: SESSION,
      })
    })
  })

  describe('An onboarding service', () => {
    it('should create Adyen legal entity and mark organisation details task as complete', async () => {
      await submitOrganisationDetails(
        SERVICE,
        ONBOARDING_GATEWAY_ACCOUNT,
        USER_EXTERNAL_ID,
        SESSION,
        ONBOARDING_CREDENTIAL_ID
      )

      sinon.assert.calledOnceWithExactly(
        createOrganisation,
        SESSION,
        SERVICE,
        ONBOARDING_GATEWAY_ACCOUNT.type,
        ONBOARDING_CREDENTIAL_ID,
        USER_EXTERNAL_ID
      )
      sinon.assert.calledOnceWithExactly(
        markTaskAsComplete,
        SERVICE.externalId,
        ONBOARDING_GATEWAY_ACCOUNT.type,
        ONBOARDING_CREDENTIAL_ID,
        'organisationDetails'
      )

      sinon.assert.callOrder(createOrganisation, markTaskAsComplete)

      sinon.assert.notCalled(createStore)
      sinon.assert.notCalled(setAdyenStoreId)
      sinon.assert.notCalled(getStripeStatementDescriptor)
    })

    it('should not create a store or get Stipe statement descriptor', () => {
      sinon.assert.notCalled(createStore)
      sinon.assert.notCalled(setAdyenStoreId)
      sinon.assert.notCalled(getStripeStatementDescriptor)
    })
  })
})
