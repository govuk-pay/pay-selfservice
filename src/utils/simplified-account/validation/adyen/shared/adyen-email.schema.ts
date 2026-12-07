import { body } from 'express-validator'
import { type SchemaOptions } from './constants'

const defaultEmailMessages = {
  notEmpty: 'Enter an email address',
  isEmail: 'Enter a valid email address',
}

export const createEmailSchema = (
  fieldId: string,
  { errorMessages = {} }: SchemaOptions<typeof defaultEmailMessages> = {}
) => {
  const messages = { ...defaultEmailMessages, ...errorMessages }
  return [
    body(fieldId)
    .trim()
    .notEmpty()
    .withMessage(messages.notEmpty)
    .bail()
    .isEmail()
    .withMessage(messages.isEmail)]
}
