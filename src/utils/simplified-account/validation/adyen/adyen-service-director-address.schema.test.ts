import { ADYEN_SERVICE_DIRECTOR_ADDRESS_VALIDATIONS } from './adyen-service-director-address.schema'
import { validationResult } from 'express-validator'
import { expect } from 'chai'

describe('adyenServiceDirectorAddressSchema', () => {
  describe('ADYEN_SERVICE_DIRECTOR_ADDRESS_VALIDATIONS', () => {
    it('should pass validation when all fields are valid', async () => {
      const req = {
        body: {
          addressLine1: '1 Test Street',
          addressLine2: 'Flat 2',
          addressCity: 'Swansea',
          addressPostcode: 'T3 5TT',
        },
      }

      await Promise.all(ADYEN_SERVICE_DIRECTOR_ADDRESS_VALIDATIONS.map((validation) => validation.run(req)))
      const errors = validationResult(req)

      expect(errors.isEmpty()).to.be.true
    })

    it('should fail validation for every required field when the body is empty', async () => {
      const req = { body: {} }

      await Promise.all(ADYEN_SERVICE_DIRECTOR_ADDRESS_VALIDATIONS.map((validation) => validation.run(req)))
      const errors = validationResult(req)

      expect(errors.isEmpty()).to.be.false
      expect(errors.mapped()).to.have.all.keys(['addressLine1', 'addressCity', 'addressPostcode'])
    })
  })
})
