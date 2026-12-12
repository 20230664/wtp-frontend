import { useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router'
import { useQueryClient } from '@tanstack/react-query'
import { Gamepad2, LogOut, Trophy, User } from 'lucide-react'
import { toast } from 'sonner'
import { authApi } from '@/api/authApi'
import { Button } from '@/components/ui/button'
import { useAuthStore } from '@/store/useAuthStore'

export function Layout() {
  const navigate = useNavigate()
  const location = useLocation()
  const queryClient = useQueryClient()
  const userEmail = useAuthStore((state) => state.userEmail)
  const clearAuth = useAuthStore((state) => state.clearAuth)
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  const isMyAchievementsActive =
    location.pathname === '/' ||
    location.pathname.startsWith('/my-achievements')

  async function handleLogout() {
    setIsLoggingOut(true)
    try {
      await authApi.logout()
    } catch {
      // 서버 로그아웃 실패/토큰 만료 시에도 클라이언트 세션은 안전하게 정리
    } finally {
      clearAuth()
      queryClient.clear()
      setIsLoggingOut(false)
      toast.success('로그아웃되었습니다.')
      navigate('/login', { replace: true })
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50/70 text-foreground">
      <header className="sticky top-0 z-40 border-b bg-white/95 backdrop-blur supports-backdrop-filter:bg-white/80">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-6">
            <Link
              to="/"
              className="flex items-center gap-2.5 font-semibold tracking-tight text-slate-900 transition-opacity hover:opacity-85"
            >
              <span className="flex size-8 items-center justify-center rounded-lg bg-slate-900 text-white">
                <Trophy className="size-4" />
              </span>
              <span className="hidden text-base sm:inline">
                Game Achievement Tracker
              </span>
              <span className="text-base sm:hidden">GAT</span>
            </Link>

            <nav className="flex items-center gap-1" aria-label="주요 메뉴">
              <Link
                to="/"
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                  isMyAchievementsActive
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Trophy className="size-4" />
                <span>내 업적</span>
              </Link>
              <NavLink
                to="/games"
                className={({ isActive }) =>
                  `inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`
                }
              >
                <Gamepad2 className="size-4" />
                <span>게임 카탈로그</span>
              </NavLink>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            {userEmail && (
              <div className="hidden items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700 md:flex">
                <User className="size-3.5 text-slate-500" />
                <span className="max-w-48 truncate">{userEmail}</span>
              </div>
            )}

            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="gap-1.5"
            >
              <LogOut className="size-3.5" />
              <span>{isLoggingOut ? '로그아웃 중...' : '로그아웃'}</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        <Outlet />
      </main>
    </div>
  )
}
