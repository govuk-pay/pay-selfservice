import { createAddressSchema } from './shared/adyen-address.schema'

const ADYEN_RESPONSIBLE_PERSON_ADDRESS_VALIDATIONS = [...createAddressSchema('address')]

export { ADYEN_RESPONSIBLE_PERSON_ADDRESS_VALIDATIONS }
