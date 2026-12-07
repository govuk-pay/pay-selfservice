import { body, ValidationChain } from 'express-validator'
import { isValidUrl } from '@utils/validation/server-side-form-validations'
import { createEmailSchema } from './shared/adyen-email.schema'
import { createPhoneNumberSchema } from '@utils/simplified-account/validation/adyen/shared/adyen-telephone-number.schema'
import { createAddressSchema } from './shared/adyen-address.schema'

const ORGANISATION_NAME_MIN_LENGTH = 3
const ORGANISATION_NAME_MAX_LENGTH = 100

const NUMBERS_ONLY_REGEX = /^[\d\s]+$/

const adyenOrganisationDetailsSchema = {
  organisationName: {
    validate: body('organisationName')
      .trim()
      .notEmpty()
      .withMessage('Enter an organisation name')
      .bail()
      .isLength({ min: ORGANISATION_NAME_MIN_LENGTH })
      .withMessage(`Organisation name must be ${ORGANISATION_NAME_MIN_LENGTH} characters or more`)
      .bail()
      .isLength({ max: ORGANISATION_NAME_MAX_LENGTH })
      .withMessage(`Organisation name must be ${ORGANISATION_NAME_MAX_LENGTH} characters or fewer`)
      .bail()
      .not()
      .matches(NUMBERS_ONLY_REGEX)
      .withMessage('Organisation name cannot contain only numbers')
      .bail()
      .unescape()
      .matches(/^[^<>|]*$/) // no '<' or '>' or '|' characters
      .withMessage('You cannot use any of the following characters < > | in the organisation name'),
  },
  website: {
    validate: body('website')
      .trim()
      .notEmpty()
      .withMessage('Enter a website address')
      .bail()
      .custom(isValidUrl)
      .withMessage('Enter a valid website address'),
  },
}

const ADYEN_ORGANISATION_DETAILS_VALIDATIONS: ValidationChain[] = [
  adyenOrganisationDetailsSchema.organisationName.validate,
  ...createAddressSchema('address', { includeCountry: true }),
  ...createPhoneNumberSchema('telephoneNumber'),
  adyenOrganisationDetailsSchema.website.validate,
  ...createEmailSchema('email', {
    errorMessages: { notEmpty: 'Enter an email address', isEmail: 'Enter a valid email address' },
  }),
]

export { adyenOrganisationDetailsSchema, ADYEN_ORGANISATION_DETAILS_VALIDATIONS }
