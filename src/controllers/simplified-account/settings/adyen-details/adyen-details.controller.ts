import { ServiceRequest, ServiceResponse } from '@utils/types/express'
import { response } from '@utils/response'
import { getOrganisationDetailsSummary } from '@services/adyen-details.service'
import { ServiceRequestParams } from '@utils/types/express/ServiceRequest'
import { AdyenTasks } from '@models/task-workflows/AdyenTasks.class'
import { getConnectorAdyenAccountSetup } from '@services/adyen-setup.service'

interface Params extends ServiceRequestParams {
  credentialExternalId: string
}

async function get(req: ServiceRequest<never, Params>, res: ServiceResponse) {
  const credential = req.account.getCurrentCredential()
  const legalEntityId = credential?.credentials.legalEntityId
  const isProviderSwitchEnabled = req.account.providerSwitchEnabled

  const accountSetup = await getConnectorAdyenAccountSetup(
    req.service.externalId,
    req.account.type,
    credential!.externalId
  )

  const adyenTasks = AdyenTasks.forOnboarding(req.service, req.account, accountSetup)

  if (isProviderSwitchEnabled && !legalEntityId) {
    throw new Error('Account not fully configured')
  }

  const organisationDetailsSummary = isProviderSwitchEnabled ? await getOrganisationDetailsSummary(legalEntityId!) : {}

  return response(req, res, 'simplified-account/settings/adyen-details/adyen-details', {
    organisationDetailsSummary,
    isOnboarding: !isProviderSwitchEnabled,
    adyenTasks,
  })
}

export { get }
