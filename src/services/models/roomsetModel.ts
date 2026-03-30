import { RoomSet, RequestError } from '@/types'
import Model from '../request/model'
import client from '../request/client'

export class RoomSetModel extends Model<RoomSet> {
  protected readonly url = '/roomsets'
  createWithFiles = (
    data: FormData,
  ): Promise<[RoomSet | undefined, RequestError | undefined]> => {
    return client.post(this.url, data, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
  }
}

// Backward compatibility
export const roomSetModel = new RoomSetModel()
export const roomModel = roomSetModel
