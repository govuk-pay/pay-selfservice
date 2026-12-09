import { PaymentProvider } from '@models/constants/payment-provider'
import {
  createOrganisation,
  createStore,
  setAdyenStoreId,
  uploadRegistrationDocument,
} from '@services/adyen-details.service'
import { OrganisationDetailsSession } from '../constants'
import { markTaskAsComplete } from '@services/adyen-setup.service'
import Service from '@models/service/Service.class'
import GatewayAccount from '@models/gateway-account/GatewayAccount.class'
import { getStripeStatementDescriptor } from '@services/stripe-details.service'

export const submitOrganisationDetails = async (
  service: Service,
  account: GatewayAccount,
  userExternalId: string,
  session: OrganisationDetailsSession,
  credentialId: string,
  encodedDocument?: string
) => {
  const { businessLine, balanceAccount, legalEntity } = await createOrganisation(
    session,
    service,
    account.type,
    credentialId,
    userExternalId
  )

  if (account.providerSwitchEnabled) {
    const storeDetails =
      account.paymentProvider === PaymentProvider.STRIPE
        ? {
            statementDescriptor: await getStripeStatementDescriptor(account),
          }
        : undefined

    if (!storeDetails) {
      throw new Error(`Merchant details not returned from Stripe for [service_external_id: ${service.externalId}]`)
    }

    if (typeof encodedDocument !== 'undefined') {
      await uploadRegistrationDocument(legalEntity.id, service.name, encodedDocument)
    }

    const store = await createStore({
      ...storeDetails,
      businessLineId: businessLine.id,
      balanceAccountId: balanceAccount.id,
      serviceName: service.name,
      organisationDetails: session,
    })

    await setAdyenStoreId(service.externalId, account.type, credentialId, userExternalId, store.id!)
  }
  await markTaskAsComplete(service.externalId, account.type, credentialId, 'organisationDetails')
}
