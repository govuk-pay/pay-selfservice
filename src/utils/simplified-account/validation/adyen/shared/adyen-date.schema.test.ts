import { validationResult, ValidationChain } from 'express-validator'
import { expect } from 'chai'
import sinon from 'sinon'
import { createDateSchema } from './adyen-date.schema'

const BODY = {
  day: '12',
  month: '06',
  year: '2012',
}

const sharedDateSchema = createDateSchema({
  dateField: 'date',
  individualDateFields: {
    day: 'day',
    month: 'month',
    year: 'year',
  },
})

const errorsFor = async (chain: ValidationChain, body: object) => {
  const req = { body }
  await chain.run(req)
  return validationResult(req)
    .array()
    .map((error) => error.msg as string)
}

describe('adyenDateSchema', () => {
  describe('sharedDateSchema', () => {
    it('should pass when the date is real and in the past', async () => {
      expect(await errorsFor(sharedDateSchema.date.validate, BODY)).to.be.empty
    })

    it('should fail when all date fields are blank', async () => {
      expect(await errorsFor(sharedDateSchema.date.validate, { day: '', month: ' ', year: '' })).to.deep.equal([
        'Enter a date',
      ])
    })

    it('should fail when the date is not a real date', async () => {
      expect(await errorsFor(sharedDateSchema.date.validate, { ...BODY, day: '31', month: '02' })).to.deep.equal([
        'Date must be a real date',
      ])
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
        expect(
          await errorsFor(sharedDateSchema.date.validate, {
            day: '01',
            month: '01',
            year: '2025',
          })
        ).to.be.empty
      })

      it('should fail when the date is in the future', async () => {
        expect(await errorsFor(sharedDateSchema.date.validate, { day: '02', month: '01', year: '2025' })).to.deep.equal(
          ['Date must be today or in the past']
        )
      })
    })

    describe('date parts', () => {
      it('should not error on the parts when all date fields are blank', async () => {
        const blank = { day: '', month: '', year: '' }
        for (const part of [sharedDateSchema.day, sharedDateSchema.month, sharedDateSchema.year]) {
          expect(await errorsFor(part.validate, blank)).to.be.empty
        }
      })

      ;[
        { chain: sharedDateSchema.day, body: { day: '' }, msg: 'Date must include a day' },
        { chain: sharedDateSchema.day, body: { day: '32' }, msg: 'Day must be a number between 1 and 31' },
        { chain: sharedDateSchema.month, body: { month: '' }, msg: 'Date must include a month' },
        {
          chain: sharedDateSchema.month,
          body: { month: '13' },
          msg: 'Month must be a number between 1 and 12',
        },
        { chain: sharedDateSchema.year, body: { year: '' }, msg: 'Date must include a year' },
        { chain: sharedDateSchema.year, body: { year: '12' }, msg: 'Year must include 4 numbers' },
      ].forEach(({ chain, body, msg }) => {
        it(`should fail with "${msg}"`, async () => {
          expect(await errorsFor(chain.validate, { ...BODY, ...body })).to.deep.equal([msg])
        })
      })
    })

    //TODO: tests for messages
    describe('Using custom properties', () => {
      const sharedDateSchemaCustomProperties = createDateSchema({
        dateField: 'date-error-message',
        individualDateFields: {
          day: 'dobDay',
          month: 'dobMonth',
          year: 'dobYear',
        },
        messages: {
          allBlank: 'Date of birth cannot be blank',
          notReal: 'Date of birth must be a valid date',
          inFuture: 'Date of birth must not be in the future',
        },
      })

      const CUSTOM_BODY = {
        dobDay: '12',
        dobMonth: '06',
        dobYear: '2012',
      }

      it('should pass when the date is real and in the past', async () => {
        expect(await errorsFor(sharedDateSchemaCustomProperties.date.validate, CUSTOM_BODY)).to.be.empty
      })

      it('should fail when all date fields are blank and display custom error message', async () => {
        expect(
          await errorsFor(sharedDateSchemaCustomProperties.date.validate, { dobDay: '', dobMonth: ' ', dobYear: '' })
        ).to.deep.equal(['Date of birth cannot be blank'])
      })

      it('should fail when the date is not a real date and display custom error message', async () => {
        expect(
          await errorsFor(sharedDateSchemaCustomProperties.date.validate, {
            ...CUSTOM_BODY,
            dobDay: '31',
            dobMonth: '02',
          })
        ).to.deep.equal(['Date of birth must be a valid date'])
      })

      context('relative to today', () => {
        let clock: sinon.SinonFakeTimers

        beforeEach(() => {
          clock = sinon.useFakeTimers(new Date('2025-01-01T12:00:00Z'))
        })

        afterEach(() => {
          clock.restore()
        })

        it('should fail when the date is in the future and display custom error message', async () => {
          expect(
            await errorsFor(sharedDateSchema.date.validate, { day: '02', month: '01', year: '2025' })
          ).to.deep.equal(['Date must be today or in the past'])
        })
      })
    })
  })
})
