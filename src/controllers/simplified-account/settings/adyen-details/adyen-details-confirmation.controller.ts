import { ServiceRequest, ServiceResponse } from '@utils/types/express'
import { response } from '@utils/response'

function get(req: ServiceRequest, res: ServiceResponse) {
  return response(req, res, 'simplified-account/settings/adyen-details/adyen-details-confirmation')
}

export { get }
