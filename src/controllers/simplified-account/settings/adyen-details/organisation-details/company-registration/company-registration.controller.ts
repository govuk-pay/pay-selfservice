import { response } from '@utils/response'
import formatServiceAndAccountPathsFor from '@utils/simplified-account/format/format-service-and-account-paths-for'
import paths from '@root/paths'
import type { ServiceRequest, ServiceResponse } from '@utils/types/express'
import { CompanyRegistrationBody, OrganisationDetailsSession } from '../constants'
import { submitOrganisationDetails } from './utils'
import { ADYEN_COMPANY_REGISTRATION_NUMBER_VALIDATIONS } from '@utils/simplified-account/validation/adyen/adyen-organisation-company-number.schema'
import { validationResult } from 'express-validator'
import formatValidationErrors from '@utils/simplified-account/format/format-validation-errors'

function getCredentialId(req: ServiceRequest<CompanyRegistrationBody>) {
  const { account } = req
  const isProviderSwitchEnabled = account.providerSwitchEnabled
  const credentialId = isProviderSwitchEnabled
    ? account.getSwitchingCredential().externalId
    : account.getCurrentCredential()?.externalId

  return credentialId!
}

function get(req: ServiceRequest, res: ServiceResponse) {
  const credentialId = getCredentialId(req)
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
    'simplified-account/settings/adyen-details/company-registration/company-registration-number',
    {
      companyRegistrationNumber: currentSession.companyRegistrationNumber ?? '',
      backLink: formatServiceAndAccountPathsFor(
        paths.simplifiedAccount.settings.adyenDetails.organisationDetails.hasCompanyRegistration,
        req.service.externalId,
        req.account.type,
        credentialId
      ),
    }
  )
}

async function post(req: ServiceRequest<CompanyRegistrationBody>, res: ServiceResponse) {
  const credentialId = getCredentialId(req)
  const existingSession = OrganisationDetailsSession.extract(req)

  for (const validation of ADYEN_COMPANY_REGISTRATION_NUMBER_VALIDATIONS) {
    await validation.run(req)
  }
  const errors = validationResult(req)

  if (!errors.isEmpty()) {
    const formattedErrors = formatValidationErrors(errors)

    return response(
      req,
      res,
      'simplified-account/settings/adyen-details/company-registration/company-registration-number',
      {
        errors: {
          summary: formattedErrors.errorSummary,
          formErrors: formattedErrors.formErrors,
        },
        companyRegistrationNumber: req.body.companyRegistrationNumber,
        backLink: formatServiceAndAccountPathsFor(
          paths.simplifiedAccount.settings.adyenDetails.organisationDetails.hasCompanyRegistration,
          req.service.externalId,
          req.account.type,
          credentialId
        ),
      }
    )
  }

  const completeSession = new OrganisationDetailsSession({
    ...existingSession,
    companyRegistrationNumber: req.body.companyRegistrationNumber,
  })

  OrganisationDetailsSession.set(req, completeSession)

  await submitOrganisationDetails(req.service, req.account, req.user.externalId, completeSession, credentialId)

  OrganisationDetailsSession.clear(req)

  const redirectPath = req.account.providerSwitchEnabled
    ? formatServiceAndAccountPathsFor(
        paths.simplifiedAccount.settings.switchPsp.switchToAdyen.index,
        req.service.externalId,
        req.account.type,
        credentialId
      )
    : formatServiceAndAccountPathsFor(
        paths.simplifiedAccount.settings.adyenDetails.index,
        req.service.externalId,
        req.account.type,
        credentialId
      )

  return res.redirect(redirectPath)
}

export { get, post }
