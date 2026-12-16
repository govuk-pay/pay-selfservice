import type { ServiceRequest, ServiceResponse } from '@utils/types/express'
import { response } from '@utils/response'
import formatServiceAndAccountPathsFor from '@utils/simplified-account/format/format-service-and-account-paths-for'
import paths from '@root/paths'
import { markTaskAsComplete } from '@services/adyen-setup.service'
import { createBankDetails } from '@services/adyen-details.service'
import { validationResult } from 'express-validator'
import { formatValidationErrors } from '@utils/simplified-account/format'
import { ADYEN_BANK_DETAILS_VALIDATIONS } from '@utils/simplified-account/validation/adyen/adyen-bank-details.schema'

const switchToAdyenPath = (req: ServiceRequest<unknown>) =>
  formatServiceAndAccountPathsFor(
    paths.simplifiedAccount.settings.switchPsp.switchToAdyen.index,
    req.service.externalId,
    req.account.type
  )

const adyenDetailsPath = (req: ServiceRequest<unknown>) =>
  formatServiceAndAccountPathsFor(
    paths.simplifiedAccount.settings.adyenDetails.index,
    req.service.externalId,
    req.account.type
  )

const getIndexPath = (req: ServiceRequest<unknown>) => {
  return req.account.providerSwitchEnabled ? switchToAdyenPath(req) : adyenDetailsPath(req)
}

function get(req: ServiceRequest, res: ServiceResponse) {
  return response(req, res, 'simplified-account/settings/adyen-details/bank-details', {
    backLink: getIndexPath(req),
  })
}

export interface CreateBankDetailsBody {
  sortCode: string
  accountNumber: string
}

async function post(req: ServiceRequest<CreateBankDetailsBody>, res: ServiceResponse) {
  const { account } = req
  const isProviderSwitchEnabled = account.providerSwitchEnabled
  const credentialId = isProviderSwitchEnabled
    ? account.getSwitchingCredential().externalId
    : account.getCurrentCredential()?.externalId

  for (const validation of ADYEN_BANK_DETAILS_VALIDATIONS) {
    await validation.run(req)
  }
  const errors = validationResult(req)

  if (!errors.isEmpty()) {
    const formattedErrors = formatValidationErrors(errors)

    return response(req, res, 'simplified-account/settings/adyen-details/bank-details', {
      errors: {
        summary: formattedErrors.errorSummary,
        formErrors: formattedErrors.formErrors,
      },
      sortCode: req.body.sortCode,
      accountNumber: req.body.accountNumber,
      backLink: getIndexPath(req),
    })
  }

  await createBankDetails(req.body, req.service.externalId, req.account.type, credentialId!)
  await markTaskAsComplete(req.service.externalId, req.account.type, credentialId!, 'bankDetails')

  return res.redirect(getIndexPath(req))
}

export { get, post }
