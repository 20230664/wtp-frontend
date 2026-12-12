import { axiosInstance } from '@/api/axiosInstance'
import type {
  AuthRequest,
  RefreshTokenRequest,
  SupabaseTokenResponse,
} from '@/types/api'

export const authApi = {
  async signup(data: AuthRequest): Promise<void> {
    await axiosInstance.post('/api/v1/auth/signup', data)
  },

  async login(data: AuthRequest): Promise<SupabaseTokenResponse> {
    const response = await axiosInstance.post<SupabaseTokenResponse>(
      '/api/v1/auth/login',
      data,
    )
    return response.data
  },

  async refresh(data: RefreshTokenRequest): Promise<SupabaseTokenResponse> {
    const response = await axiosInstance.post<SupabaseTokenResponse>(
      '/api/v1/auth/refresh',
      data,
    )
    return response.data
  },

  async logout(): Promise<void> {
    await axiosInstance.post('/api/v1/auth/logout')
  },
}
