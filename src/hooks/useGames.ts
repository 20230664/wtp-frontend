import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { achievementApi } from '@/api/achievementApi'
import { gameApi } from '@/api/gameApi'
import type {
  CreateAchievementRequest,
  CreateGameRequest,
  UpdateGameRequest,
} from '@/types/api'

export const gameKeys = {
  all: ['games'] as const,
  detail: (id: string) => ['games', id] as const,
  achievements: (gameId: string) => ['games', gameId, 'achievements'] as const,
}

export function useGames() {
  return useQuery({
    queryKey: gameKeys.all,
    queryFn: gameApi.getGames,
  })
}

export function useGame(id: string | undefined) {
  return useQuery({
    queryKey: gameKeys.detail(id ?? ''),
    queryFn: () => gameApi.getGame(id!),
    enabled: Boolean(id),
  })
}

export function useCreateGame() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreateGameRequest) => gameApi.createGame(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: gameKeys.all })
    },
  })
}

export function useUpdateGame() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateGameRequest }) =>
      gameApi.updateGame(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: gameKeys.all })
      queryClient.invalidateQueries({ queryKey: gameKeys.detail(variables.id) })
    },
  })
}

export function useDeleteGame() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => gameApi.deleteGame(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: gameKeys.all })
    },
  })
}

export function useGameAchievements(gameId: string | undefined) {
  return useQuery({
    queryKey: gameKeys.achievements(gameId ?? ''),
    queryFn: () => achievementApi.getAchievementsByGame(gameId!),
    enabled: Boolean(gameId),
  })
}

export function useCreateAchievement() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      gameId,
      data,
    }: {
      gameId: string
      data: CreateAchievementRequest
    }) => achievementApi.createAchievement(gameId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: gameKeys.achievements(variables.gameId),
      })
    },
  })
}
