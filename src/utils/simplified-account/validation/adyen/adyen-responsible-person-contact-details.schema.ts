import { ValidationChain } from 'express-validator'
import { createEmailSchema } from './shared/adyen-email.schema'
import { createPhoneNumberSchema } from '@utils/simplified-account/validation/adyen/shared/adyen-telephone-number.schema'

const ADYEN_RESPONSIBLE_PERSON_CONTACT_DETAILS_VALIDATIONS: ValidationChain[] = [
  ...createPhoneNumberSchema('telephoneNumber'),
  ...createEmailSchema('email', {
    errorMessages: { notEmpty: 'Enter a work email address', isEmail: 'Enter a valid work email address' },
  }),
]

export { ADYEN_RESPONSIBLE_PERSON_CONTACT_DETAILS_VALIDATIONS }
export class adyenResponsiblePersonContactDetailsSchema {}
