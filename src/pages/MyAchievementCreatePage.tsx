import { type FormEvent, useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { useQueries } from '@tanstack/react-query'
import { ArrowLeft, Award, Gamepad2, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { achievementApi } from '@/api/achievementApi'
import { getApiErrorMessage } from '@/api/axiosInstance'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { gameKeys, useGameAchievements, useGames } from '@/hooks/useGames'
import { useCreateMyAchievement } from '@/hooks/useUserAchievements'
import {
  ACHIEVEMENT_STATUS_OPTIONS,
  getStatusLabel,
  getTierBadgeClass,
} from '@/lib/achievementHelpers'
import type { AchievementStatus } from '@/types/api'

export function MyAchievementCreatePage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const prefilledAchievementId = searchParams.get('achievementId') ?? ''
  const prefilledGameId = searchParams.get('gameId') ?? ''

  const [manualGameId, setManualGameId] = useState<string | null>(null)
  const [selectedAchievementId, setSelectedAchievementId] = useState(
    prefilledAchievementId,
  )
  const [status, setStatus] = useState<AchievementStatus>('IN_PROGRESS')
  const [memo, setMemo] = useState('')
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const { data: games = [], isLoading: isGamesLoading } = useGames()

  // gameId 없이 achievementId만 쿼리 파라미터로 전달된 경우 해당 게임을 자동 탐색
  const shouldResolveGameFromAchievement = Boolean(
    prefilledAchievementId &&
      !prefilledGameId &&
      manualGameId === null &&
      games.length > 0,
  )

  const lookupQueries = useQueries({
    queries: shouldResolveGameFromAchievement
      ? games.map((game) => ({
          queryKey: gameKeys.achievements(game.id),
          queryFn: () => achievementApi.getAchievementsByGame(game.id),
        }))
      : [],
  })

  const resolvedGameIdFromAchievement = useMemo(() => {
    if (!shouldResolveGameFromAchievement) return ''
    for (const query of lookupQueries) {
      const matched = query.data?.find((a) => a.id === prefilledAchievementId)
      if (matched) return matched.gameId
    }
    return ''
  }, [lookupQueries, prefilledAchievementId, shouldResolveGameFromAchievement])

  const selectedGameId =
    manualGameId ?? (prefilledGameId || resolvedGameIdFromAchievement)

  const {
    data: achievements = [],
    isLoading: isAchievementsLoading,
  } = useGameAchievements(selectedGameId || undefined)

  const createMutation = useCreateMyAchievement()

  const selectedGame = useMemo(
    () => games.find((g) => g.id === selectedGameId) ?? null,
    [games, selectedGameId],
  )

  const selectedAchievement = useMemo(
    () => achievements.find((a) => a.id === selectedAchievementId) ?? null,
    [achievements, selectedAchievementId],
  )

  function handleGameChange(value: string | null) {
    if (value === null) return
    setManualGameId(value)
    setSelectedAchievementId('')
    setErrorMessage(null)
  }

  function handleAchievementChange(value: string | null) {
    if (value === null) return
    setSelectedAchievementId(value)
    setErrorMessage(null)
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setErrorMessage(null)

    if (!selectedGameId) {
      const msg = '공용 게임을 먼저 선택해 주세요.'
      setErrorMessage(msg)
      toast.error(msg)
      return
    }

    if (!selectedAchievementId) {
      const msg = '등록할 공용 업적을 선택해 주세요.'
      setErrorMessage(msg)
      toast.error(msg)
      return
    }

    const trimmedMemo = memo.trim()
    if (trimmedMemo.length < 1) {
      const msg = '공략 또는 소감 메모를 1자 이상 입력해 주세요.'
      setErrorMessage(msg)
      toast.error(msg)
      return
    }

    try {
      await createMutation.mutateAsync({
        achievementId: selectedAchievementId,
        status,
        memo: trimmedMemo,
      })
      toast.success('내 업적 기록이 등록되었습니다.')
      navigate('/', { replace: true })
    } catch (error) {
      const msg = getApiErrorMessage(
        error,
        '업적 기록 등록에 실패했습니다. 이미 등록된 업적인지 확인해 주세요.',
      )
      setErrorMessage(msg)
      toast.error(msg)
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center justify-between gap-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate('/')}
          className="-ml-2 gap-1.5 text-slate-600"
        >
          <ArrowLeft className="size-4" />
          <span>내 업적 목록으로</span>
        </Button>

        <Link
          to="/games"
          className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 underline-offset-4 hover:text-slate-900 hover:underline"
        >
          <Gamepad2 className="size-3.5" />
          <span>찾는 게임/업적이 없나요? 카탈로그에서 추가</span>
        </Link>
      </div>

      <Card className="border-slate-200 bg-white shadow-xs">
        <CardHeader>
          <CardTitle className="text-xl">내 업적 기록 등록</CardTitle>
          <CardDescription>
            공용 게임과 업적을 선택한 뒤 현재 달성 상태와 나만의 공략·소감 메모를
            기록하세요.
          </CardDescription>
        </CardHeader>

        <form onSubmit={handleSubmit} noValidate>
          <CardContent className="space-y-5">
            {/* 1. 공용 게임 선택 */}
            <div className="space-y-1.5">
              <Label htmlFor="select-game">공용 게임 *</Label>
              <Select
                value={selectedGameId}
                onValueChange={handleGameChange}
                disabled={isGamesLoading || createMutation.isPending}
              >
                <SelectTrigger id="select-game" className="w-full bg-white">
                  <SelectValue>
                    {selectedGame
                      ? `${selectedGame.title} (${selectedGame.platform})`
                      : isGamesLoading
                        ? '게임 목록을 불러오는 중...'
                        : '게임을 선택해 주세요'}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {games.map((game) => (
                    <SelectItem key={game.id} value={game.id}>
                      {game.title} ({game.platform})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* 선택한 게임 대표 이미지 */}
            {selectedGame?.imageUrl && (
              <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
                <img
                  src={selectedGame.imageUrl}
                  alt={selectedGame.title}
                  onError={(e) => {
                    e.currentTarget.style.display = 'none'
                  }}
                  className="h-44 w-full object-cover"
                />
              </div>
            )}

            {/* 2. 공용 업적 선택 */}
            <div className="space-y-1.5">
              <Label htmlFor="select-achievement">공용 업적 *</Label>
              <Select
                value={selectedAchievementId}
                onValueChange={handleAchievementChange}
                disabled={
                  !selectedGameId ||
                  isAchievementsLoading ||
                  createMutation.isPending
                }
              >
                <SelectTrigger
                  id="select-achievement"
                  className="w-full bg-white"
                >
                  <SelectValue>
                    {selectedAchievement
                      ? `${selectedAchievement.title} [${selectedAchievement.tier}]`
                      : !selectedGameId
                        ? '먼저 게임을 선택해 주세요'
                        : isAchievementsLoading
                          ? '업적 목록을 불러오는 중...'
                          : achievements.length === 0
                            ? '이 게임에 등록된 공용 업적이 없습니다'
                            : '업적을 선택해 주세요'}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {achievements.map((achievement) => (
                    <SelectItem key={achievement.id} value={achievement.id}>
                      {achievement.title} [{achievement.tier}]
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {selectedGameId &&
                !isAchievementsLoading &&
                achievements.length === 0 && (
                  <p className="text-xs text-amber-700">
                    선택한 게임에 공용 업적이 아직 없습니다.{' '}
                    <Link
                      to="/games"
                      className="font-medium underline underline-offset-2"
                    >
                      게임 카탈로그
                    </Link>
                    에서 공용 업적을 먼저 등록해 주세요.
                  </p>
                )}
            </div>

            {/* 선택한 공용 업적 미리보기 */}
            {selectedAchievement && (
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-slate-900">
                    {selectedAchievement.title}
                  </span>
                  <Badge
                    variant="outline"
                    className={getTierBadgeClass(selectedAchievement.tier)}
                  >
                    <Award className="mr-1 size-3" />
                    {selectedAchievement.tier}
                  </Badge>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  공식 달성 조건: {selectedAchievement.conditionDesc}
                </p>
              </div>
            )}

            {/* 3. 달성 상태 */}
            <div className="space-y-1.5">
              <Label htmlFor="select-status">달성 상태 *</Label>
              <Select
                value={status}
                onValueChange={(value) => {
                  if (value !== null) setStatus(value as AchievementStatus)
                }}
                disabled={createMutation.isPending}
              >
                <SelectTrigger id="select-status" className="w-full bg-white">
                  <SelectValue>{getStatusLabel(status)}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {ACHIEVEMENT_STATUS_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* 4. 공략 · 소감 메모 */}
            <div className="space-y-1.5">
              <Label htmlFor="achievement-memo">공략 · 소감 메모 *</Label>
              <Textarea
                id="achievement-memo"
                rows={5}
                placeholder="보스 패턴 팁, 추천 장비, 진행 상황이나 달성 소감을 자유롭게 기록해 주세요."
                value={memo}
                onChange={(e) => setMemo(e.target.value)}
                disabled={createMutation.isPending}
                required
              />
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
              >
                {errorMessage}
              </div>
            )}
          </CardContent>

          <CardFooter className="mt-4 flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate(-1)}
              disabled={createMutation.isPending}
            >
              취소
            </Button>
            <Button type="submit" disabled={createMutation.isPending}>
              {createMutation.isPending && (
                <Loader2 className="mr-1.5 size-4 animate-spin" />
              )}
              {createMutation.isPending ? '등록 중...' : '업적 기록 등록'}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  )
}