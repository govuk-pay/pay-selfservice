import { ServiceRequest, ServiceResponse } from '@utils/types/express'
import { response } from '@utils/response'
import { getOrganisationDetailsSummary } from '@services/adyen-details.service'
import { ServiceRequestParams } from '@utils/types/express/ServiceRequest'

interface Params extends ServiceRequestParams {
  credentialExternalId: string
}

async function get(req: ServiceRequest<never, Params>, res: ServiceResponse) {
  const credential = req.account.getCurrentCredential()
  const legalEntityId = credential?.credentials.legalEntityId
  const isProviderSwitchEnabled = req.account.providerSwitchEnabled

  if (isProviderSwitchEnabled && !legalEntityId) {
    throw new Error('Account not fully configured')
  }

  const organisationDetailsSummary = isProviderSwitchEnabled
    ? await getOrganisationDetailsSummary(legalEntityId!)
    : {}

  return response(req, res, 'simplified-account/settings/adyen-details/adyen-details', {
    organisationDetailsSummary,
    isOnboarding: !isProviderSwitchEnabled,
  })
}

export { get }
