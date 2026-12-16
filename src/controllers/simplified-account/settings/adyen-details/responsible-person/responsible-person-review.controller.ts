import type { ServiceRequest, ServiceResponse } from '@utils/types/express'
import { response } from '@utils/response'
import formatServiceAndAccountPathsFor from '@utils/simplified-account/format/format-service-and-account-paths-for'
import paths from '@root/paths'
import { FROM_REVIEW_QUERY_PARAM, ResponsiblePersonSession } from './constants'
import { markTaskAsComplete } from '@services/adyen-setup.service'
import { createResponsiblePerson } from '@services/adyen-details.service'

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
  const currentSession = ResponsiblePersonSession.extract(req)

  if (currentSession.isEmpty()) {
    return res.redirect(getAdyenIndexLink(req))
  }

  const fromReviewQueryString = FROM_REVIEW_QUERY_PARAM + '=true'

  const detailsLink = formatServiceAndAccountPathsFor(
    paths.simplifiedAccount.settings.adyenDetails.responsiblePerson.index + '?' + fromReviewQueryString,
    req.service.externalId,
    req.account.type,
    credentialId
  )

  const addressLink = formatServiceAndAccountPathsFor(
    paths.simplifiedAccount.settings.adyenDetails.responsiblePerson.address + '?' + fromReviewQueryString,
    req.service.externalId,
    req.account.type,
    credentialId
  )

  const contactDetailsLink = formatServiceAndAccountPathsFor(
    paths.simplifiedAccount.settings.adyenDetails.responsiblePerson.contactDetails + '?' + fromReviewQueryString,
    req.service.externalId,
    req.account.type,
    credentialId
  )

  const dateOfBirth = `${currentSession.dobYear}-${currentSession.dobMonth}-${currentSession.dobDay}`

  return response(req, res, 'simplified-account/settings/adyen-details/responsible-person/check-your-answers', {
    hasAddressLine2: currentSession.addressLine2?.length,
    detailsLink,
    contactDetailsLink,
    addressLink,
    backLink: contactDetailsLink,
    currentSession,
    dateOfBirth,
  })
}

async function post(req: ServiceRequest, res: ServiceResponse) {
  const { account } = req
  const credentialId = getCredentialId(req)
  const currentSession = ResponsiblePersonSession.extract(req)

  const completeSession = new ResponsiblePersonSession({
    ...currentSession,
  } as ResponsiblePersonSession)

  const credentials = account.providerSwitchEnabled
    ? account.getSwitchingCredential().credentials
    : account.getCurrentCredential()?.credentials

  const organisationLegalEntityId = credentials!.legalEntityId
  if (!organisationLegalEntityId) {
    throw new Error('Cannot create responsible person: no Adyen legal entity ID on the switching credential')
  }

  await createResponsiblePerson(completeSession, organisationLegalEntityId)

  // call connector to mark the task as complete
  await markTaskAsComplete(req.service.externalId, req.account.type, credentialId, 'responsiblePerson')

  return res.redirect(getAdyenIndexLink(req))
}

export { get, post }
