import { body } from 'express-validator'
import { invalidTelephoneNumber } from '@utils/telephone-number-utils'
import { SchemaOptions } from './constants'

const defaultPhoneNumberMessages = {
  notEmpty: 'Enter a telephone number',
  isValid: 'Enter a telephone number, like 01632 960 001, 07700 900 982 or +44 0808 157 0192',
}

export const createPhoneNumberSchema = (
  fieldId: string,
  { errorMessages = {} }: SchemaOptions<typeof defaultPhoneNumberMessages> = {}
) => {
  const messages = { ...defaultPhoneNumberMessages, ...errorMessages }
  return [
    body(fieldId)
      .trim()
      .notEmpty()
      .withMessage(messages.notEmpty)
      .bail()
      .custom((telephoneNumber: string) => !invalidTelephoneNumber(telephoneNumber))
      .withMessage(messages.isValid),
  ]
}
