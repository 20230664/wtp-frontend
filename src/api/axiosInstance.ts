import axios, {
  AxiosError,
  type AxiosRequestConfig,
  type InternalAxiosRequestConfig,
} from 'axios'
import { toast } from 'sonner'
import { useAuthStore } from '@/store/useAuthStore'
import type { ApiErrorResponse, SupabaseTokenResponse } from '@/types/api'

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, '') || 'http://localhost:8080'

const COLD_START_DELAY_MS = 3000
const COLD_START_TOAST_ID = 'render-cold-start-toast'

let hasServerResponded = false
let coldStartTimer: ReturnType<typeof setTimeout> | null = null

function startColdStartWatcher() {
  if (hasServerResponded || coldStartTimer !== null) return
  coldStartTimer = setTimeout(() => {
    toast.loading(
      '백엔드 서버를 깨우는 중입니다. 최대 1분 정도 소요될 수 있습니다...',
      {
        id: COLD_START_TOAST_ID,
        duration: 60000,
      },
    )
  }, COLD_START_DELAY_MS)
}

function clearColdStartWatcher(markResponded: boolean) {
  if (markResponded) {
    hasServerResponded = true
  }
  if (coldStartTimer !== null) {
    clearTimeout(coldStartTimer)
    coldStartTimer = null
  }
  toast.dismiss(COLD_START_TOAST_ID)
}

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean
}

let isRefreshing = false
let failedQueue: Array<{
  resolve: (token: string) => void
  reject: (error: unknown) => void
}> = []

function processQueue(error: unknown, token: string | null) {
  failedQueue.forEach(({ resolve, reject }) => {
    if (error || !token) {
      reject(error)
    } else {
      resolve(token)
    }
  })
  failedQueue = []
}

function isPublicAuthEndpoint(url?: string): boolean {
  if (!url) return false
  return (
    url.includes('/api/v1/auth/login') ||
    url.includes('/api/v1/auth/signup') ||
    url.includes('/api/v1/auth/refresh')
  )
}

function redirectToLogin() {
  useAuthStore.getState().clearAuth()
  if (typeof window !== 'undefined' && window.location.pathname !== '/login') {
    window.location.replace('/login')
  }
}

export const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000,
  headers: {
    'Content-Type': 'application/json',
  },
})

axiosInstance.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    startColdStartWatcher()

    const { accessToken } = useAuthStore.getState()
    if (accessToken && !isPublicAuthEndpoint(config.url)) {
      config.headers.Authorization = `Bearer ${accessToken}`
    }

    return config
  },
  (error) => {
    clearColdStartWatcher(false)
    return Promise.reject(error)
  },
)

axiosInstance.interceptors.response.use(
  (response) => {
    clearColdStartWatcher(true)
    return response
  },
  async (error: AxiosError<ApiErrorResponse>) => {
    // HTTP 응답 자체가 왔다면 백엔드 서버는 이미 깨어난 상태
    clearColdStartWatcher(Boolean(error.response))

    const originalRequest = error.config as RetryableRequestConfig | undefined
    const status = error.response?.status

    if (
      status !== 401 ||
      !originalRequest ||
      originalRequest._retry ||
      isPublicAuthEndpoint(originalRequest.url)
    ) {
      return Promise.reject(error)
    }

    const { refreshToken } = useAuthStore.getState()
    if (!refreshToken) {
      redirectToLogin()
      return Promise.reject(error)
    }

    if (isRefreshing) {
      return new Promise<string>((resolve, reject) => {
        failedQueue.push({ resolve, reject })
      }).then((newAccessToken) => {
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`
        return axiosInstance(originalRequest as AxiosRequestConfig)
      })
    }

    originalRequest._retry = true
    isRefreshing = true

    try {
      const { data } = await axios.post<SupabaseTokenResponse>(
        `${API_BASE_URL}/api/v1/auth/refresh`,
        { refreshToken },
        {
          timeout: 60000,
          headers: { 'Content-Type': 'application/json' },
        },
      )

      useAuthStore.getState().setTokens(data.access_token, data.refresh_token)
      processQueue(null, data.access_token)

      originalRequest.headers.Authorization = `Bearer ${data.access_token}`
      return axiosInstance(originalRequest as AxiosRequestConfig)
    } catch (refreshError) {
      processQueue(refreshError, null)
      redirectToLogin()
      return Promise.reject(refreshError)
    } finally {
      isRefreshing = false
    }
  },
)

export function getApiErrorMessage(
  error: unknown,
  fallback = '요청 처리 중 오류가 발생했습니다.',
): string {
  if (axios.isAxiosError<ApiErrorResponse | string>(error)) {
    if (error.code === 'ECONNABORTED') {
      return '요청 시간이 초과되었습니다. 잠시 후 다시 시도해 주세요.'
    }
    const data = error.response?.data
    if (typeof data === 'string' && data.trim().length > 0) {
      return data
    }
    if (data && typeof data === 'object') {
      if (data.message) return data.message
      if (data.detail) return data.detail
      if (data.error) return data.error
    }
    if (error.response?.status === 401) {
      return '이메일 또는 비밀번호가 올바르지 않거나 인증이 만료되었습니다.'
    }
    if (error.response?.status === 400) {
      return '입력값을 확인해 주세요.'
    }
    if (!error.response) {
      return '서버에 연결할 수 없습니다. 네트워크 상태를 확인해 주세요.'
    }
  }
  if (error instanceof Error && error.message) {
    return error.message
  }
  return fallback
}
