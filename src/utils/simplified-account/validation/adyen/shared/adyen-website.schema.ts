import { body } from 'express-validator'
import { isValidUrl } from '@utils/validation/server-side-form-validations'
import { type SchemaOptions } from './constants'

const defaultWebsiteMessages = {
  notEmpty: `Enter a website address`,
  isValid: 'Enter a valid website address',
}

export function createWebsiteSchema(
  fieldId: string,
  { errorMessages = {} }: SchemaOptions<typeof defaultWebsiteMessages> = {}
) {
  const messages = { ...defaultWebsiteMessages, ...errorMessages }
  return [
    body(fieldId)
      .trim()
      .notEmpty()
      .withMessage(messages.notEmpty)
      .bail()
      .custom(isValidUrl)
      .withMessage(messages.isValid),
  ]
}
