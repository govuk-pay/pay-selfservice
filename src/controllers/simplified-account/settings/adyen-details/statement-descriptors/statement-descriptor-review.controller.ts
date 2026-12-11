import type { ServiceRequest, ServiceResponse } from '@utils/types/express'
import { response } from '@utils/response'
import formatServiceAndAccountPathsFor from '@utils/simplified-account/format/format-service-and-account-paths-for'
import paths from '@root/paths'
import { FROM_REVIEW_QUERY_PARAM, AdyenStatementDescriptorsSession } from './constants'
import { createStore } from '@services/adyen-details.service'

function get(req: ServiceRequest, res: ServiceResponse) {
  const credentialId = req.account.getCurrentCredential()!.externalId
  const currentSession = AdyenStatementDescriptorsSession.extract(req)

  if (currentSession.userDescriptor === undefined || currentSession.payoutDescriptor === undefined) {
    return res.redirect(
      formatServiceAndAccountPathsFor(
        paths.simplifiedAccount.settings.adyenDetails.index,
        req.service.externalId,
        req.account.type
      )
    )
  }

  const fromReviewQueryString = FROM_REVIEW_QUERY_PARAM + '=true'

  const userDescriptorLink = formatServiceAndAccountPathsFor(
    paths.simplifiedAccount.settings.adyenDetails.statementDescriptors.user + '?' + fromReviewQueryString,
    req.service.externalId,
    req.account.type,
    credentialId
  )

  const payoutDescriptorLink = formatServiceAndAccountPathsFor(
    paths.simplifiedAccount.settings.adyenDetails.statementDescriptors.payout + '?' + fromReviewQueryString,
    req.service.externalId,
    req.account.type,
    credentialId
  )

  const backLink = formatServiceAndAccountPathsFor(
    paths.simplifiedAccount.settings.adyenDetails.statementDescriptors.payout,
    req.service.externalId,
    req.account.type,
    credentialId
  )

  const formActionPath = formatServiceAndAccountPathsFor(
    paths.simplifiedAccount.settings.adyenDetails.statementDescriptors.checkYourAnswers,
    req.service.externalId,
    req.account.type,
    credentialId
  )

  return response(req, res, 'simplified-account/settings/adyen-details/statement-descriptors/check-your-answers', {
    backLink,
    formActionPath,
    userDescriptorLink,
    payoutDescriptorLink,
    currentSession,
  })
}

async function post(req: ServiceRequest, res: ServiceResponse) {


  await createStore(
    ...storeDetails,
    businessLineId: businessLine.id,
    balanceAccountId: balanceAccount.id,
    serviceName: service.name,
    organisationDetails: session,)

  AdyenStatementDescriptorsSession.clear(req)

  return res.redirect(
    formatServiceAndAccountPathsFor(
      paths.simplifiedAccount.settings.adyenDetails.confirmation,
      req.service.externalId,
      req.account.type
    )
  )
}

export { get, post }
