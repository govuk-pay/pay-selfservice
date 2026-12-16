import { createSharedSchema } from './shared/adyen-shared.schema'
import { createDateSchema } from './shared/adyen-date.schema'

const sharedSchema = createSharedSchema('responsible person')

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

const ADYEN_RESPONSIBLE_PERSON_PERSONAL_DETAILS_VALIDATIONS = [
  sharedSchema.firstName.validate,
  sharedSchema.lastName.validate,
  dateSchema.date.validate,
  dateSchema.day.validate,
  dateSchema.month.validate,
  dateSchema.year.validate,
]

export { ADYEN_RESPONSIBLE_PERSON_PERSONAL_DETAILS_VALIDATIONS }
