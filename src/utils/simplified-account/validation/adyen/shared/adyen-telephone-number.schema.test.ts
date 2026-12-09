import { expect } from 'chai'
import { createPhoneNumberSchema } from '@utils/simplified-account/validation/adyen/shared/adyen-telephone-number.schema'
import { fieldError, runValidation } from '@test/test-helpers/test-utils'

const NOT_EMPTY_MESSAGE = 'Enter a telephone number'
const INVALID_MESSAGE = 'Enter a telephone number, like 01632 960 001, 07700 900 982 or +44 0808 157 0192'

const validate = (body: Record<string, unknown>) => runValidation(createPhoneNumberSchema('telephoneNumber'), body)

describe('createPhoneNumberSchema', () => {
  describe('valid telephone numbers', () => {
    for (const telephoneNumber of [
      '020 8123 4567',
      '07400 123456',
      '07400123456',
      '+44 7400 123456',
      '+44 0808 157 0192',
      '  07400 123456  ',
    ]) {
      it(`should pass when the telephone number is "${telephoneNumber}"`, async () => {
        expect((await validate({ telephoneNumber })).isEmpty()).to.be.true
      })
    }
  })

  describe('empty telephone numbers', () => {
    for (const phoneNumber of ['', '   ']) {
      it(`should fail with only the empty message when the telephone number is "${phoneNumber}"`, async () => {
        const errors = await validate({ phoneNumber })
        expect(errors.array()).to.deep.equal([fieldError('telephoneNumber', NOT_EMPTY_MESSAGE, '')])
      })
    }

    it('should fail when the field is missing', async () => {
      const errors = await validate({})
      expect(errors.array()).to.deep.equal([fieldError('telephoneNumber', NOT_EMPTY_MESSAGE, '')])
    })
  })

  describe('invalid telephone numbers', () => {
    for (const telephoneNumber of ['invalid-number', '12345']) {
      it(`should fail when the telephone number is "${telephoneNumber}"`, async () => {
        const errors = await validate({ telephoneNumber })
        expect(errors.array()).to.deep.equal([fieldError('telephoneNumber', INVALID_MESSAGE, telephoneNumber)])
      })
    }
  })

  it('should use custom error messages when provided', async () => {
    const errors = await runValidation(
      createPhoneNumberSchema('telephoneNumber', { errorMessages: { notEmpty: 'Enter a work telephone number' } }),
      {}
    )
    expect(errors.array()).to.deep.equal([fieldError('telephoneNumber', 'Enter a work telephone number', '')])
  })
})
