import { Room, RequestError } from '@/types'
import { CreateParams, UpdateParams } from '@/types/request'
import Model from '../request/model'
import client from '../request/client'

export class RoomModel extends Model<Room> {
  protected readonly url = '/rooms'

  findAll = (): Promise<[Room[] | undefined, RequestError | undefined]> => {
    return this.getAllNoPaginate()
  }

  getAllNoPaginate = async (): Promise<
    [Room[] | undefined, RequestError | undefined]
  > => {
    const [data, requestError] = await client.get(`${this.url}/all`)

    if (requestError || data === undefined) {
      return [undefined, requestError]
    }

    // Backend room list currently returns tuple: [rooms, total].
    if (Array.isArray(data) && Array.isArray(data[0])) {
      return [data[0] as Room[], undefined]
    }

    return [Array.isArray(data) ? (data as Room[]) : undefined, undefined]
  }

  findOne = (
    id: string,
  ): Promise<[Room | undefined, RequestError | undefined]> => {
    return client.get(`${this.url}/${id}`)
  }

  create = (
    data: CreateParams<Room>,
  ): Promise<[Room | undefined, RequestError | undefined]> => {
    return client.post(this.url, data)
  }

  update = (
    data: UpdateParams<Room>,
    id?: string,
  ): Promise<[Room | undefined, RequestError | undefined]> => {
    return client.put(`${this.url}/${id}`, data)
  }

  delete = (id: string): Promise<[undefined, RequestError | undefined]> => {
    return client.delete(`${this.url}/${id}`)
  }
}

export const roomModel = new RoomModel()
