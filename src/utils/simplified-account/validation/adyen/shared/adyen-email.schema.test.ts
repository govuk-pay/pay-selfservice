import { validationResult } from 'express-validator'
import { expect } from 'chai'
import { createEmailSchema } from './adyen-email.schema'

describe('createEmailSchema', () => {
  describe('email', () => {
    it('should pass validation when email is valid', async () => {
      const req = { body: { email: 'test@gov.uk' } }

      const validator = createEmailSchema('email')

      await Promise.all(validator.map((v) => v.run(req)))
      const errors = validationResult(req)

      expect(errors.isEmpty()).to.be.true
    })

    it('should fail validation when email is empty', async () => {
      const req = { body: { email: '  ' } }
      const validator = createEmailSchema('email')

      await Promise.all(validator.map((v) => v.run(req)))
      const errors = validationResult(req)

      expect(errors.isEmpty()).to.be.false
      expect(errors.array()).to.deep.equal([
        {
          type: 'field',
          value: '',
          msg: 'Enter an email address',
          path: 'email',
          location: 'body',
        },
      ])
    })

    it('should fail validation when email is not a real email address', async () => {
      const req = { body: { email: 'invalid-email' } }

      const validator = createEmailSchema('email')

      await Promise.all(validator.map((v) => v.run(req)))
      const errors = validationResult(req)

      expect(errors.isEmpty()).to.be.false
      expect(errors.array()).to.deep.equal([
        {
          type: 'field',
          value: 'invalid-email',
          msg: 'Enter a valid email address',
          path: 'email',
          location: 'body',
        },
      ])
    })

    it('should use fieldname and custom error messages when provided', async () => {
      const req = { body: { specialEmailField: 'invalid-email' } }

      const validator = createEmailSchema('specialEmailField', {
        errorMessages: {
          notEmpty: 'Custom empty message',
          isEmail: 'Custom invalid email message',
        },
      })

      await Promise.all(validator.map((v) => v.run(req)))
      const errors = validationResult(req)

      expect(errors.isEmpty()).to.be.false
      expect(errors.array()).to.deep.equal([
        {
          type: 'field',
          value: 'invalid-email',
          msg: 'Custom invalid email message',
          path: 'specialEmailField',
          location: 'body',
        },
      ])
    })
  })
})
