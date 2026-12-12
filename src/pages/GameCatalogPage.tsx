import { type FormEvent, useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import {
  Award,
  Gamepad2,
  Loader2,
  Plus,
  PlusCircle,
  Search,
  Trash2,
  Trophy,
} from 'lucide-react'
import { toast } from 'sonner'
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { Textarea } from '@/components/ui/textarea'
import {
  useCreateAchievement,
  useCreateGame,
  useDeleteGame,
  useGameAchievements,
  useGames,
} from '@/hooks/useGames'
import {
  ACHIEVEMENT_TIER_OPTIONS,
  getTierBadgeClass,
} from '@/lib/achievementHelpers'
import { isAdminFromToken } from '@/lib/jwtHelpers'
import { useAuthStore } from '@/store/useAuthStore'
import type { AchievementTier } from '@/types/api'

export function GameCatalogPage() {
  const navigate = useNavigate()
  const accessToken = useAuthStore((state) => state.accessToken)
  const isAdmin = useMemo(() => isAdminFromToken(accessToken), [accessToken])

  const { data: games = [], isLoading: isGamesLoading } = useGames()

  const [searchTerm, setSearchTerm] = useState('')
  const [selectedGameId, setSelectedGameId] = useState<string | null>(null)

  // 새 게임 등록 다이얼로그 상태
  const [isGameDialogOpen, setIsGameDialogOpen] = useState(false)
  const [gameTitle, setGameTitle] = useState('')
  const [gamePlatform, setGamePlatform] = useState('')
  const [gameGenre, setGameGenre] = useState('')
  const [gameImageUrl, setGameImageUrl] = useState('')
  const [gameDescription, setGameDescription] = useState('')

  // 공용 게임 삭제 다이얼로그 상태 (관리자 전용)
  const [isDeleteGameDialogOpen, setIsDeleteGameDialogOpen] = useState(false)

  // 새 공용 업적 등록 다이얼로그 상태
  const [isAchievementDialogOpen, setIsAchievementDialogOpen] = useState(false)
  const [achievementTitle, setAchievementTitle] = useState('')
  const [achievementCondition, setAchievementCondition] = useState('')
  const [achievementTier, setAchievementTier] =
    useState<AchievementTier>('Bronze')

  const createGameMutation = useCreateGame()
  const deleteGameMutation = useDeleteGame()
  const createAchievementMutation = useCreateAchievement()

  const filteredGames = useMemo(() => {
    const keyword = searchTerm.trim().toLowerCase()
    if (!keyword) return games
    return games.filter(
      (game) =>
        game.title.toLowerCase().includes(keyword) ||
        game.platform.toLowerCase().includes(keyword) ||
        game.genre.toLowerCase().includes(keyword),
    )
  }, [games, searchTerm])

  const effectiveSelectedGameId = useMemo(() => {
    if (selectedGameId && games.some((g) => g.id === selectedGameId)) {
      return selectedGameId
    }
    return games[0]?.id ?? null
  }, [games, selectedGameId])

  const selectedGame = useMemo(
    () => games.find((g) => g.id === effectiveSelectedGameId) ?? null,
    [games, effectiveSelectedGameId],
  )

  const { data: achievements = [], isLoading: isAchievementsLoading } =
    useGameAchievements(effectiveSelectedGameId ?? undefined)

  async function handleCreateGame(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()

    const title = gameTitle.trim()
    const platform = gamePlatform.trim()
    const genre = gameGenre.trim()
    const imageUrl = gameImageUrl.trim()
    const description = gameDescription.trim()

    if (!title || !platform || !genre) {
      toast.error('게임명, 플랫폼, 장르는 필수 입력 항목입니다.')
      return
    }

    try {
      const created = await createGameMutation.mutateAsync({
        title,
        platform,
        genre,
        imageUrl: imageUrl || undefined,
        description: description || undefined,
      })
      toast.success(`"${created.title}" 게임이 카탈로그에 등록되었습니다.`)
      setSelectedGameId(created.id)
      setGameTitle('')
      setGamePlatform('')
      setGameGenre('')
      setGameImageUrl('')
      setGameDescription('')
      setIsGameDialogOpen(false)
    } catch (error) {
      toast.error(getApiErrorMessage(error, '게임 등록에 실패했습니다.'))
    }
  }

  async function handleDeleteGame() {
    if (!selectedGame) return

    try {
      await deleteGameMutation.mutateAsync(selectedGame.id)
      toast.success(`"${selectedGame.title}" 게임이 카탈로그에서 삭제되었습니다.`)
      setSelectedGameId(null)
      setIsDeleteGameDialogOpen(false)
    } catch (error) {
      toast.error(
        getApiErrorMessage(
          error,
          '게임 삭제에 실패했습니다. 관리자 권한 또는 연결된 업적 데이터를 확인해 주세요.',
        ),
      )
    }
  }

  async function handleCreateAchievement(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!selectedGame) return

    const title = achievementTitle.trim()
    const conditionDesc = achievementCondition.trim()

    if (!title || !conditionDesc) {
      toast.error('업적명과 공식 달성 조건은 필수 입력 항목입니다.')
      return
    }

    try {
      const created = await createAchievementMutation.mutateAsync({
        gameId: selectedGame.id,
        data: {
          title,
          conditionDesc,
          tier: achievementTier,
        },
      })
      toast.success(`"${created.title}" 공용 업적이 등록되었습니다.`)
      setAchievementTitle('')
      setAchievementCondition('')
      setAchievementTier('Bronze')
      setIsAchievementDialogOpen(false)
    } catch (error) {
      toast.error(getApiErrorMessage(error, '공용 업적 등록에 실패했습니다.'))
    }
  }

  return (
    <div className="space-y-6">
      {/* 상단 헤더 */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            공용 게임 및 업적 카탈로그
          </h1>
          <p className="text-sm text-muted-foreground">
            게임을 선택해 공용 업적 목록을 탐색하고 내 업적 기록에 바로 추가해
            보세요.
          </p>
        </div>

        <Button onClick={() => setIsGameDialogOpen(true)} className="gap-1.5">
          <Plus className="size-4" />
          <span>새 게임 등록</span>
        </Button>
      </div>

      {/* 2단 카탈로그 레이아웃 */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* 좌측: 공용 게임 목록 */}
        <Card className="border-slate-200 bg-white lg:col-span-4">
          <CardHeader className="space-y-3 pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-base">
                <Gamepad2 className="size-4 text-slate-700" />
                <span>게임 목록</span>
              </CardTitle>
              <Badge variant="secondary">{games.length}</Badge>
            </div>
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="게임명, 플랫폼, 장르 검색"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8"
              />
            </div>
          </CardHeader>

          <Separator />

          <CardContent className="p-3">
            {isGamesLoading ? (
              <div className="space-y-2.5">
                {Array.from({ length: 5 }).map((_, index) => (
                  <Skeleton key={index} className="h-16 w-full rounded-lg" />
                ))}
              </div>
            ) : filteredGames.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-2 py-10 text-center">
                <p className="text-sm text-muted-foreground">
                  {games.length === 0
                    ? '등록된 게임이 없습니다.'
                    : '검색 결과가 없습니다.'}
                </p>
                {games.length === 0 && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setIsGameDialogOpen(true)}
                  >
                    첫 게임 등록하기
                  </Button>
                )}
              </div>
            ) : (
              <div className="max-h-[540px] space-y-2 overflow-y-auto pr-1">
                {filteredGames.map((game) => {
                  const isSelected = game.id === effectiveSelectedGameId
                  return (
                    <button
                      key={game.id}
                      type="button"
                      onClick={() => setSelectedGameId(game.id)}
                      className={`w-full rounded-lg border p-3 text-left transition-colors ${
                        isSelected
                          ? 'border-slate-900 bg-slate-900 text-white'
                          : 'border-slate-200 bg-white text-slate-900 hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      <div className="font-medium leading-snug">
                        {game.title}
                      </div>
                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                        <span
                          className={`rounded px-1.5 py-0.5 text-[11px] font-medium ${
                            isSelected
                              ? 'bg-white/15 text-white'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {game.platform}
                        </span>
                        <span
                          className={`rounded px-1.5 py-0.5 text-[11px] font-medium ${
                            isSelected
                              ? 'bg-white/15 text-white'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {game.genre}
                        </span>
                      </div>
                    </button>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* 우측: 선택된 게임의 대표 이미지 및 공용 업적 목록 */}
        <Card className="border-slate-200 bg-white lg:col-span-8">
          {selectedGame ? (
            <>
              <CardHeader className="space-y-4 pb-4">
                {selectedGame.imageUrl && (
                  <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
                    <img
                      src={selectedGame.imageUrl}
                      alt={selectedGame.title}
                      onError={(e) => {
                        e.currentTarget.style.display = 'none'
                      }}
                      className="h-52 w-full object-cover"
                    />
                  </div>
                )}

                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <CardTitle className="text-lg">
                        {selectedGame.title}
                      </CardTitle>
                      <Badge variant="secondary">{selectedGame.platform}</Badge>
                      <Badge variant="outline">{selectedGame.genre}</Badge>
                    </div>
                    {selectedGame.description && (
                      <CardDescription className="text-sm leading-relaxed">
                        {selectedGame.description}
                      </CardDescription>
                    )}
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setIsAchievementDialogOpen(true)}
                      className="gap-1.5"
                    >
                      <Plus className="size-3.5" />
                      <span>새 공용 업적 등록</span>
                    </Button>

                    {isAdmin && (
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => setIsDeleteGameDialogOpen(true)}
                        className="gap-1.5"
                      >
                        <Trash2 className="size-3.5" />
                        <span>게임 삭제</span>
                      </Button>
                    )}
                  </div>
                </div>
              </CardHeader>

              <Separator />

              <CardContent className="pt-4">
                {isAchievementsLoading ? (
                  <div className="space-y-3">
                    {Array.from({ length: 4 }).map((_, index) => (
                      <Skeleton key={index} className="h-24 w-full rounded-lg" />
                    ))}
                  </div>
                ) : achievements.length === 0 ? (
                  <div className="flex flex-col items-center justify-center gap-3 py-14 text-center">
                    <div className="flex size-11 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                      <Trophy className="size-5" />
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-slate-900">
                        아직 등록된 공용 업적이 없습니다.
                      </p>
                      <p className="text-xs text-muted-foreground">
                        이 게임의 첫 공용 업적을 등록해 카탈로그를 채워 보세요.
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setIsAchievementDialogOpen(true)}
                      className="gap-1.5"
                    >
                      <Plus className="size-3.5" />
                      <span>공용 업적 등록하기</span>
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {achievements.map((achievement) => (
                      <div
                        key={achievement.id}
                        className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50/40 p-4 transition-colors hover:border-slate-300 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-semibold text-slate-900">
                              {achievement.title}
                            </h3>
                            <Badge
                              variant="outline"
                              className={getTierBadgeClass(achievement.tier)}
                            >
                              <Award className="mr-1 size-3" />
                              {achievement.tier}
                            </Badge>
                          </div>
                          <p className="text-sm leading-relaxed text-slate-600">
                            {achievement.conditionDesc}
                          </p>
                        </div>

                        <Button
                          size="sm"
                          onClick={() =>
                            navigate(
                              `/my-achievements/new?achievementId=${encodeURIComponent(achievement.id)}&gameId=${encodeURIComponent(achievement.gameId)}`,
                            )
                          }
                          className="shrink-0 gap-1.5"
                        >
                          <PlusCircle className="size-3.5" />
                          <span>내 기록에 추가</span>
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </>
          ) : (
            <CardContent className="flex flex-col items-center justify-center gap-3 py-20 text-center">
              <Gamepad2 className="size-10 text-slate-300" />
              <p className="text-sm text-muted-foreground">
                좌측 목록에서 게임을 선택하거나 새 게임을 등록해 주세요.
              </p>
            </CardContent>
          )}
        </Card>
      </div>

      {/* 새 게임 등록 다이얼로그 */}
      <Dialog open={isGameDialogOpen} onOpenChange={setIsGameDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>새 공용 게임 등록</DialogTitle>
            <DialogDescription>
              카탈로그에 없는 게임을 추가하면 모든 사용자가 업적을 함께 등록할
              수 있습니다.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateGame} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="game-title">게임명 *</Label>
              <Input
                id="game-title"
                placeholder="예: Elden Ring"
                value={gameTitle}
                onChange={(e) => setGameTitle(e.target.value)}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="game-platform">플랫폼 *</Label>
                <Input
                  id="game-platform"
                  placeholder="예: PC / PS5"
                  value={gamePlatform}
                  onChange={(e) => setGamePlatform(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="game-genre">장르 *</Label>
                <Input
                  id="game-genre"
                  placeholder="예: 액션 RPG"
                  value={gameGenre}
                  onChange={(e) => setGameGenre(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="game-image-url">대표 이미지 URL (선택)</Label>
              <Input
                id="game-image-url"
                type="url"
                placeholder="https://shared.fastly.steamstatic.com/..."
                value={gameImageUrl}
                onChange={(e) => setGameImageUrl(e.target.value)}
              />
              {gameImageUrl.trim() && (
                <div className="mt-2 overflow-hidden rounded-md border border-slate-200 bg-slate-100">
                  <img
                    src={gameImageUrl.trim()}
                    alt="미리보기"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none'
                    }}
                    className="h-32 w-full object-cover"
                  />
                </div>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="game-description">게임 설명 (선택)</Label>
              <Textarea
                id="game-description"
                placeholder="게임에 대한 간단한 설명을 입력해 주세요."
                rows={3}
                value={gameDescription}
                onChange={(e) => setGameDescription(e.target.value)}
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsGameDialogOpen(false)}
                disabled={createGameMutation.isPending}
              >
                취소
              </Button>
              <Button type="submit" disabled={createGameMutation.isPending}>
                {createGameMutation.isPending && (
                  <Loader2 className="mr-1.5 size-4 animate-spin" />
                )}
                등록하기
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* 공용 게임 삭제 확인 다이얼로그 (관리자 전용) */}
      <Dialog
        open={isDeleteGameDialogOpen}
        onOpenChange={setIsDeleteGameDialogOpen}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>공용 게임을 삭제할까요?</DialogTitle>
            <DialogDescription>
              {selectedGame
                ? `"${selectedGame.title}" 게임을 카탈로그에서 영구 삭제합니다. 이 작업은 되돌릴 수 없습니다.`
                : '선택한 게임을 카탈로그에서 삭제합니다.'}
            </DialogDescription>
          </DialogHeader>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsDeleteGameDialogOpen(false)}
              disabled={deleteGameMutation.isPending}
            >
              취소
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleDeleteGame}
              disabled={deleteGameMutation.isPending}
            >
              {deleteGameMutation.isPending && (
                <Loader2 className="mr-1.5 size-4 animate-spin" />
              )}
              삭제하기
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 새 공용 업적 등록 다이얼로그 */}
      <Dialog
        open={isAchievementDialogOpen}
        onOpenChange={setIsAchievementDialogOpen}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>새 공용 업적 등록</DialogTitle>
            <DialogDescription>
              {selectedGame
                ? `"${selectedGame.title}" 게임의 새 공용 업적을 추가합니다.`
                : '새 공용 업적을 추가합니다.'}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateAchievement} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="achievement-title">업적명 *</Label>
              <Input
                id="achievement-title"
                placeholder="예: 엘데의 왕"
                value={achievementTitle}
                onChange={(e) => setAchievementTitle(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="achievement-tier">등급 (Tier)</Label>
              <Select
                value={achievementTier}
                onValueChange={(value) => {
                  if (value !== null) setAchievementTier(value)
                }}
              >
                <SelectTrigger id="achievement-tier" className="w-full">
                  <SelectValue>{achievementTier}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {ACHIEVEMENT_TIER_OPTIONS.map((tier) => (
                    <SelectItem key={tier} value={tier}>
                      {tier}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="achievement-condition">공식 달성 조건 *</Label>
              <Textarea
                id="achievement-condition"
                placeholder="예: 엘데의 왕 엔딩에 도달했다."
                rows={3}
                value={achievementCondition}
                onChange={(e) => setAchievementCondition(e.target.value)}
                required
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsAchievementDialogOpen(false)}
                disabled={createAchievementMutation.isPending}
              >
                취소
              </Button>
              <Button
                type="submit"
                disabled={createAchievementMutation.isPending}
              >
                {createAchievementMutation.isPending && (
                  <Loader2 className="mr-1.5 size-4 animate-spin" />
                )}
                등록하기
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}