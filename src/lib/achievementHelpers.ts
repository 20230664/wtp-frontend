import type { AchievementStatus, AchievementTier } from '@/types/api'

export const ACHIEVEMENT_STATUS_OPTIONS: Array<{
  value: AchievementStatus
  label: string
}> = [
  { value: 'NOT_STARTED', label: '미시작' },
  { value: 'IN_PROGRESS', label: '진행중' },
  { value: 'COMPLETED', label: '달성완료' },
]

export const ACHIEVEMENT_TIER_OPTIONS = [
  'Bronze',
  'Silver',
  'Gold',
  'Platinum',
] as const

export function getStatusLabel(status: AchievementStatus): string {
  switch (status) {
    case 'NOT_STARTED':
      return '미시작'
    case 'IN_PROGRESS':
      return '진행중'
    case 'COMPLETED':
      return '달성완료'
  }
}

export function getStatusBadgeClass(status: AchievementStatus): string {
  switch (status) {
    case 'NOT_STARTED':
      return 'border-slate-200 bg-slate-100 text-slate-700 hover:bg-slate-100'
    case 'IN_PROGRESS':
      return 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-50'
    case 'COMPLETED':
      return 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-50'
  }
}

export function getTierBadgeClass(tier: AchievementTier): string {
  switch (tier.toLowerCase()) {
    case 'bronze':
      return 'border-orange-200 bg-orange-50 text-orange-800 hover:bg-orange-50'
    case 'silver':
      return 'border-slate-300 bg-slate-100 text-slate-700 hover:bg-slate-100'
    case 'gold':
      return 'border-yellow-300 bg-yellow-50 text-yellow-800 hover:bg-yellow-50'
    case 'platinum':
      return 'border-sky-300 bg-sky-50 text-sky-800 hover:bg-sky-50'
    default:
      return 'border-zinc-200 bg-zinc-100 text-zinc-700 hover:bg-zinc-100'
  }
}

export function formatDateTime(isoString: string | null | undefined): string {
  if (!isoString) return '-'
  const date = new Date(isoString)
  if (Number.isNaN(date.getTime())) return isoString
  return new Intl.DateTimeFormat('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

export function buildYoutubeGuideUrl(
  gameTitle: string,
  achievementTitle: string,
): string {
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(
    `${gameTitle} ${achievementTitle} 업적 공략`,
  )}`
}
