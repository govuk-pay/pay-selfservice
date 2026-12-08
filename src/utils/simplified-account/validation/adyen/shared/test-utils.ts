
import { validationResult, ValidationChain } from 'express-validator'

export const runValidation = async (chains: ValidationChain | ValidationChain[], body: Record<string, unknown>) => {
  const req = { body }
  for (const chain of [chains].flat()) {
    await chain.run(req)
  }
  return validationResult(req)
}

export const fieldError = (path: string, msg: string, value: unknown) => ({
  type: 'field',
  location: 'body',
  path,
  msg,
  value,
})
