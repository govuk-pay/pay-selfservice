import { body, ValidationChain } from 'express-validator'
import { createSharedSchema } from './shared/adyen-shared.schema'
import { createDateSchema } from './shared/adyen-date.schema'
import { createEmailSchema } from './shared/adyen-email.schema'

const sharedSchema = createSharedSchema('service director')

const dateSchema = createDateSchema({
  dateField: 'dob',
  individualDateFields: {
    day: 'dobDay',
    month: 'dobMonth',
    year: 'dobYear'
  },
  messages: {
    allBlank: 'Enter a date of birth',
    notReal: 'Date of birth must be a real date',
    inFuture: 'Date of birth must be in the past',
  }
})

const adyenServiceDirectorDetailsSchema = {
  email: {
    validate: body('email')
      .trim()
      .notEmpty()
      .withMessage('Enter a work email address')
      .bail()
      .isEmail()
      .withMessage('Enter a valid email address'),
  },
}

const ADYEN_SERVICE_DIRECTOR_DETAILS_VALIDATIONS: ValidationChain[] = [
  sharedSchema.firstName.validate,
  sharedSchema.lastName.validate,
  dateSchema.day.validate,
  dateSchema.month.validate,
  dateSchema.year.validate,
  dateSchema.date.validate,
  ...createEmailSchema('email', {
    errorMessages: { notEmpty: 'Enter a work email address', isEmail: 'Enter a valid work email address' },
  }),
]

export { adyenServiceDirectorDetailsSchema, ADYEN_SERVICE_DIRECTOR_DETAILS_VALIDATIONS }
