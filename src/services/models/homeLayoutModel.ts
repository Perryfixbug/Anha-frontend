import { HomeLayoutConfig } from '@/types'
import { RequestError } from '@/types/request'
import client from '../request/client'

export const homeLayoutModel = {
  getConfig(): Promise<
    [HomeLayoutConfig | undefined, RequestError | undefined]
  > {
    return client.get('/home-layout')
  },

  updateConfig(
    payload: Partial<HomeLayoutConfig>,
  ): Promise<[HomeLayoutConfig | undefined, RequestError | undefined]> {
    return client.put('/home-layout', payload)
  },
}
