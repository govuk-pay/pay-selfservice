import type { ServiceRequest, ServiceResponse } from '@utils/types/express'
import { response } from '@utils/response'
import formatServiceAndAccountPathsFor from '@utils/simplified-account/format/format-service-and-account-paths-for'
import paths from '@root/paths'
import { FROM_REVIEW_QUERY_PARAM, ServiceDirectorSession } from './constants'
import { markTaskAsComplete } from '@services/adyen-setup.service'
import { createServiceDirector } from '@services/adyen-details.service'

function getCredentialId(req: ServiceRequest<unknown>) {
  const { account } = req
  const isProviderSwitchEnabled = account.providerSwitchEnabled
  const credentialId = isProviderSwitchEnabled
    ? account.getSwitchingCredential().externalId
    : account.getCurrentCredential()?.externalId

  return credentialId!
}

function getAdyenIndexLink(req: ServiceRequest<unknown>) {
  return req.account.providerSwitchEnabled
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
}

function get(req: ServiceRequest, res: ServiceResponse) {
  const credentialId = getCredentialId(req)
  const currentSession = ServiceDirectorSession.extract(req)

  if (currentSession.isEmpty()) {
    return res.redirect(getAdyenIndexLink(req))
  }

  const fromReviewQueryString = FROM_REVIEW_QUERY_PARAM + '=true'

  const detailsLink = formatServiceAndAccountPathsFor(
    paths.simplifiedAccount.settings.adyenDetails.serviceDirector.details + '?' + fromReviewQueryString,
    req.service.externalId,
    req.account.type,
    credentialId
  )

  const addressLink = formatServiceAndAccountPathsFor(
    paths.simplifiedAccount.settings.adyenDetails.serviceDirector.address + '?' + fromReviewQueryString,
    req.service.externalId,
    req.account.type,
    credentialId
  )

  const dateOfBirth = `${currentSession.dobYear}-${currentSession.dobMonth}-${currentSession.dobDay}`

  return response(req, res, 'simplified-account/settings/adyen-details/service-director/check-your-answers', {
    hasAddressLine2: currentSession.addressLine2?.length,
    detailsLink,
    addressLink,
    backLink: addressLink,
    currentSession,
    dateOfBirth,
  })
}

async function post(req: ServiceRequest, res: ServiceResponse) {
  const { account } = req
  const credentialId = getCredentialId(req)

  const currentSession = ServiceDirectorSession.extract(req)

  const credentials = account.providerSwitchEnabled
    ? account.getSwitchingCredential().credentials
    : account.getCurrentCredential()?.credentials

  const organisationLegalEntityId = credentials!.legalEntityId
  if (!organisationLegalEntityId) {
    throw new Error('Cannot create service director: no Adyen legal entity ID on the switching credential')
  }

  await createServiceDirector(currentSession, organisationLegalEntityId)
  await markTaskAsComplete(req.service.externalId, req.account.type, credentialId, 'director')
  ServiceDirectorSession.clear(req)

  return res.redirect(getAdyenIndexLink(req))
}

export { get, post }
