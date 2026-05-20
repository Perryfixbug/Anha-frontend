import { RequestError } from '@/types/request'
import client from '../request/client'

export interface Province {
  ProvinceID: number
  ProvinceName: string
}

export interface District {
  DistrictID: number
  DistrictName: string
}

export interface Ward {
  WardCode: string
  WardName: string
}

export interface ShippingFeePayload {
  to_district_id: number
  to_ward_code: string
  insurance_value?: number
  items?: ShippingFeeItem[]
}

export interface ShippingFeeItem {
  name: string
  quantity: number
  height: number
  length: number
  weight: number
  width: number
}

class ShippingModel {
  private readonly url = '/shipping/ghn'

  getProvinces(): Promise<[Province[] | undefined, RequestError | undefined]> {
    return client.get(`${this.url}/provinces`)
  }

  getDistricts(
    provinceId: number,
  ): Promise<[District[] | undefined, RequestError | undefined]> {
    return client.get(`${this.url}/districts`, { province_id: provinceId })
  }

  getWards(
    districtId: number,
  ): Promise<[Ward[] | undefined, RequestError | undefined]> {
    return client.get(`${this.url}/wards`, { district_id: districtId })
  }

  getFee(
    payload: ShippingFeePayload,
  ): Promise<[number | undefined, RequestError | undefined]> {
    return client.post(`${this.url}/fee`, payload)
  }
}

export const shippingModel = new ShippingModel()
