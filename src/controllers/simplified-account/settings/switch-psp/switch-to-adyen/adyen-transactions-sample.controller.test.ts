import sinon from 'sinon'
import ControllerTestBuilder from '@test/test-helpers/simplified-account/controllers/ControllerTestBuilder.class'
import supportedPolicyDocuments from '@controllers/policy/supported-policy-documents'

const mockResponse = sinon.stub()

const mockBucketGetLinkToPdf = sinon.stub<[unknown], Promise<string>>().resolves('html-url-link')

const mockBucketService = {
  generatePrivateLink: mockBucketGetLinkToPdf,
}

const { req, res, next, call } = new ControllerTestBuilder(
  '@controllers/simplified-account/settings/switch-psp/switch-to-adyen/adyen-transactions-sample.controller'
)
  .withStubs({
    '@utils/response': { response: mockResponse },
    '@controllers/policy/aws-s3-policy-bucket': mockBucketService,
  })
  .build()

let documentConfig: unknown

describe('Controller: settings/switch-psp/switch-to-adyen/adyen-transactions-sample', () => {
  before(async () => {
    documentConfig = await supportedPolicyDocuments.lookup('adyen-transactions-sample-2026')
  })
  it('should call s3 policy bucket for private link and download document', async function () {
    await call('get')
    sinon.assert.calledWith(mockBucketService.generatePrivateLink, documentConfig)
  })

  it('should call the response method', async () => {
    await call('get')
    sinon.assert.calledOnce(mockResponse)
    sinon.assert.notCalled(next)
  })

  it('should pass req, res and template path to the response method', async () => {
    await call('get')
    sinon.assert.calledWith(
      mockResponse,
      req,
      res,
      'simplified-account/settings/switch-psp/switch-to-adyen/adyen-transactions-sample'
    )
  })

  it('should pass the context data to the response method', async () => {
    await call('get')
    const context = mockResponse.args[0][3] as { downloadLink: string }
    sinon.assert.match(context, {
      downloadLink: 'html-url-link',
    })
  })

  it('should handle error', async () => {
    const error = Object.assign(new Error('invalid path'), { code: '404' })
    mockBucketGetLinkToPdf.rejects(error)
    await call('get')
    sinon.assert.notCalled(mockResponse)
    sinon.assert.calledWith(next, error)
  })
})
