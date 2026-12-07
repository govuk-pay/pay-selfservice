import { response } from '@utils/response'
import formatServiceAndAccountPathsFor from '@utils/simplified-account/format/format-service-and-account-paths-for'
import paths from '@root/paths'
import type { ServiceRequest, ServiceResponse } from '@utils/types/express'
import { OrganisationDetailsSession, VatRegistrationBody } from '../constants'
import { ADYEN_VAT_REGISTRATION_NUMBER_VALIDATIONS } from '@utils/simplified-account/validation/adyen/adyen-vat-registration-number.schema'
import { validationResult } from 'express-validator'
import { formatValidationErrors } from '@utils/simplified-account/format'

function getCredentialId(req: ServiceRequest<VatRegistrationBody>) {
  const { account } = req
  const isProviderSwitchEnabled = account.providerSwitchEnabled
  const credentialId = isProviderSwitchEnabled
    ? account.getSwitchingCredential().externalId
    : account.getCurrentCredential()?.externalId

  return credentialId!
}

function get(req: ServiceRequest, res: ServiceResponse) {
  const currentSession = OrganisationDetailsSession.extract(req)
  const credentialId = getCredentialId(req)

  if (currentSession.isEmpty()) {
    return res.redirect(
      formatServiceAndAccountPathsFor(
        paths.simplifiedAccount.settings.switchPsp.switchToAdyen.index,
        req.service.externalId,
        req.account.type
      )
    )
  }

  return response(req, res, 'simplified-account/settings/adyen-details/vat-registration-number', {
    vatRegistrationNumber: currentSession.vatRegistrationNumber ?? '',

    backLink: formatServiceAndAccountPathsFor(
      paths.simplifiedAccount.settings.adyenDetails.organisationDetails.registeredForVat,
      req.service.externalId,
      req.account.type,
      credentialId
    ),
  })
}

async function post(req: ServiceRequest<VatRegistrationBody>, res: ServiceResponse) {
  const credentialId = getCredentialId(req)
  const currentSession = OrganisationDetailsSession.extract(req)

  for (const validation of ADYEN_VAT_REGISTRATION_NUMBER_VALIDATIONS) {
    await validation.run(req)
  }
  const errors = validationResult(req)

  if (!errors.isEmpty()) {
    const formattedErrors = formatValidationErrors(errors)

    return response(req, res, 'simplified-account/settings/adyen-details/vat-registration-number', {
      errors: {
        summary: formattedErrors.errorSummary,
        formErrors: formattedErrors.formErrors,
      },
      vatRegistrationNumber: req.body.vatRegistrationNumber,
      backLink: formatServiceAndAccountPathsFor(
        paths.simplifiedAccount.settings.adyenDetails.organisationDetails.registeredForVat,
        req.service.externalId,
        req.account.type,
        credentialId
      ),
    })
  }

  OrganisationDetailsSession.set(req, currentSession, {
    vatRegistrationNumber: req.body.vatRegistrationNumber,
  } as OrganisationDetailsSession)

  const nextPagePath = formatServiceAndAccountPathsFor(
    paths.simplifiedAccount.settings.adyenDetails.organisationDetails.hasCompanyRegistration,
    req.service.externalId,
    req.account.type,
    credentialId
  )

  return res.redirect(`${nextPagePath}?from=vat-number`)
}

export { get, post }
