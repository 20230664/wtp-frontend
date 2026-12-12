import { axiosInstance } from '@/api/axiosInstance'
import type {
  AchievementResponse,
  CreateAchievementRequest,
  CreateUserAchievementRequest,
  UpdateUserAchievementRequest,
  UserAchievementResponse,
} from '@/types/api'

export const achievementApi = {
  // 공용 업적
  async getAchievementsByGame(gameId: string): Promise<AchievementResponse[]> {
    const response = await axiosInstance.get<AchievementResponse[]>(
      `/api/v1/games/${gameId}/achievements`,
    )
    return response.data
  },

  async createAchievement(
    gameId: string,
    data: CreateAchievementRequest,
  ): Promise<AchievementResponse> {
    const response = await axiosInstance.post<AchievementResponse>(
      `/api/v1/games/${gameId}/achievements`,
      data,
    )
    return response.data
  },

  // 개인 업적 기록
  async getMyAchievements(gameId?: string): Promise<UserAchievementResponse[]> {
    const response = await axiosInstance.get<UserAchievementResponse[]>(
      '/api/v1/my-achievements',
      {
        params: gameId ? { gameId } : undefined,
      },
    )
    return response.data
  },

  async getMyAchievement(id: string): Promise<UserAchievementResponse> {
    const response = await axiosInstance.get<UserAchievementResponse>(
      `/api/v1/my-achievements/${id}`,
    )
    return response.data
  },

  async createMyAchievement(
    data: CreateUserAchievementRequest,
  ): Promise<UserAchievementResponse> {
    const response = await axiosInstance.post<UserAchievementResponse>(
      '/api/v1/my-achievements',
      data,
    )
    return response.data
  },

  async updateMyAchievement(
    id: string,
    data: UpdateUserAchievementRequest,
  ): Promise<UserAchievementResponse> {
    const response = await axiosInstance.put<UserAchievementResponse>(
      `/api/v1/my-achievements/${id}`,
      data,
    )
    return response.data
  },

  async deleteMyAchievement(id: string): Promise<void> {
    await axiosInstance.delete(`/api/v1/my-achievements/${id}`)
  },
}
