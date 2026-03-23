import axios, {
  AxiosError,
  AxiosRequestConfig,
  AxiosRequestHeaders,
} from 'axios'

// import { handleLogout } from '@/libs/helpers/auth'
import { toastError } from '@/libs/helpers/toast'
import {
  ApiResponse,
  FilterParams,
  RequestError,
  RequestMethod,
} from '@/types/request'
import { API_URL } from '@/configs/api'

const REQUEST_TIMEOUT = 60000

const instance = axios.create({
  timeout: REQUEST_TIMEOUT,
  withCredentials: true,
})

instance.interceptors.request.use(
  async (config) => {
    return {
      ...config,
      headers: {
        ...config.headers,
        // ...getRequestHeaders(),
      } as AxiosRequestHeaders,
    }
  },
  (error) => Promise.reject(error),
)

instance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const errorCode = error?.response?.status
    const errorData = error.response?.data
    const requestUrl = error?.config?.url ?? ''

    if (errorCode === 401) {
      if (requestUrl.includes('/auth/logout')) {
        return Promise.reject(error)
      }
      if (requestUrl.includes('/auth/refresh')) {
        // handleLogout()
        return Promise.reject(error)
      }
      
      const originalRequest = error.config

      // tránh loop vô hạn
      if (originalRequest?.retry) {
        return Promise.reject(error)
      }

      // ===== AUTO REFRESH TOKEN =====
      if (
        typeof requestUrl === 'string' &&
        !requestUrl.includes('/auth/refresh')
      ) {
        if (!isRefreshing) {
          isRefreshing = true
          originalRequest.retry = true

          const success = await refreshToken()

          isRefreshing = false
          onRefreshed(success)

          if (!success) {
            // handleLogout()
            return Promise.reject(error)
          } 
          return instance(originalRequest)          
        }

        // nếu đang refresh → đưa request vào hàng chờ
        return new Promise((resolve, reject) => {
          subscribeTokenRefresh((success) => {
            if (success) {
              originalRequest.retry = true
              resolve(instance(originalRequest))
            } else {
              reject(error)
            }
          })
        })
      }
      // ===== END AUTO REFRESH =====

      // Xác định xem API đang gọi có phải là API check thông tin user (profile) không
      // LƯU Ý: Đổi '/profile' hoặc '/me' cho khớp với endpoint thực tế của backend bạn nhé.
      const isProfileApi =
        typeof requestUrl === 'string' &&
        (requestUrl.includes('/profile') || requestUrl.includes('/me'))

      // Chỉ hiện Toast lỗi nếu ĐÓ KHÔNG PHẢI là API lấy profile ban đầu
      if (!isProfileApi) {
        toastError(errorData?.message)
      }

      // Chỉ redirect (gọi logout) khi 401 từ endpoint auth NHƯNG phải loại trừ API check profile
      if (
        typeof requestUrl === 'string' &&
        requestUrl.includes('/auth/') &&
        !isProfileApi
      ) {
        // handleLogout()
      }
    }

    if (errorCode === 403) {
      toastError(errorData?.message)
    }

    return Promise.reject(error)
  },
)

const formatRequestParams = (params: FilterParams = {}) => {
  if (params === null) return params
  return Object.keys(params)
    .filter(
      (key) =>
        params[key] !== null && params[key] !== undefined && params[key] !== '',
    )
    .reduce((obj: FilterParams, key) => {
      obj[key] = params[key]
      return obj
    }, {})
}

// ===== ADD REFRESH QUEUE =====
let isRefreshing = false
let refreshSubscribers: ((success: boolean) => void)[] = []

const subscribeTokenRefresh = (cb: (success: boolean) => void) => {
  refreshSubscribers.push(cb)
}

const onRefreshed = (success: boolean) => {
  refreshSubscribers.forEach((cb) => cb(success))
  refreshSubscribers = []
}

const refreshToken = async () => {
  try {
    await instance.get(`${API_URL}/auth/refresh`)
    return true
  } catch {
    return false
  }
}
// ===== END ADD =====

const baseRequest = async (
  url: string,
  method: RequestMethod,
  data: unknown = null,
  configs: AxiosRequestConfig = {},
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
): Promise<[any, RequestError | undefined]> => {
  try {
    const baseUrl = API_URL

    const newConfigs = {
      ...configs,
      url: baseUrl + url,
      method,
    }

    if (method === 'GET') {
      newConfigs.params = formatRequestParams(data as FilterParams)
    } else {
      newConfigs.data = data
    }

    const res = await instance.request(newConfigs)

    return [
      res.data.meta ? res.data : res.data.data || res.data,
      undefined,
    ]
  } catch (error) {
    const err = error as AxiosError
    const requestError: RequestError = {}

    if (err.response) {
      const responseData = err.response.data as ApiResponse<unknown>
      requestError.message = responseData.message
      requestError.code = String(err.response.status)
      requestError.errors = responseData.errors
    } else if (err.request) {
      requestError.message = err.message
    } else {
      requestError.message = err.message
    }

    return [undefined, requestError]
  }
}

export default baseRequest
