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
const REFRESH_LOCK_KEY = 'anha-auth-refresh-lock'
const REFRESH_RESULT_KEY = 'anha-auth-refresh-result'
const REFRESH_CHANNEL = 'anha-auth-refresh'
const TAB_ID =
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`
const LOCK_TTL_MS = 15_000

type RefreshResult = { tabId: string; success: boolean; at: number }

const broadcastRefreshResult = (result: RefreshResult) => {
  try {
    localStorage.setItem(REFRESH_RESULT_KEY, JSON.stringify(result))
    // keep storage small (still triggers storage event)
    localStorage.removeItem(REFRESH_RESULT_KEY)
  } catch {
    // ignore
  }
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      const channel = new BroadcastChannel(REFRESH_CHANNEL)
      channel.postMessage(result)
      channel.close()
    }
  } catch {
    // ignore
  }
}

const acquireRefreshLock = () => {
  try {
    const raw = localStorage.getItem(REFRESH_LOCK_KEY)
    const now = Date.now()
    if (raw) {
      const parsed = JSON.parse(raw) as { tabId: string; expiresAt: number }
      if (
        parsed?.expiresAt &&
        parsed.expiresAt > now &&
        parsed.tabId !== TAB_ID
      ) {
        return false
      }
    }
    localStorage.setItem(
      REFRESH_LOCK_KEY,
      JSON.stringify({ tabId: TAB_ID, expiresAt: now + LOCK_TTL_MS }),
    )
    return true
  } catch {
    // If storage is blocked, just fall back to per-tab refresh queue.
    return true
  }
}

const releaseRefreshLock = () => {
  try {
    const raw = localStorage.getItem(REFRESH_LOCK_KEY)
    if (!raw) return
    const parsed = JSON.parse(raw) as { tabId: string }
    if (parsed?.tabId === TAB_ID) {
      localStorage.removeItem(REFRESH_LOCK_KEY)
    }
  } catch {
    // ignore
  }
}

const waitForOtherTabRefresh = (timeoutMs = LOCK_TTL_MS) =>
  new Promise<boolean>((resolve) => {
    let resolved = false
    const done = (success: boolean) => {
      if (resolved) return
      resolved = true
      cleanup()
      resolve(success)
    }

    const handleStorage = (event: StorageEvent) => {
      if (event.key !== REFRESH_RESULT_KEY || !event.newValue) return
      try {
        const result = JSON.parse(event.newValue) as RefreshResult
        if (result?.tabId && result.tabId !== TAB_ID) {
          done(Boolean(result.success))
        }
      } catch {
        // ignore
      }
    }

    let channel: BroadcastChannel | null = null
    const handleChannel = (event: MessageEvent) => {
      const result = event.data as RefreshResult
      if (result?.tabId && result.tabId !== TAB_ID) {
        done(Boolean(result.success))
      }
    }

    const timer = window.setTimeout(() => done(false), timeoutMs)

    const cleanup = () => {
      window.clearTimeout(timer)
      window.removeEventListener('storage', handleStorage)
      if (channel) {
        channel.removeEventListener('message', handleChannel)
        channel.close()
        channel = null
      }
    }

    window.addEventListener('storage', handleStorage)
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        channel = new BroadcastChannel(REFRESH_CHANNEL)
        channel.addEventListener('message', handleChannel)
      }
    } catch {
      // ignore
    }
  })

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
    const isProfileApi =
      typeof requestUrl === 'string' &&
      (requestUrl.includes('/profile') || requestUrl.includes('/me'))

    if (errorCode === 401) {
      if (requestUrl.includes('/auth/logout')) {
        return Promise.reject(error)
      }
      if (requestUrl.includes('/auth/refresh')) {
        // handleLogout()
        return Promise.reject(error)
      }

      if (isProfileApi) {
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
      const legacyIsProfileApi =
        typeof requestUrl === 'string' &&
        (requestUrl.includes('/profile') || requestUrl.includes('/me'))

      // Chỉ hiện Toast lỗi nếu ĐÓ KHÔNG PHẢI là API lấy profile ban đầu
      if (!legacyIsProfileApi) {
        toastError(errorData?.message)
      }

      // Chỉ redirect (gọi logout) khi 401 từ endpoint auth NHƯNG phải loại trừ API check profile
      if (
        typeof requestUrl === 'string' &&
        requestUrl.includes('/auth/') &&
        !legacyIsProfileApi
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
  const lockedByMe = acquireRefreshLock()
  if (!lockedByMe) {
    // Another tab is refreshing → wait for its result and then retry original request.
    return waitForOtherTabRefresh()
  }

  try {
    await instance.get(`${API_URL}/auth/refresh`)
    broadcastRefreshResult({ tabId: TAB_ID, success: true, at: Date.now() })
    return true
  } catch (err) {
    // In rotation mode, this tab may lose the race and see "Token reused".
    // Cookies are shared, so treat this as success after a tiny delay.
    const message = (err as any)?.response?.data?.message
    if (
      typeof message === 'string' &&
      message.toLowerCase().includes('reused')
    ) {
      await new Promise<void>((resolve) => {
        setTimeout(() => resolve(), 250)
      })
      broadcastRefreshResult({ tabId: TAB_ID, success: true, at: Date.now() })
      return true
    }
    broadcastRefreshResult({ tabId: TAB_ID, success: false, at: Date.now() })
    return false
  } finally {
    releaseRefreshLock()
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

    return [res.data.meta ? res.data : res.data.data || res.data, undefined]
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
