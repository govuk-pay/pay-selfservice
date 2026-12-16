import { body, ValidationChain } from 'express-validator'
import { createDateSchema } from './shared/adyen-date.schema'

const ANNUAL_TURNOVER_VALUES = ['500000', '10000000', '250000000', '1000000000']
const EMPLOYEE_COUNT_VALUES = ['125', '500', '5000', '20000']

const dateSchema = createDateSchema({
  dateField: 'financeDate',
  individualDateFields: {
    day: 'financeDay',
    month: 'financeMonth',
    year: 'financeYear'
  },
  messages: {
    allBlank: 'Enter the date these figures relate to'
  }
})

const adyenFinanceOrgDetailsSchema = {
  annualTurnover: {
    validate: body('annualTurnover').isIn(ANNUAL_TURNOVER_VALUES).withMessage('Select your operating budget'),
  },
  employeeCount: {
    validate: body('employeeCount')
      .isIn(EMPLOYEE_COUNT_VALUES)
      .withMessage('Select how many people worked for your organisation'),
  },
}



const ADYEN_FINANCE_ORG_DETAILS_VALIDATIONS: ValidationChain[] = [
  adyenFinanceOrgDetailsSchema.annualTurnover.validate,
  dateSchema.day.validate,
  dateSchema.month.validate,
  dateSchema.year.validate,
  dateSchema.date.validate,
  adyenFinanceOrgDetailsSchema.employeeCount.validate,
]

export { adyenFinanceOrgDetailsSchema, ADYEN_FINANCE_ORG_DETAILS_VALIDATIONS }
