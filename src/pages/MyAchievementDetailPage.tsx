import { type FormEvent, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import {
  ArrowLeft,
  Award,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  Loader2,
  Pencil,
  PlaySquare,
  Save,
  Trash2,
} from 'lucide-react'
import { toast } from 'sonner'
import { getApiErrorMessage } from '@/api/axiosInstance'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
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
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { Textarea } from '@/components/ui/textarea'
import { useGames } from '@/hooks/useGames'
import {
  useDeleteMyAchievement,
  useMyAchievement,
  useUpdateMyAchievement,
} from '@/hooks/useUserAchievements'
import {
  ACHIEVEMENT_STATUS_OPTIONS,
  buildYoutubeGuideUrl,
  formatDateTime,
  getStatusBadgeClass,
  getStatusLabel,
  getTierBadgeClass,
} from '@/lib/achievementHelpers'
import type { AchievementStatus } from '@/types/api'

export function MyAchievementDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const {
    data: item,
    isLoading,
    isError,
    error,
  } = useMyAchievement(id)

  const { data: games = [] } = useGames()
  const game = useMemo(
    () =>
      games.find(
        (g) =>
          g.id === item?.gameId ||
          g.title.trim().toLowerCase() === item?.gameTitle?.trim().toLowerCase(),
      ) ?? null,
    [games, item?.gameId, item?.gameTitle],
  )

  const updateMutation = useUpdateMyAchievement()
  const deleteMutation = useDeleteMyAchievement()

  const [isEditing, setIsEditing] = useState(false)
  const [editStatus, setEditStatus] = useState<AchievementStatus>('IN_PROGRESS')
  const [editMemo, setEditMemo] = useState('')
  const [formError, setFormError] = useState<string | null>(null)

  function handleEnterEdit() {
    if (!item) return
    setEditStatus(item.status)
    setEditMemo(item.memo)
    setFormError(null)
    setIsEditing(true)
  }

  function handleCancelEdit() {
    setFormError(null)
    setIsEditing(false)
  }

  async function handleUpdate(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!id) return
    setFormError(null)

    const trimmedMemo = editMemo.trim()
    if (trimmedMemo.length < 1) {
      const msg = '공략 또는 소감 메모를 1자 이상 입력해 주세요.'
      setFormError(msg)
      toast.error(msg)
      return
    }

    try {
      await updateMutation.mutateAsync({
        id,
        data: {
          status: editStatus,
          memo: trimmedMemo,
        },
      })
      toast.success('업적 기록이 수정되었습니다.')
      setIsEditing(false)
    } catch (err) {
      const msg = getApiErrorMessage(err, '업적 기록 수정에 실패했습니다.')
      setFormError(msg)
      toast.error(msg)
    }
  }

  async function handleDelete() {
    if (!id) return
    try {
      await deleteMutation.mutateAsync(id)
      toast.success('업적 기록이 삭제되었습니다.')
      navigate('/', { replace: true })
    } catch (err) {
      toast.error(getApiErrorMessage(err, '업적 기록 삭제에 실패했습니다.'))
    }
  }

  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <Skeleton className="h-8 w-36" />
        <Card className="border-slate-200 bg-white">
          <CardHeader className="space-y-3">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-7 w-2/3" />
            <div className="flex gap-2">
              <Skeleton className="h-6 w-20 rounded-full" />
              <Skeleton className="h-6 w-20 rounded-full" />
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-32 w-full" />
          </CardContent>
        </Card>
      </div>
    )
  }

  if (isError || !item) {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate('/')}
          className="-ml-2 gap-1.5 text-slate-600"
        >
          <ArrowLeft className="size-4" />
          <span>내 업적 목록으로</span>
        </Button>

        <Card className="border-red-200 bg-white">
          <CardContent className="flex flex-col items-center justify-center gap-4 py-14 text-center">
            <p className="text-sm font-medium text-red-700">
              {getApiErrorMessage(
                error,
                '업적 기록 정보를 불러올 수 없습니다.',
              )}
            </p>
            <Button variant="outline" onClick={() => navigate('/')}>
              대시보드로 돌아가기
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  const youtubeSearchUrl = buildYoutubeGuideUrl(
    item.gameTitle,
    item.achievementTitle,
  )

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* 상단 내비게이션 & 액션 */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate('/')}
          className="-ml-2 gap-1.5 text-slate-600"
        >
          <ArrowLeft className="size-4" />
          <span>내 업적 목록으로</span>
        </Button>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href={youtubeSearchUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border border-red-200 bg-red-600 px-3 text-sm font-medium text-white shadow-xs transition-colors hover:bg-red-700"
          >
            <PlaySquare className="size-4" />
            <span>유튜브 공략 검색</span>
            <ExternalLink className="size-3.5 opacity-80" />
          </a>

          {!isEditing && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleEnterEdit}
              className="gap-1.5"
            >
              <Pencil className="size-3.5" />
              <span>수정</span>
            </Button>
          )}

          <AlertDialog>
            <AlertDialogTrigger
              render={
                <Button
                  variant="destructive"
                  size="sm"
                  disabled={deleteMutation.isPending}
                  className="gap-1.5"
                />
              }
            >
              <Trash2 className="size-3.5" />
              <span>삭제</span>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>업적 기록을 삭제할까요?</AlertDialogTitle>
                <AlertDialogDescription>
                  &ldquo;{item.achievementTitle}&rdquo;에 작성한 개인 진행 상태와
                  공략 메모가 영구적으로 삭제됩니다. 공용 게임 카탈로그의 업적은
                  유지됩니다.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel disabled={deleteMutation.isPending}>
                  취소
                </AlertDialogCancel>
                <AlertDialogAction
                  variant="destructive"
                  onClick={handleDelete}
                  disabled={deleteMutation.isPending}
                >
                  {deleteMutation.isPending && (
                    <Loader2 className="mr-1.5 size-4 animate-spin" />
                  )}
                  삭제하기
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      {/* 메인 상세 카드 */}
      <Card className="border-slate-200 bg-white shadow-xs">
        <CardHeader className="space-y-3">
          {game?.imageUrl && (
            <div className="mb-1 overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
              <img
                src={game.imageUrl}
                alt={game.title}
                onError={(e) => {
                  e.currentTarget.style.display = 'none'
                }}
                className="h-52 w-full object-cover"
              />
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardDescription className="text-sm font-medium text-slate-600">
              {item.gameTitle}
            </CardDescription>

            <div className="flex flex-wrap items-center gap-2">
              <Badge
                variant="outline"
                className={getTierBadgeClass(item.tier)}
              >
                <Award className="mr-1 size-3" />
                {item.tier}
              </Badge>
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
            </div>
          </div>

          <CardTitle className="text-2xl leading-tight text-slate-900">
            {item.achievementTitle}
          </CardTitle>
        </CardHeader>

        <Separator />

        <CardContent className="space-y-6 pt-6">
          {/* 공식 달성 조건 */}
          <section className="space-y-2">
            <h2 className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
              공식 달성 조건
            </h2>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-800">
              {item.conditionDesc}
            </div>
          </section>

          {/* 달성 일시 및 등록 일시 */}
          <section className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white p-3.5">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                <CheckCircle2 className="size-4" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">달성 일시</p>
                <p className="text-sm font-medium text-slate-900">
                  {item.achievedAt
                    ? formatDateTime(item.achievedAt)
                    : '아직 달성하지 않음'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white p-3.5">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                <Calendar className="size-4" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">기록 등록일</p>
                <p className="text-sm font-medium text-slate-900">
                  {formatDateTime(item.createdAt)}
                </p>
              </div>
            </div>
          </section>

          <Separator />

          {/* 조회 모드 vs 수정 모드 */}
          {isEditing ? (
            <form onSubmit={handleUpdate} className="space-y-4" noValidate>
              <div className="space-y-1.5">
                <Label htmlFor="edit-status">달성 상태</Label>
                <Select
                  value={editStatus}
                  onValueChange={(value) => {
                    if (value !== null)
                      setEditStatus(value as AchievementStatus)
                  }}
                  disabled={updateMutation.isPending}
                >
                  <SelectTrigger id="edit-status" className="w-full bg-white">
                    <SelectValue>{getStatusLabel(editStatus)}</SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {ACHIEVEMENT_STATUS_OPTIONS.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">
                  달성 상태를 &lsquo;달성완료&rsquo;로 저장하면 서버에서 달성
                  일시가 자동으로 기록됩니다.
                </p>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="edit-memo">공략 · 소감 메모 *</Label>
                <Textarea
                  id="edit-memo"
                  rows={6}
                  value={editMemo}
                  onChange={(e) => setEditMemo(e.target.value)}
                  disabled={updateMutation.isPending}
                  required
                />
              </div>

              {formError && (
                <div
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
                >
                  {formError}
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCancelEdit}
                  disabled={updateMutation.isPending}
                >
                  취소
                </Button>
                <Button
                  type="submit"
                  disabled={updateMutation.isPending}
                  className="gap-1.5"
                >
                  {updateMutation.isPending ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Save className="size-4" />
                  )}
                  <span>{updateMutation.isPending ? '저장 중...' : '변경 사항 저장'}</span>
                </Button>
              </div>
            </form>
          ) : (
            <section className="space-y-2">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                  내 공략 · 소감 메모
                </h2>
              </div>
              <div className="min-h-28 rounded-lg border border-slate-200 bg-white p-4 text-sm leading-relaxed whitespace-pre-wrap text-slate-800">
                {item.memo}
              </div>
            </section>
          )}
        </CardContent>
      </Card>
    </div>
  )
}