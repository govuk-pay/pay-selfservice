import { body, Meta } from 'express-validator'
import { postcodeRegex } from '@utils/validation/postcode-validation'
import { SchemaOptions } from './constants'

const ADDRESS_FIELD_MIN_LENGTH = 3
const ADDRESS_FIELD_MAX_LENGTH = 255

const NUMBERS_ONLY_REGEX = /^[\d\s]+$/
const INVALID_CHARS_REGEX = /^[^<>|]*$/

const defaultMessages = {
  line1NotEmpty: 'Enter address line 1',
  line1MaxLength: `Address line 1 must be ${ADDRESS_FIELD_MAX_LENGTH} characters or fewer`,
  line1MinLength: `Address line 1 must be ${ADDRESS_FIELD_MIN_LENGTH} characters or more`,
  line1NotNumbersOnly: 'Address line 1 must include the building and street',
  line1InvalidCharacters: 'You cannot use any of the following characters < > | in address line 1',
  line2MaxLength: `Address line 2 must be ${ADDRESS_FIELD_MAX_LENGTH} characters or fewer`,
  line2InvalidCharacters: 'You cannot use any of the following characters < > | in address line 2',
  cityNotEmpty: 'Enter a town or city',
  cityMinLength: `Town or city must be ${ADDRESS_FIELD_MIN_LENGTH} characters or more`,
  cityMaxLength: `Town or city must be ${ADDRESS_FIELD_MAX_LENGTH} characters or fewer`,
  cityNotNumbersOnly: 'Enter a town or city',
  cityInvalidCharacters: 'You cannot use any of the following characters < > | in town or city',
  postcodeNotEmpty: 'Enter a postcode',
  postcodeInvalid: 'Enter a real postcode',
  countryNotEmpty: 'Select a country',
  countryInvalid: 'Country must be a valid 2-character country code',
}

interface CreateAddressSchemaOptions extends SchemaOptions<typeof defaultMessages> {
  includeCountry?: boolean
}

export const createAddressSchema = (
  fieldPrefix = 'address',
  { errorMessages = {}, includeCountry = false }: CreateAddressSchemaOptions = {}
) => {
  const messages = { ...defaultMessages, ...errorMessages }

  const fieldName = (field: string) => `${fieldPrefix}${field}`

  const isUKAddress = (_: string, { req }: Meta) => {
    const body = req.body as Record<string, unknown>
    return !(includeCountry && body[fieldName('Country')] !== 'GB')
  }

  return [
    body(fieldName('Line1'))
      .trim()
      .notEmpty()
      .withMessage(messages.line1NotEmpty)
      .bail()
      .isLength({ min: ADDRESS_FIELD_MIN_LENGTH })
      .withMessage(messages.line1MinLength)
      .bail()
      .isLength({ max: ADDRESS_FIELD_MAX_LENGTH })
      .withMessage(messages.line1MaxLength)
      .bail()
      .not()
      .matches(NUMBERS_ONLY_REGEX)
      .withMessage(messages.line1NotNumbersOnly)
      .bail()
      .unescape()
      .matches(INVALID_CHARS_REGEX)
      .withMessage(messages.line1InvalidCharacters),
    body(fieldName('Line2'))
      .optional({ values: 'falsy' })
      .trim()
      .isLength({ max: ADDRESS_FIELD_MAX_LENGTH })
      .withMessage(messages.line2MaxLength)
      .bail()
      .unescape()
      .matches(INVALID_CHARS_REGEX)
      .withMessage(messages.line2InvalidCharacters),
    body(fieldName('City'))
      .trim()
      .notEmpty()
      .withMessage(messages.cityNotEmpty)
      .bail()
      .isLength({ min: ADDRESS_FIELD_MIN_LENGTH })
      .withMessage(messages.cityMinLength)
      .bail()
      .isLength({ max: ADDRESS_FIELD_MAX_LENGTH })
      .withMessage(messages.cityMaxLength)
      .bail()
      .not()
      .matches(NUMBERS_ONLY_REGEX)
      .withMessage(messages.cityNotNumbersOnly)
      .bail()
      .unescape()
      .matches(INVALID_CHARS_REGEX)
      .withMessage(messages.cityInvalidCharacters),
    body(fieldName('Country'))
      .if(() => includeCountry)
      .trim()
      .notEmpty()
      .withMessage(messages.countryNotEmpty)
      .bail()
      .isLength({ min: 2, max: 2 })
      .withMessage(messages.countryInvalid),
    body(fieldName('Postcode'))
      .trim()
      .toUpperCase()
      .notEmpty()
      .withMessage(messages.postcodeNotEmpty)
      .bail()
      .if(isUKAddress)
      .matches(postcodeRegex)
      .withMessage(messages.postcodeInvalid),
  ]
}
