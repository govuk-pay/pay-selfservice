import { ADYEN_RESPONSIBLE_PERSON_CONTACT_DETAILS_VALIDATIONS } from './adyen-responsible-person-contact-details.schema'
import { validationResult } from 'express-validator'
import { expect } from 'chai'

describe('adyenResponsiblePersonContactDetailsSchema', () => {
  describe('ADYEN_RESPONSIBLE_PERSON_CONTACT_DETAILS_VALIDATIONS', () => {
    it('should pass validation when all fields are valid', async () => {
      const req = { body: { telephoneNumber: '01234 567890', email: 'dan@example.com' } }

      await Promise.all(ADYEN_RESPONSIBLE_PERSON_CONTACT_DETAILS_VALIDATIONS.map((validation) => validation.run(req)))
      const errors = validationResult(req)

      expect(errors.isEmpty()).to.be.true
    })

    it('should fail validation for every field when the body is empty', async () => {
      const req = { body: {} }

      await Promise.all(ADYEN_RESPONSIBLE_PERSON_CONTACT_DETAILS_VALIDATIONS.map((validation) => validation.run(req)))
      const errors = validationResult(req)

      expect(errors.isEmpty()).to.be.false
      expect(errors.mapped()).to.include.all.keys('telephoneNumber', 'email')
    })
  })
})
