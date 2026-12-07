import { expect } from 'chai'
import { createWebsiteSchema } from './adyen-website.schema'
import { runValidation, fieldError } from '@test/test-helpers/test-utils'

describe('createWebsiteSchema', () => {
  describe('website', () => {
    it('should pass with a valid URL', async () => {
      const body = { website: 'https://www.gov.uk' }
      const validator = createWebsiteSchema('website')
      const errors = await runValidation(validator, body)
      expect(errors.isEmpty()).to.be.true
    })

    it('should fail with an empty url', async () => {
      const body = { website: '' }
      const validator = createWebsiteSchema('website')
      const errors = await runValidation(validator, body)

      expect(errors.isEmpty()).to.be.false
      expect(errors.array()).to.deep.equal([fieldError('website', 'Enter a website address', '')])
    })

    it('should fail with an invalid url', async () => {
      const body = { website: 'not-a-valid-url' }
      const validator = createWebsiteSchema('website')
      const errors = await runValidation(validator, body)

      expect(errors.isEmpty()).to.be.false
      expect(errors.array()).to.deep.equal([fieldError('website', 'Enter a valid website address', 'not-a-valid-url')])
    })

    it('should fail if given protocols other than http or https', async () => {
      const req = { body: { website: 'ftp://example.com' } }
      const validator = createWebsiteSchema('website')
      const errors = await runValidation(validator, req.body)

      expect(errors.isEmpty()).to.be.false
      expect(errors.array()).to.deep.equal([
        fieldError('website', 'Enter a valid website address', 'ftp://example.com'),
      ])
    })

    it('should fail with when missing a url protocol', async () => {
      const req = { body: { website: 'nohttp.exmaple.com' } }
      const validator = createWebsiteSchema('website')
      const errors = await runValidation(validator, req.body)

      expect(errors.isEmpty()).to.be.false
      expect(errors.array()).to.deep.equal([
        {
          type: 'field',
          value: 'nohttp.exmaple.com',
          msg: 'Enter a valid website address',
          path: 'website',
          location: 'body',
        },
      ])
    })

    it('should use fieldname and custom error messages when provided', async () => {
      const req = { body: { specialWebsiteField: 'not-a-valid-url' } }
      const validator = createWebsiteSchema('specialWebsiteField', {
        errorMessages: {
          notEmpty: 'Custom empty message',
          isValid: 'Custom invalid website message',
        },
      })

      const errors = await runValidation(validator, req.body)

      expect(errors.isEmpty()).to.be.false
      expect(errors.array()).to.deep.equal([
        fieldError('specialWebsiteField', 'Custom invalid website message', 'not-a-valid-url'),
      ])
    })
  })
})
