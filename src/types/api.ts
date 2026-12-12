// ================= 인증 (Auth) =================
export interface AuthRequest {
  email: string
  password: string // 최소 6자 이상
}

export interface SupabaseTokenResponse {
  access_token: string
  refresh_token: string
  expires_in: number
  token_type: string
}

export interface RefreshTokenRequest {
  refreshToken: string
}

// ================= 공용 게임 (Games) =================
export interface GameResponse {
  id: string // uuid
  createdAt: string // ISO date-time
  title: string
  platform: string
  genre: string
  description: string
  imageUrl: string
}

export interface CreateGameRequest {
  title: string
  platform: string
  genre: string
  description?: string
  imageUrl?: string
}

export interface UpdateGameRequest {
  title: string
  platform: string
  genre: string
  description?: string
  imageUrl?: string
}

// ================= 공용 업적 (Achievements) =================
export type AchievementTier = 'Bronze' | 'Silver' | 'Gold' | 'Platinum' | string

export interface AchievementResponse {
  id: string // uuid
  createdAt: string // ISO date-time
  gameId: string // uuid
  gameTitle: string
  title: string
  conditionDesc: string
  tier: AchievementTier
}

export interface CreateAchievementRequest {
  title: string
  conditionDesc: string
  tier?: AchievementTier // 기본값 'Bronze'
}

// ================= 개인 업적 기록 (My Achievements) =================
export type AchievementStatus = 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED'

export interface UserAchievementResponse {
  id: string // uuid (개인 기록 PK)
  createdAt: string // ISO date-time
  userId: string // uuid
  gameId: string // uuid
  gameTitle: string
  achievementId: string // uuid (공용 업적 FK)
  achievementTitle: string
  conditionDesc: string
  tier: AchievementTier
  status: AchievementStatus
  memo: string
  achievedAt: string | null // ISO date-time | null
}

export interface CreateUserAchievementRequest {
  achievementId: string // uuid
  status: AchievementStatus // NOT_STARTED | IN_PROGRESS | COMPLETED
  memo: string // minLength: 1
}

export interface UpdateUserAchievementRequest {
  status: AchievementStatus
  memo: string // minLength: 1
}

// ================= 공통 에러 응답 =================
export interface ApiErrorResponse {
  message?: string
  error?: string
  detail?: string
  status?: number
}