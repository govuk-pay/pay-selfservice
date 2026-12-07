import { body } from 'express-validator'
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
      .isURL({ require_protocol: false, protocols: ['http', 'https'] })
      .withMessage(messages.isValid)
      .bail()
      .customSanitizer((value: string) => {
        if (value && !/^https?:\/\//i.test(value)) {
          return `https://${value}`
        }
        return value
      }),
  ]
}
