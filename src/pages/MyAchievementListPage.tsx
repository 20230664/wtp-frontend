import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import {
  Award,
  Calendar,
  CheckCircle2,
  Clock,
  Gamepad2,
  Plus,
  RefreshCw,
  Trophy,
} from 'lucide-react'
import { getApiErrorMessage } from '@/api/axiosInstance'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { useGames } from '@/hooks/useGames'
import { useMyAchievements } from '@/hooks/useUserAchievements'
import {
  formatDateTime,
  getStatusBadgeClass,
  getStatusLabel,
  getTierBadgeClass,
} from '@/lib/achievementHelpers'

const ALL_GAMES_VALUE = '__ALL__'

export function MyAchievementListPage() {
  const navigate = useNavigate()
  const [selectedGameId, setSelectedGameId] = useState<string>(ALL_GAMES_VALUE)

  const activeGameId =
    selectedGameId === ALL_GAMES_VALUE ? undefined : selectedGameId

  const { data: games = [] } = useGames()
  const {
    data: achievements = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useMyAchievements(activeGameId)

  const selectedGame = useMemo(() => {
    if (selectedGameId === ALL_GAMES_VALUE) return null
    return games.find((g) => g.id === selectedGameId) ?? null
  }, [games, selectedGameId])

  const selectedGameTitle = selectedGame
    ? selectedGame.title
    : selectedGameId === ALL_GAMES_VALUE
      ? '전체 게임'
      : '선택한 게임'

  const stats = useMemo(() => {
    const total = achievements.length
    const completed = achievements.filter(
      (item) => item.status === 'COMPLETED',
    ).length
    const inProgress = achievements.filter(
      (item) => item.status === 'IN_PROGRESS',
    ).length
    const notStarted = achievements.filter(
      (item) => item.status === 'NOT_STARTED',
    ).length
    const rate = total > 0 ? Math.round((completed / total) * 100) : 0
    return { total, completed, inProgress, notStarted, rate }
  }, [achievements])

  return (
    <div className="space-y-6">
      {/* 상단 타이틀 & 액션 */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            내 업적 대시보드
          </h1>
          <p className="text-sm text-muted-foreground">
            진행 중인 게임 업적과 나만의 공략 메모를 확인하고 관리하세요.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            onClick={() => navigate('/games')}
            className="gap-1.5"
          >
            <Gamepad2 className="size-4" />
            <span>게임 카탈로그</span>
          </Button>
          <Button
            onClick={() => navigate('/my-achievements/new')}
            className="gap-1.5"
          >
            <Plus className="size-4" />
            <span>새 업적 기록 등록</span>
          </Button>
        </div>
      </div>

      {/* 달성률 요약 카드 */}
      <Card className="border-slate-200 bg-white shadow-xs">
        <CardHeader className="pb-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="flex items-center gap-2 text-base">
                <Trophy className="size-4 text-amber-500" />
                <span>달성 현황 요약</span>
                <Badge variant="secondary" className="font-normal">
                  {selectedGameTitle}
                </Badge>
              </CardTitle>
              <CardDescription className="mt-1">
                등록된 업적 {stats.total}개 중 {stats.completed}개 달성 완료
              </CardDescription>
            </div>
            <div className="text-left sm:text-right">
              <span className="text-3xl font-bold tracking-tight text-slate-900">
                {stats.rate}%
              </span>
              <p className="text-xs text-muted-foreground">전체 달성률</p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <Progress value={stats.rate} className="w-full" />
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-lg border border-emerald-100 bg-emerald-50/60 px-3 py-2.5">
              <p className="text-xs font-medium text-emerald-700">달성완료</p>
              <p className="mt-0.5 text-lg font-bold text-emerald-800">
                {stats.completed}
              </p>
            </div>
            <div className="rounded-lg border border-amber-100 bg-amber-50/60 px-3 py-2.5">
              <p className="text-xs font-medium text-amber-700">진행중</p>
              <p className="mt-0.5 text-lg font-bold text-amber-800">
                {stats.inProgress}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5">
              <p className="text-xs font-medium text-slate-600">미시작</p>
              <p className="mt-0.5 text-lg font-bold text-slate-800">
                {stats.notStarted}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 필터 바 */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <span>총</span>
          <span className="font-semibold text-slate-900">
            {achievements.length}
          </span>
          <span>개의 업적 기록</span>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-slate-700">게임 필터</span>
          <Select
            value={selectedGameId}
            onValueChange={(value) => {
              if (value !== null) setSelectedGameId(value)
            }}
          >
            <SelectTrigger className="w-56 bg-white">
              <SelectValue>{selectedGameTitle}</SelectValue>
            </SelectTrigger>
            <SelectContent align="end">
              <SelectItem value={ALL_GAMES_VALUE}>전체 게임</SelectItem>
              {games.map((game) => (
                <SelectItem key={game.id} value={game.id}>
                  {game.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* 게임 필터에서 특정 게임 선택 시 대표 이미지 배너 표시 */}
      {selectedGame?.imageUrl && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
          <img
            src={selectedGame.imageUrl}
            alt={selectedGame.title}
            onError={(e) => {
              e.currentTarget.style.display = 'none'
            }}
            className="h-48 w-full object-cover"
          />
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-sm">
            <span className="font-semibold text-slate-900">
              {selectedGame.title}
            </span>
            <div className="flex items-center gap-1.5">
              <Badge variant="secondary">{selectedGame.platform}</Badge>
              <Badge variant="outline">{selectedGame.genre}</Badge>
            </div>
          </div>
        </div>
      )}

      {/* 목록 본문 */}
      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <Card key={index} className="border-slate-200 bg-white">
              <CardHeader className="space-y-2">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-5 w-3/4" />
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex gap-2">
                  <Skeleton className="h-5 w-16 rounded-full" />
                  <Skeleton className="h-5 w-16 rounded-full" />
                </div>
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-4 w-40" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : isError ? (
        <Card className="border-red-200 bg-white">
          <CardContent className="flex flex-col items-center justify-center gap-3 py-12 text-center">
            <p className="text-sm font-medium text-red-700">
              {getApiErrorMessage(
                error,
                '업적 기록을 불러오는 중 오류가 발생했습니다.',
              )}
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => refetch()}
              className="gap-1.5"
            >
              <RefreshCw className="size-3.5" />
              <span>다시 시도</span>
            </Button>
          </CardContent>
        </Card>
      ) : achievements.length === 0 ? (
        <Card className="border-dashed border-slate-300 bg-white">
          <CardContent className="flex flex-col items-center justify-center gap-4 py-16 text-center">
            <div className="flex size-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
              <Trophy className="size-6" />
            </div>
            <div className="space-y-1">
              <h2 className="text-base font-semibold text-slate-900">
                {activeGameId
                  ? '선택한 게임에 등록된 업적 기록이 없습니다.'
                  : '아직 등록된 업적 기록이 없습니다.'}
              </h2>
              <p className="text-sm text-muted-foreground">
                공용 게임 카탈로그에서 업적을 탐색하거나 첫 업적 기록을 직접
                등록해 보세요.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <Button
                onClick={() => navigate('/my-achievements/new')}
                className="gap-1.5"
              >
                <Plus className="size-4" />
                <span>첫 업적 기록 등록하기</span>
              </Button>
              <Button
                variant="outline"
                onClick={() => navigate('/games')}
                className="gap-1.5"
              >
                <Gamepad2 className="size-4" />
                <span>게임 카탈로그 둘러보기</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {achievements.map((item) => (
            <Link
              key={item.id}
              to={`/my-achievements/${item.id}`}
              className="group block focus:outline-none"
            >
              <Card className="flex h-full flex-col justify-between border-slate-200 bg-white transition-all duration-150 group-hover:-translate-y-0.5 group-hover:border-slate-300 group-hover:shadow-md group-focus-visible:ring-2 group-focus-visible:ring-ring">
                <CardHeader className="space-y-2 pb-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-xs font-medium text-slate-500">
                      {item.gameTitle}
                    </span>
                    <Badge
                      variant="outline"
                      className={getTierBadgeClass(item.tier)}
                    >
                      <Award className="mr-1 size-3" />
                      {item.tier}
                    </Badge>
                  </div>
                  <CardTitle className="line-clamp-2 text-base leading-snug text-slate-900 group-hover:text-slate-700">
                    {item.achievementTitle}
                  </CardTitle>
                </CardHeader>

                <CardContent className="flex flex-1 flex-col justify-between space-y-4">
                  <div className="space-y-2.5">
                    <Badge
                      variant="outline"
                      className={getStatusBadgeClass(item.status)}
                    >
                      {item.status === 'COMPLETED' ? (
                        <CheckCircle2 className="mr-1 size-3" />
                      ) : (
                        <Clock className="mr-1 size-3" />
                      )}
                      {getStatusLabel(item.status)}
                    </Badge>

                    <p className="line-clamp-2 text-sm leading-relaxed text-slate-600">
                      {item.memo}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 border-t border-slate-100 pt-3 text-xs text-muted-foreground">
                    <Calendar className="size-3.5 shrink-0" />
                    <span>
                      {item.achievedAt
                        ? `달성 일시: ${formatDateTime(item.achievedAt)}`
                        : '미달성'}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}