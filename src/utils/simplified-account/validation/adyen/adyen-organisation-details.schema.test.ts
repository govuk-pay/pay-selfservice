import {
  adyenOrganisationDetailsSchema,
  ADYEN_ORGANISATION_DETAILS_VALIDATIONS,
} from './adyen-organisation-details.schema'
import { validationResult } from 'express-validator'
import { expect } from 'chai'

describe('adyenOrganisationDetailsSchema', () => {
  describe('ADYEN_ORGANISATION_DETAILS_VALIDATIONS', () => {
    it('should pass validation when all fields are valid', async () => {
      const req = {
        body: {
          organisationName: 'test organisation',
          addressLine1: '5 Spring Terrace',
          addressLine2: 'Flat 1',
          addressCity: 'Swansea',
          addressCountry: 'GB',
          addressPostcode: 'W12AB',
          email: 'homer@test.com',
          hasCompanyRegistrationNumber: 'true',
          telephoneNumber: '0161 496 0123',
          website: 'https://www.gov.uk',
        },
      }

      await Promise.all(ADYEN_ORGANISATION_DETAILS_VALIDATIONS.map((validation) => validation.run(req)))
      const errors = validationResult(req)

      expect(errors.isEmpty()).to.be.true
    })

    it('should fail validation for every required field when the body is empty', async () => {
      const req = { body: {} }

      await Promise.all(ADYEN_ORGANISATION_DETAILS_VALIDATIONS.map((validation) => validation.run(req)))
      const errors = validationResult(req)

      expect(errors.isEmpty()).to.be.false
      expect(errors.mapped()).to.include.all.keys(
        'organisationName',
        'addressLine1',
        'addressCity',
        'addressCountry',
        'addressPostcode',
        'email',
        'telephoneNumber',
        'website'
      )
    })
  })

  describe('organisationName', () => {
    it('should pass validation when organisationName is provided', async () => {
      const req = { body: { organisationName: 'test organisation' } }

      await adyenOrganisationDetailsSchema.organisationName.validate.run(req)
      const errors = validationResult(req)

      expect(errors.isEmpty()).to.be.true
    })

    it('should fail validation if organisationName is empty', async () => {
      const req = { body: { organisationName: '  ' } }

      await adyenOrganisationDetailsSchema.organisationName.validate.run(req)
      const errors = validationResult(req)

      expect(errors.isEmpty()).to.be.false
      expect(errors.array()).to.deep.include({
        type: 'field',
        value: '',
        msg: 'Enter an organisation name',
        path: 'organisationName',
        location: 'body',
      })
    })

    it('should fail validation if organisationName is more than 100 characters', async () => {
      const req = { body: { organisationName: 'a'.repeat(101) } }

      await adyenOrganisationDetailsSchema.organisationName.validate.run(req)
      const errors = validationResult(req)

      expect(errors.isEmpty()).to.be.false
      expect(errors.array()).to.deep.include({
        type: 'field',
        value: 'a'.repeat(101),
        msg: 'Organisation name must be 100 characters or fewer',
        path: 'organisationName',
        location: 'body',
      })
    })

    const forbiddenCharacters = [
      { organisationName: 'spring < terrace', value: 'spring < terrace' },
      { organisationName: 'spring &gt; terrace', value: 'spring > terrace' },
      { organisationName: 'spring | terrace', value: 'spring | terrace' },
    ]
    forbiddenCharacters.forEach(({ organisationName, value }) => {
      it(`should fail validation when organisationName contains forbidden characters: ${organisationName}`, async () => {
        const req = { body: { organisationName } }

        await adyenOrganisationDetailsSchema.organisationName.validate.run(req)
        const errors = validationResult(req)

        expect(errors.isEmpty()).to.be.false
        expect(errors.array()).to.deep.include({
          type: 'field',
          value,
          msg: 'You cannot use any of the following characters < > | in the organisation name',
          path: 'organisationName',
          location: 'body',
        })
      })
    })
  })

  describe('Website validation', () => {
    it('should pass with a valid URL', async () => {
      const req = { body: { website: 'https://www.gov.uk' } }
      await adyenOrganisationDetailsSchema.website.validate.run(req)
      expect(validationResult(req).isEmpty()).to.be.true
    })

    it('should fail with an empty url', async () => {
      const req = { body: { website: '' } }
      await adyenOrganisationDetailsSchema.website.validate.run(req)
      const errors = validationResult(req)
      expect(errors.array()[0].msg).to.equal('Enter a website address')
    })

    it('should fail with an invalid url', async () => {
      const req = { body: { website: 'not-a-valid-url' } }
      await adyenOrganisationDetailsSchema.website.validate.run(req)
      const errors = validationResult(req)
      expect(errors.array()[0].msg).to.equal('Enter a valid website address')
    })

    it('should fail with when missing a url protocol', async () => {
      const req = { body: { website: 'nohttp.exmaple.com' } }
      await adyenOrganisationDetailsSchema.website.validate.run(req)
      const errors = validationResult(req)
      expect(errors.array()[0].msg).to.equal('Enter a valid website address')
    })
  })
})
