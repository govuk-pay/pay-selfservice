import { expect } from 'chai'
import { createAddressSchema } from './adyen-address.schema'
import { runValidation, fieldError } from '@test/test-helpers/test-utils'

const VALID_ADDRESS = {
  addressLine1: '1 Test Street',
  addressLine2: 'Flat 2',
  addressCity: 'Swansea',
  addressPostcode: 'T3 5TT',
}

const validate = (body: Record<string, unknown>) => runValidation(createAddressSchema(), body)

describe('createAddressSchema', () => {
  context('when includeCountry is false', () => {
    it('should pass validation when address is valid', async () => {
      const errors = await validate({ ...VALID_ADDRESS })
      expect(errors.isEmpty()).to.be.true
    })

    it('should fail validation when address is empty', async () => {
      const errors = await validate({})

      expect(errors.isEmpty()).to.be.false
      expect(errors.array()).to.deep.equal([
        fieldError('addressLine1', 'Enter address line 1', ''),
        fieldError('addressCity', 'Enter a town or city', ''),
        fieldError('addressPostcode', 'Enter a postcode', ''),
      ])
    })
  })

  context('when includeCountry is true', () => {
    it('should pass validation when address is valid and includeCountry is true', async () => {
      const errors = await validate({ ...VALID_ADDRESS, ...{ addressCountry: 'GB' } })
      expect(errors.isEmpty()).to.be.true
    })
  })

  it('should use fieldPrefix when provided', async () => {
    const validator = createAddressSchema('test')
    const errors = await runValidation(validator, {})

    expect(errors.isEmpty()).to.be.false
    expect(errors.mapped()).to.have.all.keys('testLine1', 'testCity', 'testPostcode')
  })

  it('should use custom error messages when provided', async () => {
    const errorMessages = {
      line1NotEmpty: 'Custom line 1 not empty message',
      cityNotEmpty: 'Custom city not empty message',
      postcodeNotEmpty: 'Custom postcode not empty message',
    }
    const validator = createAddressSchema('address', { errorMessages })
    const errors = await runValidation(validator, {})
    const errorMap = errors.mapped()

    expect(errorMap.addressLine1.msg).to.equal('Custom line 1 not empty message')
    expect(errorMap.addressCity.msg).to.equal('Custom city not empty message')
    expect(errorMap.addressPostcode.msg).to.equal('Custom postcode not empty message')
  })

  describe('Line1', () => {
    it('should fail validation when line1 is empty', async () => {
      const errors = await validate({ ...VALID_ADDRESS, ...{ addressLine1: '' } })

      expect(errors.isEmpty()).to.be.false
      expect(errors.array()).to.deep.equal([fieldError('addressLine1', 'Enter address line 1', '')])
    })

    it('should fail validation when line1 is too short', async () => {
      const addressLine1 = 'a'
      const errors = await validate({ ...VALID_ADDRESS, ...{ addressLine1 } })

      expect(errors.isEmpty()).to.be.false
      expect(errors.array()).to.deep.equal([
        fieldError('addressLine1', 'Address line 1 must be 3 characters or more', addressLine1),
      ])
    })

    it('should fail validation when line1 is too long', async () => {
      const addressLine1 = 'a'.repeat(256)
      const errors = await validate({ ...VALID_ADDRESS, ...{ addressLine1 } })

      expect(errors.isEmpty()).to.be.false
      expect(errors.array()).to.deep.equal([
        fieldError('addressLine1', 'Address line 1 must be 255 characters or fewer', addressLine1),
      ])
    })

    it('should fail validation when line1 contains only numbers', async () => {
      const addressLine1 = '123456'
      const errors = await validate({ ...VALID_ADDRESS, ...{ addressLine1 } })

      expect(errors.isEmpty()).to.be.false
      expect(errors.array()).to.deep.equal([
        fieldError('addressLine1', 'Address line 1 must include the building and street', addressLine1),
      ])
    })

    it('should fail validation when line1 contains invalid characters', async () => {
      const addressLine1 = '123 Main St <script>'
      const errors = await validate({ ...VALID_ADDRESS, ...{ addressLine1 } })

      expect(errors.isEmpty()).to.be.false
      expect(errors.array()).to.deep.equal([
        fieldError(
          'addressLine1',
          'You cannot use any of the following characters < > | in address line 1',
          addressLine1
        ),
      ])
    })
  })

  describe('Line2', () => {
    it('should fail validation when line2 is too long', async () => {
      const addressLine2 = 'a'.repeat(256)
      const errors = await validate({ ...VALID_ADDRESS, ...{ addressLine2 } })

      expect(errors.isEmpty()).to.be.false
      expect(errors.array()).to.deep.equal([
        fieldError('addressLine2', 'Address line 2 must be 255 characters or fewer', addressLine2),
      ])
    })

    it('should fail validation when line2 contains invalid characters', async () => {
      const addressLine2 = '<> this is a test'
      const errors = await validate({ ...VALID_ADDRESS, ...{ addressLine2 } })

      expect(errors.isEmpty()).to.be.false
      expect(errors.array()).to.deep.equal([
        fieldError(
          'addressLine2',
          'You cannot use any of the following characters < > | in address line 2',
          addressLine2
        ),
      ])
    })
  })

  describe('City', () => {
    it('should fail validation when city is empty', async () => {
      const addressCity = ''
      const errors = await validate({ ...VALID_ADDRESS, ...{ addressCity } })

      expect(errors.isEmpty()).to.be.false
      expect(errors.array()).to.deep.equal([fieldError('addressCity', 'Enter a town or city', '')])
    })

    it('should fail validation when city is too short', async () => {
      const addressCity = 'a'
      const errors = await validate({ ...VALID_ADDRESS, ...{ addressCity } })

      expect(errors.isEmpty()).to.be.false
      expect(errors.array()).to.deep.equal([
        fieldError('addressCity', 'Town or city must be 3 characters or more', addressCity),
      ])
    })

    it('should fail validation when city is too long', async () => {
      const addressCity = 'a'.repeat(256)
      const errors = await validate({ ...VALID_ADDRESS, ...{ addressCity } })

      expect(errors.isEmpty()).to.be.false
      expect(errors.array()).to.deep.equal([
        fieldError('addressCity', 'Town or city must be 255 characters or fewer', addressCity),
      ])
    })

    it('should fail validation when city containst invalid characters', async () => {
      const addressCity = '<> wrong'
      const errors = await validate({ ...VALID_ADDRESS, ...{ addressCity } })

      expect(errors.isEmpty()).to.be.false
      expect(errors.array()).to.deep.equal([
        fieldError('addressCity', 'You cannot use any of the following characters < > | in town or city', addressCity),
      ])
    })
  })

  describe('Postcode', () => {
    context('when includeCountry is false', () => {
      const validPostcodes = ['T3 5TT', 'T35TT', 't3 5tt']
      validPostcodes.forEach((addressPostcode) => {
        it(`should pass validation when addressPostcode is: ${addressPostcode}`, async () => {
          const errors = await validate({ ...VALID_ADDRESS, ...{ addressPostcode } })

          expect(errors.isEmpty()).to.be.true
        })
      })

      it('should fail validation when postcode is empty', async () => {
        const addressPostcode = ''
        const errors = await validate({ ...VALID_ADDRESS, ...{ addressPostcode } })

        expect(errors.isEmpty()).to.be.false
        expect(errors.array()).to.deep.equal([fieldError('addressPostcode', 'Enter a postcode', '')])
      })

      it('should fail validation when postcode is not a real postcode', async () => {
        const addressPostcode = 'invalid-postcode'
        const errors = await validate({ ...VALID_ADDRESS, ...{ addressPostcode } })

        expect(errors.isEmpty()).to.be.false
        expect(errors.array()).to.deep.equal([
          fieldError('addressPostcode', 'Enter a real postcode', 'INVALID-POSTCODE'),
        ])
      })
    })

    context('when includeCountry is true', () => {
      context('when country is GB', () => {
        it('should fail validation when postcode is not a real postcode', async () => {
          const errors = await validate({
            ...VALID_ADDRESS,
            ...{ addressPostcode: 'invalid-postcode', addressCountry: 'GB' },
          })

          expect(errors.isEmpty()).to.be.false
          expect(errors.array()).to.deep.equal([
            fieldError('addressPostcode', 'Enter a real postcode', 'INVALID-POSTCODE'),
          ])
        })

        it('should pass validation when postcode is a real postcode', async () => {
          const errors = await validate({ ...VALID_ADDRESS, ...{ addressPostcode: 'T3 5TT', addressCountry: 'GB' } })

          expect(errors.isEmpty()).to.be.true
        })
      })

      context('when country is not GB', () => {
        it('should pass validation when postcode is not a real postcode', async () => {
          const body = { ...VALID_ADDRESS, ...{ addressPostcode: 'invalid-postcode', addressCountry: 'US' } }
          const validator = createAddressSchema('address', { includeCountry: true })
          const errors = await runValidation(validator, body)

          expect(errors.isEmpty()).to.be.true
        })
      })
    })
  })

  describe('Country', () => {
    context('when includeCountry is true', () => {
      it('should pass validation when country is valid', async () => {
        const body = { ...VALID_ADDRESS, ...{ addressCountry: 'GB' } }
        const validator = createAddressSchema('address', { includeCountry: true })
        const errors = await runValidation(validator, body)

        expect(errors.isEmpty()).to.be.true
      })

      it('should fail validation when country is empty', async () => {
        const body = { ...VALID_ADDRESS, ...{ addressCountry: '' } }
        const validator = createAddressSchema('address', { includeCountry: true })
        const errors = await runValidation(validator, body)

        expect(errors.isEmpty()).to.be.false
        expect(errors.array()).to.deep.equal([fieldError('addressCountry', 'Select a country', '')])
      })

      it('should fail validation when country is invalid', async () => {
        const body = { ...VALID_ADDRESS, ...{ addressCountry: 'not a country code' } }
        const validator = createAddressSchema('address', { includeCountry: true })
        const errors = await runValidation(validator, body)

        expect(errors.isEmpty()).to.be.false
        expect(errors.array()).to.deep.equal([
          fieldError('addressCountry', 'Country must be a valid 2-character country code', 'not a country code'),
        ])
      })
    })
  })
})
