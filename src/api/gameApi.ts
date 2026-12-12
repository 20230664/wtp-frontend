import { axiosInstance } from '@/api/axiosInstance'
import type {
  CreateGameRequest,
  GameResponse,
  UpdateGameRequest,
} from '@/types/api'

export const gameApi = {
  async getGames(): Promise<GameResponse[]> {
    const response = await axiosInstance.get<GameResponse[]>('/api/v1/games')
    return response.data
  },

  async getGame(id: string): Promise<GameResponse> {
    const response = await axiosInstance.get<GameResponse>(`/api/v1/games/${id}`)
    return response.data
  },

  async createGame(data: CreateGameRequest): Promise<GameResponse> {
    const response = await axiosInstance.post<GameResponse>('/api/v1/games', data)
    return response.data
  },

  async updateGame(id: string, data: UpdateGameRequest): Promise<GameResponse> {
    const response = await axiosInstance.put<GameResponse>(
      `/api/v1/games/${id}`,
      data,
    )
    return response.data
  },

  async deleteGame(id: string): Promise<void> {
    await axiosInstance.delete(`/api/v1/games/${id}`)
  },
}
