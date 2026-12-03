import { validationResult, ValidationChain } from 'express-validator'
import { expect } from 'chai'
import sinon from 'sinon'
import { adyenFinanceOrgDetailsSchema } from '@utils/simplified-account/validation/adyen/adyen-finance-org-details.schema'

const { annualTurnover, employeeCount, financeDate } = adyenFinanceOrgDetailsSchema

const VALID_DATE = { financeDay: '12', financeMonth: '06', financeYear: '2012' }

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

  describe('financeDate', () => {
    it('should pass when the date is real and in the past', async () => {
      expect(await errorsFor(financeDate.validate, VALID_DATE)).to.be.empty
    })

    it('should fail when all date fields are blank', async () => {
      expect(
        await errorsFor(financeDate.validate, { financeDay: '', financeMonth: ' ', financeYear: '' })
      ).to.deep.equal(['Enter the date these figures relate to'])
    })

    it('should fail when the date is not a real date', async () => {
      expect(
        await errorsFor(financeDate.validate, { ...VALID_DATE, financeDay: '31', financeMonth: '02' })
      ).to.deep.equal(['Date must be a real date'])
    })

    context('relative to today', () => {
      let clock: sinon.SinonFakeTimers

      beforeEach(() => {
        clock = sinon.useFakeTimers(new Date('2025-01-01T12:00:00Z'))
      })

      afterEach(() => {
        clock.restore()
      })

      it('should pass when the date is today', async () => {
        expect(await errorsFor(financeDate.validate, { financeDay: '01', financeMonth: '01', financeYear: '2025' })).to
          .be.empty
      })

      it('should fail when the date is in the future', async () => {
        expect(
          await errorsFor(financeDate.validate, { financeDay: '02', financeMonth: '01', financeYear: '2025' })
        ).to.deep.equal(['Date must be today or in the past'])
      })
    })

    describe('date parts', () => {
      it('should not error on the parts when all date fields are blank', async () => {
        const blank = { financeDay: '', financeMonth: '', financeYear: '' }
        for (const part of [financeDate.financeDay, financeDate.financeMonth, financeDate.financeYear]) {
          expect(await errorsFor(part.validate, blank)).to.be.empty
        }
      })
      ;[
        { chain: financeDate.financeDay, body: { financeDay: '' }, msg: 'Date must include a day' },
        { chain: financeDate.financeDay, body: { financeDay: '32' }, msg: 'Day must be a number between 1 and 31' },
        { chain: financeDate.financeMonth, body: { financeMonth: '' }, msg: 'Date must include a month' },
        {
          chain: financeDate.financeMonth,
          body: { financeMonth: '13' },
          msg: 'Month must be a number between 1 and 12',
        },
        { chain: financeDate.financeYear, body: { financeYear: '' }, msg: 'Date must include a year' },
        { chain: financeDate.financeYear, body: { financeYear: '12' }, msg: 'Year must include 4 numbers' },
      ].forEach(({ chain, body, msg }) => {
        it(`should fail with "${msg}"`, async () => {
          expect(await errorsFor(chain.validate, { ...VALID_DATE, ...body })).to.deep.equal([msg])
        })
      })
    })
  })
})
