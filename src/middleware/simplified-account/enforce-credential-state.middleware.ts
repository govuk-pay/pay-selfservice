import { ServiceRequest, ServiceResponse } from '@utils/types/express'
import { NextFunction } from 'express'

import { NotFoundError } from '@root/errors'

function enforceCredentialState(allowedCredentialStates: string[]) {
  return function (req: ServiceRequest, _: ServiceResponse, next: NextFunction) {
    const credentials = req.account.gatewayAccountCredentials

    if (credentials && !credentials.some((credential) => allowedCredentialStates.includes(credential.state))) {
      return next(
        new NotFoundError(
          `Attempted to access setting with credential state(s) [${credentials.map((credential) => credential.state).join(', ')}]. ` +
            `Valid credential state(s) are [${allowedCredentialStates.join(', ')}]`
        )
      )
    }
    next()
  }
}

export = enforceCredentialState
