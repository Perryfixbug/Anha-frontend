export enum ImageType {
  POST = 'PostImage',
  PRODUCT = 'ProductImage',
  ROOM = 'RoomImage',
  COMMENT = 'CommentImage',
}

export interface Image {
  id: number
  ref_id: number
  image_url: string
  public_id: string | null
  order: number
  type: ImageType
}
