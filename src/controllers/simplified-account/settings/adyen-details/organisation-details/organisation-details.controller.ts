import { response } from '@utils/response'
import type { ServiceRequest, ServiceResponse } from '@utils/types/express'
import formatServiceAndAccountPathsFor from '@utils/simplified-account/format/format-service-and-account-paths-for'
import paths from '@root/paths'
import { utils } from '@govuk-pay/pay-js-commons'
import { validationResult } from 'express-validator'
import { formatValidationErrors } from '@utils/simplified-account/format'
import { ADYEN_ORGANISATION_DETAILS_VALIDATIONS } from '@utils/simplified-account/validation/adyen/adyen-organisation-details.schema'
import { OrganisationDetailsBody, OrganisationDetailsSession } from './constants'

export function get(req: ServiceRequest, res: ServiceResponse) {
  const currentSession = OrganisationDetailsSession.extract(req)
  const isProviderSwitchEnabled = req.account.providerSwitchEnabled
  const backLink = isProviderSwitchEnabled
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

  const organisationDetails = {
    organisationName: currentSession.organisationName ?? '',
    addressLine1: currentSession.addressLine1 ?? '',
    addressLine2: currentSession.addressLine2 ?? '',
    addressCity: currentSession.addressCity ?? '',
    addressPostcode: currentSession.addressPostcode ?? '',
    addressCountry: currentSession.addressCountry ?? 'GB',
    telephoneNumber: currentSession.telephoneNumber,
    website: currentSession.website,
    email: currentSession.email,
  }

  return response(req, res, 'simplified-account/settings/adyen-details/organisation-details', {
    organisationDetails,
    hasCompanyRegistrationNumber: currentSession.hasCompanyRegistrationNumber ?? '',
    countries: utils.countries.govukFrontendFormatted(organisationDetails.addressCountry),
    backLink,
  })
}

export async function post(req: ServiceRequest<OrganisationDetailsBody>, res: ServiceResponse) {
  const { account } = req
  const isProviderSwitchEnabled = req.account.providerSwitchEnabled
  const credentialId = isProviderSwitchEnabled
    ? account.getSwitchingCredential().externalId
    : account.getCurrentCredential()?.externalId

  const backLink = isProviderSwitchEnabled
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

  const existingSession = OrganisationDetailsSession.extract(req)

  // run sequentially so the error summary matches the order of fields on the page
  for (const validation of ADYEN_ORGANISATION_DETAILS_VALIDATIONS) {
    await validation.run(req)
  }
  const errors = validationResult(req)

  if (!errors.isEmpty()) {
    const formattedErrors = formatValidationErrors(errors)

    return response(req, res, 'simplified-account/settings/adyen-details/organisation-details', {
      errors: {
        summary: formattedErrors.errorSummary,
        formErrors: formattedErrors.formErrors,
      },
      organisationDetails: {
        organisationName: req.body.organisationName,
        addressLine1: req.body.addressLine1,
        addressLine2: req.body.addressLine2,
        addressCity: req.body.addressCity,
        addressPostcode: req.body.addressPostcode,
        addressCountry: req.body.addressCountry,
        telephoneNumber: req.body.telephoneNumber,
        website: req.body.website,
        email: req.body.email,
      },
      hasCompanyRegistrationNumber: req.body.hasCompanyRegistrationNumber ?? '',
      countries: utils.countries.govukFrontendFormatted(req.body.addressCountry),
      backLink,
    })
  }

  const updatedSession = {
    organisationName: req.body.organisationName,
    addressLine1: req.body.addressLine1,
    addressLine2: req.body.addressLine2,
    addressCity: req.body.addressCity,
    addressPostcode: req.body.addressPostcode,
    addressCountry: req.body.addressCountry,
    telephoneNumber: req.body.telephoneNumber,
    website: req.body.website,
    email: req.body.email,
  } as OrganisationDetailsSession

  OrganisationDetailsSession.set(req, existingSession, updatedSession)

  return res.redirect(
    formatServiceAndAccountPathsFor(
      paths.simplifiedAccount.settings.adyenDetails.organisationDetails.review,
      req.service.externalId,
      req.account.type,
      credentialId!
    )
  )
}
