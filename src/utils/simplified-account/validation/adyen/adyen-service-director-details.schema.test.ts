import { ADYEN_SERVICE_DIRECTOR_DETAILS_VALIDATIONS } from './adyen-service-director-details.schema'
import { validationResult } from 'express-validator'
import { expect } from 'chai'

describe('ADYEN_SERVICE_DIRECTOR_DETAILS_VALIDATIONS', () => {
  it('should pass validation when all fields are valid', async () => {
    const req = {
      body: {
        firstName: 'John',
        lastName: 'Doe',
        dobDay: '01',
        dobMonth: '01',
        dobYear: '1990',
        email: 'example@govuk.com',
      },
    }

    await Promise.all(ADYEN_SERVICE_DIRECTOR_DETAILS_VALIDATIONS.map((v) => v.run(req)))
    const errors = validationResult(req)
    expect(errors.array()).to.be.empty
  })

  it('should fail validation when required fields are missing', async () => {
    const req = {
      body: {},
    }

    await Promise.all(ADYEN_SERVICE_DIRECTOR_DETAILS_VALIDATIONS.map((v) => v.run(req)))
    const errors = validationResult(req)
    expect(errors.mapped()).to.include.all.keys('firstName', 'lastName', 'dob', 'email')
  })
})
