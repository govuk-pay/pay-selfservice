import { validationResult, ValidationChain } from 'express-validator'
import { expect } from 'chai'
import { adyenFinanceOrgDetailsSchema } from '@utils/simplified-account/validation/adyen/adyen-finance-org-details.schema'

const { annualTurnover, employeeCount } = adyenFinanceOrgDetailsSchema

const errorsFor = async (chain: ValidationChain, body: object) => {
  const req = { body }
  await chain.run(req)
  return validationResult(req)
    .array()
    .map((error) => error.msg as string)
}

describe('adyenFinanceOrgDetailsSchema', () => {
  describe('annualTurnover', () => {
    it('should pass when annualTurnover is one of the options', async () => {
      expect(await errorsFor(annualTurnover.validate, { annualTurnover: '10000000' })).to.be.empty
    })
    ;[undefined, '', '123'].forEach((value) => {
      it(`should fail when annualTurnover is "${value}"`, async () => {
        expect(await errorsFor(annualTurnover.validate, { annualTurnover: value })).to.deep.equal([
          'Select your operating budget',
        ])
      })
    })
  })

  describe('employeeCount', () => {
    it('should pass when employeeCount is one of the options', async () => {
      expect(await errorsFor(employeeCount.validate, { employeeCount: '500' })).to.be.empty
    })
    ;[undefined, '', '1'].forEach((value) => {
      it(`should fail when employeeCount is "${value}"`, async () => {
        expect(await errorsFor(employeeCount.validate, { employeeCount: value })).to.deep.equal([
          'Select how many people worked for your organisation',
        ])
      })
    })
  })
})
