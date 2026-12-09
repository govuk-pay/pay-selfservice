import type { ServiceRequest, ServiceResponse } from '@utils/types/express'
import { response } from '@utils/response'
import formatServiceAndAccountPathsFor from '@utils/simplified-account/format/format-service-and-account-paths-for'
import { markTaskAsComplete } from '@services/adyen-setup.service'
import paths from '@root/paths'
import { updateFinanceOrgDetails } from '@services/adyen-details.service'
import { validationResult } from 'express-validator'
import { formatValidationErrors } from '@utils/simplified-account/format'
import { transformDateErrors } from '@utils/simplified-account/format/transform-date-errors'
import { ADYEN_FINANCE_ORG_DETAILS_VALIDATIONS } from '@utils/simplified-account/validation/adyen/adyen-finance-org-details.schema'

const TEMPLATE = 'simplified-account/settings/adyen-details/finance-org-details'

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
  return response(req, res, TEMPLATE, { backLink: getIndexPath(req) })
}

export interface FinanceOrgDetailsBody {
  annualTurnover: string
  employeeCount: string
  financeDay: string
  financeMonth: string
  financeYear: string
}

async function post(req: ServiceRequest<FinanceOrgDetailsBody>, res: ServiceResponse) {
  const { account } = req
  const isProviderSwitchEnabled = account.providerSwitchEnabled
  const credential = isProviderSwitchEnabled
    ? account.getSwitchingCredential()
    : account.getCurrentCredential()
  const organisationLegalEntityId = credential!.credentials.legalEntityId

  if (!organisationLegalEntityId) {
    throw new Error('Cannot add finance org details: no Adyen legal entity ID on the switching credential')
  }

  for (const validation of ADYEN_FINANCE_ORG_DETAILS_VALIDATIONS) {
    await validation.run(req)
  }
  const errors = validationResult(req).formatWith(transformDateErrors('financeDate', 'financeDay'))
  const { annualTurnover, employeeCount, financeDay, financeMonth, financeYear } = req.body

  if (!errors.isEmpty()) {
    const { errorSummary, formErrors } = formatValidationErrors(errors)

    return response(req, res, TEMPLATE, {
      errors: { summary: errorSummary, formErrors },
      annualTurnover,
      employeeCount,
      financeDate: { financeDay, financeMonth, financeYear },
      backLink: getIndexPath(req),
    })
  }

  await updateFinanceOrgDetails(
    { annualTurnover, employeeCount, financeDay, financeMonth, financeYear },
    organisationLegalEntityId
  )

  await markTaskAsComplete(
    req.service.externalId,
    req.account.type,
    credential!.externalId,
    'sizeOfOrganisation'
  )

  return res.redirect(getIndexPath(req))
}

export { get, post }
