import { response } from '@utils/response'
import type { ServiceRequest, ServiceResponse } from '@utils/types/express'

export function get(req: ServiceRequest, res: ServiceResponse) {
  return response(req, res, 'services/pause')
}
