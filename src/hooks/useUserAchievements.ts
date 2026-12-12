import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { achievementApi } from '@/api/achievementApi'
import type {
  CreateUserAchievementRequest,
  UpdateUserAchievementRequest,
} from '@/types/api'

export const userAchievementKeys = {
  all: ['my-achievements'] as const,
  list: (gameId?: string) =>
    gameId
      ? (['my-achievements', { gameId }] as const)
      : (['my-achievements'] as const),
  detail: (id: string) => ['my-achievements', 'detail', id] as const,
}

export function useMyAchievements(gameId?: string) {
  return useQuery({
    queryKey: userAchievementKeys.list(gameId),
    queryFn: () => achievementApi.getMyAchievements(gameId),
  })
}

export function useMyAchievement(id: string | undefined) {
  return useQuery({
    queryKey: userAchievementKeys.detail(id ?? ''),
    queryFn: () => achievementApi.getMyAchievement(id!),
    enabled: Boolean(id),
  })
}

export function useCreateMyAchievement() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreateUserAchievementRequest) =>
      achievementApi.createMyAchievement(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: userAchievementKeys.all })
    },
  })
}

export function useUpdateMyAchievement() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string
      data: UpdateUserAchievementRequest
    }) => achievementApi.updateMyAchievement(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: userAchievementKeys.all })
    },
  })
}

export function useDeleteMyAchievement() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => achievementApi.deleteMyAchievement(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: userAchievementKeys.all })
    },
  })
}
