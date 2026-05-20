import { Room, RequestError } from '@/types'
import { CreateParams, UpdateParams } from '@/types/request'
import Model from '../request/model'
import client from '../request/client'

export class RoomModel extends Model<Room> {
  protected readonly url = '/roomsets'

  findAll = (): Promise<[Room[] | undefined, RequestError | undefined]> => {
    return this.getAllNoPaginate()
  }

  getAllNoPaginate = async (): Promise<
    [Room[] | undefined, RequestError | undefined]
  > => {
    const [data, requestError] = await client.get(this.url, {
      page: 1,
      limit: 500,
      sortBy: 'id',
      order: 'DESC',
    })

    if (requestError || data === undefined) {
      return [undefined, requestError]
    }

    if (Array.isArray(data)) {
      return [data as Room[], undefined]
    }

    const items = (data as any)?.items || (data as any)?.data
    if (Array.isArray(items)) {
      return [items as Room[], undefined]
    }

    return [undefined, undefined]
  }

  findOne = (
    publicId: string,
  ): Promise<[Room | undefined, RequestError | undefined]> => {
    return client.get(`${this.url}/${publicId}`)
  }

  create = (
    data: CreateParams<Room>,
  ): Promise<[Room | undefined, RequestError | undefined]> => {
    return client.post(this.url, data)
  }

  createWithFiles = (
    data: FormData,
  ): Promise<[Room | undefined, RequestError | undefined]> => {
    return client.post(this.url, data, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
  }

  update = (
    data: UpdateParams<Room>,
    publicId?: string,
  ): Promise<[Room | undefined, RequestError | undefined]> => {
    return client.put(`${this.url}/${publicId}`, data)
  }

  delete = (
    publicId: string,
  ): Promise<[undefined, RequestError | undefined]> => {
    return client.delete(`${this.url}/${publicId}`)
  }
}

export const roomModel = new RoomModel()
