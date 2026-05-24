import client from '@/services/request/client'
import {
  ValidateVoucherPayload,
  ValidateVoucherResponse,
  Voucher,
  VoucherQuery,
} from '@/types'
import { RequestError } from '@/types/request'
import Model from '../request/model'

class VoucherModel extends Model<Voucher, VoucherQuery> {
  protected readonly url = '/vouchers'

  validate = (
    data: ValidateVoucherPayload,
  ): Promise<
    [ValidateVoucherResponse | undefined, RequestError | undefined]
  > => {
    return client.post(`${this.url}/validate`, data)
  }
}

export const voucherModel = new VoucherModel()
