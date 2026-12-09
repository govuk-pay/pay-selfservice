// validators/dateSchema.ts
import { body, CustomValidator, Meta } from 'express-validator'
import { DateTime } from 'luxon'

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

export const createDateSchema = ({
  dateField,
  individualDateFields,
  messages = {},
}: DateSchemaOptions) => {
  const {
    allBlank = 'Enter a date',
    notReal = 'Date must be a real date',
    inFuture = 'Date must be today or in the past',
  } = messages

  const readParts = (meta: Meta) => {
    const body = (meta.req.body ?? {}) as Record<string, unknown>
    return {
      day: body[individualDateFields.day],
      month: body[individualDateFields.month],
      year: body[individualDateFields.year],
    }
  }

  const toDateTime = (meta: Meta): DateTime => {
    const { day, month, year } = readParts(meta)
    const [d, m, y] = [day, month, year].map(Number)
    return DateTime.fromObject({ day: d, month: m, year: y })
  }

  const notAllBlank: CustomValidator = (_value, meta) =>
    Object.values(readParts(meta)).some((part) => Boolean(part?.toString().trim()))

  const isRealDate: CustomValidator = (_value, meta) => toDateTime(meta).isValid

  const isNotInFuture: CustomValidator = (_value, meta) => toDateTime(meta) <= DateTime.now()

  const datePart = (name: string, label: string) =>
    body(name).if(notAllBlank).trim().notEmpty().withMessage(`Date must include a ${label}`).bail()

  const day = {
    validate: datePart(individualDateFields.day, 'day')
      .isInt({ min: 1, max: 31 })
      .withMessage('Day must be a number between 1 and 31'),
  }

  const month = {
    validate: datePart(individualDateFields.month, 'month')
      .isInt({ min: 1, max: 12 })
      .withMessage('Month must be a number between 1 and 12'),
  }

  const year = {
    validate: datePart(individualDateFields.year, 'year')
      .matches(/^\d{4}$/)
      .withMessage('Year must include 4 numbers'),
  }

  const date = body(dateField)
    .custom(notAllBlank)
    .withMessage(allBlank)
    .bail()
    .if(day.validate)
    .if(month.validate)
    .if(year.validate)
    .custom(isRealDate)
    .withMessage(notReal)
    .bail()
    .custom(isNotInFuture)
    .withMessage(inFuture)

  return {
    date: { validate: date },
    day,
    month,
    year,
    all: [day.validate, month.validate, year.validate, date],
  }
}
