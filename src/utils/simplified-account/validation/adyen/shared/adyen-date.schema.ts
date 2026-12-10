import { body, CustomValidator, Meta } from 'express-validator'
import { DateTime } from 'luxon'

const defaultMessages = {
  allBlank: 'Enter a date',
  notReal: 'Date must be a real date',
  inFuture: 'Date must be today or in the past',
}

export interface DateFieldNames {
  day: string
  month: string
  year: string
}

export interface DateSchemaOptions {
  dateField: string
  individualDateFields: DateFieldNames
  messages?: {
    allBlank?: string
    notReal?: string
    inFuture?: string
  }
}

export const createDateSchema = ({ dateField, individualDateFields, messages = {} }: DateSchemaOptions) => {
  const { allBlank, notReal, inFuture } = { ...defaultMessages, ...messages }

  const readParts = (meta: Meta) => {
    const body = (meta.req.body ?? {}) as Record<string, string | undefined>
    return {
      day: body[individualDateFields.day],
      month: body[individualDateFields.month],
      year: body[individualDateFields.year],
    }
  }

  const toDateTime = (meta: Meta): DateTime => {
    const { day, month, year } = readParts(meta)

    return DateTime.fromObject({
      day: Number(day),
      month: Number(month),
      year: Number(year),
    })
  }

  const isDatePartsPresent: CustomValidator = (_value, meta) =>
    Object.values(readParts(meta)).some((part) => Boolean(part?.toString().trim()))

  const isRealDate: CustomValidator = (_value, meta) => toDateTime(meta).isValid

  const isDateInThePast: CustomValidator = (_value, meta) => toDateTime(meta) <= DateTime.now()

  const datePart = (name: string, label: string) =>
    body(name).if(isDatePartsPresent).trim().notEmpty().withMessage(`Date must include a ${label}`).bail()

  const dayValidation = {
    validate: datePart(individualDateFields.day, 'day')
      .isInt({ min: 1, max: 31 })
      .withMessage('Day must be a number between 1 and 31'),
  }

  const monthValidation = {
    validate: datePart(individualDateFields.month, 'month')
      .isInt({ min: 1, max: 12 })
      .withMessage('Month must be a number between 1 and 12'),
  }

  const yearValidation = {
    validate: datePart(individualDateFields.year, 'year')
      .matches(/^\d{4}$/)
      .withMessage('Year must include 4 numbers'),
  }

  const date = body(dateField)
    .custom(isDatePartsPresent)
    .withMessage(allBlank)
    .bail()
    .if(dayValidation.validate)
    .if(monthValidation.validate)
    .if(yearValidation.validate)
    .custom(isRealDate)
    .withMessage(notReal)
    .bail()
    .custom(isDateInThePast)
    .withMessage(inFuture)

  return {
    date: { validate: date },
    day: dayValidation,
    month: monthValidation,
    year: yearValidation,
    all: [dayValidation.validate, monthValidation.validate, yearValidation.validate, date],
  }
}
