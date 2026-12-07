import type { ServiceRequest, ServiceResponse } from '@utils/types/express'
import { response } from '@utils/response'
import formatServiceAndAccountPathsFor from '@utils/simplified-account/format/format-service-and-account-paths-for'
import paths from '@root/paths'
import { OrganisationDetailsSession, GovernmentActivityBody, GOVERNMENT_ACTIVITY_OPTIONS } from './constants'
import { validationResult } from 'express-validator'
import { formatValidationErrors } from '@utils/simplified-account/format'
import { ADYEN_REASON_FOR_TAKING_PAYMENTS_VALIDATIONS } from '@utils/simplified-account/validation/adyen/adyen-reason-for-taking-payments.schema'

function getCredentialId(req: ServiceRequest<GovernmentActivityBody>) {
  const { account } = req
  const isProviderSwitchEnabled = account.providerSwitchEnabled
  const credentialId = isProviderSwitchEnabled
    ? account.getSwitchingCredential().externalId
    : account.getCurrentCredential()?.externalId

  return credentialId!
}

function getBackLink(req: ServiceRequest<GovernmentActivityBody>) {
  const credentialId = getCredentialId(req)

  return formatServiceAndAccountPathsFor(
    paths.simplifiedAccount.settings.adyenDetails.organisationDetails.review,
    req.service.externalId,
    req.account.type,
    credentialId
  )
}

function get(req: ServiceRequest, res: ServiceResponse) {
  const currentSession = OrganisationDetailsSession.extract(req)

  if (currentSession.isEmpty()) {
    return res.redirect(
      formatServiceAndAccountPathsFor(
        paths.simplifiedAccount.settings.switchPsp.switchToAdyen.index,
        req.service.externalId,
        req.account.type
      )
    )
  }

  return response(req, res, 'simplified-account/settings/adyen-details/reason-for-taking-payments', {
    governmentActivity: currentSession.governmentActivity ?? '',
    backLink: getBackLink(req),
    governmentActivityOptions: GOVERNMENT_ACTIVITY_OPTIONS,
  })
}

async function post(req: ServiceRequest<GovernmentActivityBody>, res: ServiceResponse) {
  const credentialId = getCredentialId(req)

  const existingSession = OrganisationDetailsSession.extract(req)

  for (const validation of ADYEN_REASON_FOR_TAKING_PAYMENTS_VALIDATIONS) {
    await validation.run(req)
  }
  const errors = validationResult(req)

  if (!errors.isEmpty()) {
    const formattedErrors = formatValidationErrors(errors)

    return response(req, res, 'simplified-account/settings/adyen-details/reason-for-taking-payments', {
      errors: {
        summary: formattedErrors.errorSummary,
        formErrors: formattedErrors.formErrors,
      },
      backLink: getBackLink(req),
      governmentActivityOptions: GOVERNMENT_ACTIVITY_OPTIONS,
    })
  }

  const updatedSession = {
    governmentActivity: req.body.governmentActivity,
  } as OrganisationDetailsSession

  OrganisationDetailsSession.set(req, existingSession, updatedSession)

  return res.redirect(
    formatServiceAndAccountPathsFor(
      paths.simplifiedAccount.settings.adyenDetails.organisationDetails.registeredForVat,
      req.service.externalId,
      req.account.type,
      credentialId
    )
  )
}

export { get, post }
