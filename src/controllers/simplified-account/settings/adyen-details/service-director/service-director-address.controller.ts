import type { ServiceRequest, ServiceResponse } from '@utils/types/express'
import { response } from '@utils/response'
import formatServiceAndAccountPathsFor from '@utils/simplified-account/format/format-service-and-account-paths-for'
import paths from '@root/paths'
import { FROM_REVIEW_QUERY_PARAM, ServiceDirectorSession } from './constants'
import { validationResult } from 'express-validator'
import { formatValidationErrors } from '@utils/simplified-account/format'
import { ADYEN_SERVICE_DIRECTOR_ADDRESS_VALIDATIONS } from '@utils/simplified-account/validation/adyen/adyen-service-director-address.schema'

function getBackLink(req: ServiceRequest<unknown>) {
  const credentialId = getCredentialId(req)
  const backPath =
    req.query[FROM_REVIEW_QUERY_PARAM] === 'true'
      ? paths.simplifiedAccount.settings.adyenDetails.serviceDirector.checkYourAnswers
      : paths.simplifiedAccount.settings.adyenDetails.serviceDirector.details

  return formatServiceAndAccountPathsFor(backPath, req.service.externalId, req.account.type, credentialId)
}

function getCredentialId(req: ServiceRequest<unknown>) {
  const { account } = req
  const isProviderSwitchEnabled = account.providerSwitchEnabled
  const credentialId = isProviderSwitchEnabled
    ? account.getSwitchingCredential().externalId
    : account.getCurrentCredential()?.externalId

  return credentialId!
}

function get(req: ServiceRequest, res: ServiceResponse) {
  const currentSession = ServiceDirectorSession.extract(req)

  const adyenIndexLink = req.account.providerSwitchEnabled
    ? formatServiceAndAccountPathsFor(
        paths.simplifiedAccount.settings.switchPsp.switchToAdyen.index,
        req.service.externalId,
        req.account.type
      )
    : formatServiceAndAccountPathsFor(
        paths.simplifiedAccount.settings.adyenDetails.index,
        req.service.externalId,
        req.account.type
      )

  if (currentSession.isEmpty()) {
    return res.redirect(adyenIndexLink)
  }

  const address = {
    addressLine1: currentSession.addressLine1 ?? '',
    addressLine2: currentSession.addressLine2 ?? '',
    addressCity: currentSession.addressCity ?? '',
    addressPostcode: currentSession.addressPostcode ?? '',
  }

  return response(req, res, 'simplified-account/settings/adyen-details/service-director/address', {
    backLink: getBackLink(req),
    address,
  })
}

interface ServiceDirectorAddressBody {
  addressLine1: string
  addressLine2: string
  addressCity: string
  addressPostcode: string
}

async function post(req: ServiceRequest<ServiceDirectorAddressBody>, res: ServiceResponse) {
  const credentialId = getCredentialId(req)
  const currentSession = ServiceDirectorSession.extract(req)

  for (const validation of ADYEN_SERVICE_DIRECTOR_ADDRESS_VALIDATIONS) {
    await validation.run(req)
  }
  const errors = validationResult(req)

  if (!errors.isEmpty()) {
    const formattedErrors = formatValidationErrors(errors)

    return response(req, res, 'simplified-account/settings/adyen-details/service-director/address', {
      errors: {
        summary: formattedErrors.errorSummary,
        formErrors: formattedErrors.formErrors,
      },
      address: {
        addressLine1: req.body.addressLine1,
        addressLine2: req.body.addressLine2,
        addressCity: req.body.addressCity,
        addressPostcode: req.body.addressPostcode,
      },
      backLink: getBackLink(req),
    })
  }

  ServiceDirectorSession.set(req, currentSession, {
    addressLine1: req.body.addressLine1,
    addressLine2: req.body.addressLine2,
    addressCity: req.body.addressCity,
    addressPostcode: req.body.addressPostcode,
  } as ServiceDirectorSession)

  return res.redirect(
    formatServiceAndAccountPathsFor(
      paths.simplifiedAccount.settings.adyenDetails.serviceDirector.checkYourAnswers,
      req.service.externalId,
      req.account.type,
      credentialId
    )
  )
}

export { get, post }
