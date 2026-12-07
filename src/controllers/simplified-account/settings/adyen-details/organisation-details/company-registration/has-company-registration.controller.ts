import { response } from '@utils/response'
import formatServiceAndAccountPathsFor from '@utils/simplified-account/format/format-service-and-account-paths-for'
import paths from '@root/paths'
import type { ServiceRequest, ServiceResponse } from '@utils/types/express'
import { HasCompanyRegistrationBody, OrganisationDetailsSession } from '../constants'
import { adyenDetailsSchema } from '@utils/simplified-account/validation/adyen-details.schema'
import { validationResult } from 'express-validator/lib/validation-result'
import formatValidationErrors from '@utils/simplified-account/format/format-validation-errors'

function getCredentialId(req: ServiceRequest<HasCompanyRegistrationBody>) {
  const { account } = req
  const isProviderSwitchEnabled = account.providerSwitchEnabled
  const credentialId = isProviderSwitchEnabled
    ? account.getSwitchingCredential().externalId
    : account.getCurrentCredential()?.externalId

  return credentialId
}

function getBackLink(req: ServiceRequest<HasCompanyRegistrationBody>) {
  const NOT_REGISTERED_PATH = paths.simplifiedAccount.settings.adyenDetails.organisationDetails.notRegisteredForVat
  const VAT_NUMBER_PATH = paths.simplifiedAccount.settings.adyenDetails.organisationDetails.vatRegistrationNumber

  const backLinkPath = req.query.from === 'not-registered' ? NOT_REGISTERED_PATH : VAT_NUMBER_PATH
  const credentialId = getCredentialId(req)

  return formatServiceAndAccountPathsFor(
    backLinkPath,
    req.service.externalId,
    req.account.type,
    credentialId!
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

  return response(
    req,
    res,
    'simplified-account/settings/adyen-details/company-registration/has-company-registration-number',
    {
      hasCompanyRegistrationNumber: currentSession.hasCompanyRegistrationNumber ?? '',
      backLink: getBackLink(req),
    }
  )
}

async function post(req: ServiceRequest<HasCompanyRegistrationBody>, res: ServiceResponse) {
  const credentialId = getCredentialId(req)
  const existingSession = OrganisationDetailsSession.extract(req)

  const validations = [adyenDetailsSchema.hasCompanyRegistrationNumber.validate]

  await Promise.all(validations.map((validation) => validation.run(req)))
  const errors = validationResult(req)

  if (!errors.isEmpty()) {
    const formattedErrors = formatValidationErrors(errors)

    return response(
      req,
      res,
      'simplified-account/settings/adyen-details/company-registration/has-company-registration-number',
      {
        errors: {
          summary: formattedErrors.errorSummary,
          formErrors: formattedErrors.formErrors,
        },
        backLink: getBackLink(req),
      }
    )
  }

  const updatedSession = {
    hasCompanyRegistrationNumber: req.body.hasCompanyRegistrationNumber,
  } as OrganisationDetailsSession

  OrganisationDetailsSession.set(req, existingSession, updatedSession)

  const hasCompanyRegistrationNumber = req.body.hasCompanyRegistrationNumber === 'true'

  const redirectPath = hasCompanyRegistrationNumber
    ? formatServiceAndAccountPathsFor(
      paths.simplifiedAccount.settings.adyenDetails.organisationDetails.companyRegistration,
      req.service.externalId,
      req.account.type,
      credentialId!
    )
    : formatServiceAndAccountPathsFor(
      paths.simplifiedAccount.settings.adyenDetails.organisationDetails.organisationRegistrationUpload,
      req.service.externalId,
      req.account.type,
      credentialId!
    )

  return res.redirect(redirectPath)
}

export { get, post }
