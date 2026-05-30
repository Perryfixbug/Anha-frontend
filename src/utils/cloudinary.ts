export interface CloudinaryOptimizeOptions {
  width?: number
  height?: number
  crop?: string
  gravity?: string
  quality?: string
  format?: string
  extraTransform?: string
}

const CLOUDINARY_DOMAIN = 'cloudinary.com'
const CLOUDINARY_UPLOAD_SEGMENT = '/upload/'
const DEFAULT_CLOUDINARY_TRANSFORM = 'c_scale,w_800,q_auto,f_auto'

const hasExistingCloudinaryTransform = (segment: string) => {
  return /^(?:[a-z]{1,3}_[^,/]+)(?:,(?:[a-z]{1,3}_[^,/]+))*$/.test(segment)
}

const buildTransform = (options: CloudinaryOptimizeOptions = {}) => {
  const transformParts: string[] = []

  if (options.width) transformParts.push(`w_${options.width}`)
  if (options.height) transformParts.push(`h_${options.height}`)
  if (options.crop) transformParts.push(`c_${options.crop}`)
  if (options.gravity) transformParts.push(`g_${options.gravity}`)
  if (options.quality) transformParts.push(`q_${options.quality}`)
  if (options.format) transformParts.push(`f_${options.format}`)
  if (options.extraTransform) transformParts.push(options.extraTransform)

  return transformParts.length > 0
    ? transformParts.join(',')
    : DEFAULT_CLOUDINARY_TRANSFORM
}

export const optimizeCloudinaryUrl = <T>(
  url: T,
  options: CloudinaryOptimizeOptions = {},
): any => {
  if (url === undefined || url === null) return '' as any
  if (typeof url !== 'string') return url
  if (!url.includes(CLOUDINARY_DOMAIN) || !url.includes(CLOUDINARY_UPLOAD_SEGMENT)) {
    return url as any
  }

  const [base, tail] = url.split(CLOUDINARY_UPLOAD_SEGMENT)
  if (!tail) return url

  const [firstSegment, ...restSegments] = tail.split('/')
  const cleanedTail = hasExistingCloudinaryTransform(firstSegment)
    ? restSegments.join('/')
    : tail

  return `${base}${CLOUDINARY_UPLOAD_SEGMENT}${buildTransform(options)}/${cleanedTail}`
}
