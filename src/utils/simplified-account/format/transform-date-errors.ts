import type { ErrorFormatter, ValidationError } from 'express-validator'

export const transformDateErrors =
  (path: string, pathOverride: string): ErrorFormatter<ValidationError> =>
  (error) =>
    error.type === 'field' && error.path === path ? { ...error, pathOverride } : error
