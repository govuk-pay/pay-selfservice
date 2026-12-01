import { body, CustomValidator, Meta, ValidationChain } from 'express-validator'
import { Request } from 'express'
import { DateTime } from 'luxon'

const ANNUAL_TURNOVER_VALUES = ['500000', '10000000', '250000000', '1000000000']
const EMPLOYEE_COUNT_VALUES = ['125', '500', '5000', '20000']

interface FinanceDateBody {
  financeDay?: string
  financeMonth?: string
  financeYear?: string
}

const dateFields = (meta: Meta) => (meta.req as Request<unknown, unknown, FinanceDateBody>).body

const toDateTime = (meta: Meta) => {
  const { financeDay, financeMonth, financeYear } = dateFields(meta)
  return DateTime.fromObject({ day: Number(financeDay), month: Number(financeMonth), year: Number(financeYear) })
}

const notAllDateFieldsBlank: CustomValidator = (_value, meta) => {
  const { financeDay, financeMonth, financeYear } = dateFields(meta)
  return [financeDay, financeMonth, financeYear].some((field) => Boolean(field?.toString().trim()))
}

const isRealDate: CustomValidator = (_value, meta) => toDateTime(meta).isValid

const isNotInFuture: CustomValidator = (_value, meta) => toDateTime(meta) <= DateTime.now()

const datePart = (field: keyof FinanceDateBody, part: string) =>
  body(field).if(notAllDateFieldsBlank).trim().notEmpty().withMessage(`Date must include a ${part}`).bail()

const financeDay = {
  validate: datePart('financeDay', 'day')
    .isInt({ min: 1, max: 31 })
    .withMessage('Day must be a number between 1 and 31'),
}

const financeMonth = {
  validate: datePart('financeMonth', 'month')
    .isInt({ min: 1, max: 12 })
    .withMessage('Month must be a number between 1 and 12'),
}

const financeYear = {
  validate: datePart('financeYear', 'year')
    .matches(/^\d{4}$/)
    .withMessage('Year must include 4 numbers'),
}

const adyenFinanceOrgDetailsSchema = {
  annualTurnover: {
    validate: body('annualTurnover').isIn(ANNUAL_TURNOVER_VALUES).withMessage('Select your operating budget'),
  },
  financeDate: {
    validate: body('financeDate')
      .custom(notAllDateFieldsBlank)
      .withMessage('Enter the date these figures relate to')
      .bail()
      .if(financeDay.validate)
      .if(financeMonth.validate)
      .if(financeYear.validate)
      .custom(isRealDate)
      .withMessage('Date must be a real date')
      .bail()
      .custom(isNotInFuture)
      .withMessage('Date must be today or in the past'),
    financeDay,
    financeMonth,
    financeYear,
  },
  employeeCount: {
    validate: body('employeeCount')
      .isIn(EMPLOYEE_COUNT_VALUES)
      .withMessage('Select how many people worked for your organisation'),
  },
}

const ADYEN_FINANCE_ORG_DETAILS_VALIDATIONS: ValidationChain[] = [
  adyenFinanceOrgDetailsSchema.annualTurnover.validate,
  financeDay.validate,
  financeMonth.validate,
  financeYear.validate,
  adyenFinanceOrgDetailsSchema.financeDate.validate,
  adyenFinanceOrgDetailsSchema.employeeCount.validate,
]

export { adyenFinanceOrgDetailsSchema, ADYEN_FINANCE_ORG_DETAILS_VALIDATIONS }
