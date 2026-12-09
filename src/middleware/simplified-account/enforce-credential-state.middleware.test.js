import GatewayAccountCredential from '@models/gateway-account-credential/GatewayAccountCredential.class'

const { ENTERED, ACTIVE } = require('@models/constants/credential-state')
const { expect } = require('chai')
const sinon = require('sinon')
const proxyquire = require('proxyquire')
const { ADYEN } = require('@models/constants/payment-providers')
const { NotFoundError } = require('@root/errors')
const GatewayAccount = require('@models/gateway-account/GatewayAccount.class')
const gatewayAccountFixtures = require('@test/fixtures/gateway-account.fixtures')

describe('Middleware: enforceCredentialState', () => {
  let enforceCredentialState, req, res, next

  beforeEach(() => {
    enforceCredentialState = proxyquire('./enforce-credential-state.middleware', {})
    req = {
      account: new GatewayAccount(
        gatewayAccountFixtures.validGatewayAccount({
          payment_provider: ADYEN,
          gateway_account_credentials: [{ state: ENTERED }],
        })
      ),
    }
    res = {}
    next = sinon.stub()
  })

  it('should call next() when credential state and enforced state is ENTERED', () => {
    const middleware = enforceCredentialState([ENTERED])
    middleware(req, res, next)

    expect(next.calledOnce).to.be.true
    expect(next.args[0]).to.be.empty
  })

  it('should call next() with error when credential state is ENTERED and enforced state is ACTIVE', () => {
    const middleware = enforceCredentialState([ACTIVE])
    middleware(req, res, next)
    const expectedError = sinon.match
      .instanceOf(NotFoundError)
      .and(
        sinon.match.has(
          'message',
          'Attempted to access setting with credential state(s) [ENTERED]. Valid credential state(s) are [ACTIVE]'
        )
      )
    sinon.assert.calledWith(next, expectedError)
  })
})
