import { ServiceRequest, ServiceResponse } from '@utils/types/express'
import { NextFunction } from 'express'

import { NotFoundError } from '@root/errors'

function enforceCredentialState(credentialStates: string[]) {
  return function (req: ServiceRequest, _: ServiceResponse, next: NextFunction) {
    const currentCredentialState = req.account.getCurrentCredential()?.state

    if (
      currentCredentialState &&
      !credentialStates.includes(currentCredentialState)
    ) {
      return next(new NotFoundError(`Attempted to access setting for credential in ${currentCredentialState} state`))
    }
    next()
  }
}

export = enforceCredentialState
