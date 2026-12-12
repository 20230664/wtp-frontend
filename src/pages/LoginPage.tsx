import { type FormEvent, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router'
import { Loader2, Trophy } from 'lucide-react'
import { toast } from 'sonner'
import { authApi } from '@/api/authApi'
import { getApiErrorMessage } from '@/api/axiosInstance'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAuthStore } from '@/store/useAuthStore'

interface LocationState {
  from?: {
    pathname: string
    search?: string
  }
}

export function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const accessToken = useAuthStore((state) => state.accessToken)
  const setAuth = useAuthStore((state) => state.setAuth)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  if (accessToken) {
    return <Navigate to="/" replace />
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setErrorMessage(null)

    const trimmedEmail = email.trim()
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      const msg = '올바른 이메일 주소를 입력해 주세요.'
      setErrorMessage(msg)
      toast.error(msg)
      return
    }

    if (password.length < 6) {
      const msg = '비밀번호는 최소 6자 이상이어야 합니다.'
      setErrorMessage(msg)
      toast.error(msg)
      return
    }

    setIsSubmitting(true)
    try {
      const tokenResponse = await authApi.login({
        email: trimmedEmail,
        password,
      })

      setAuth({
        accessToken: tokenResponse.access_token,
        refreshToken: tokenResponse.refresh_token,
        userEmail: trimmedEmail,
      })

      toast.success('로그인되었습니다.')
      const state = location.state as LocationState | null
      const redirectTo = state?.from
        ? `${state.from.pathname}${state.from.search ?? ''}`
        : '/'
      navigate(redirectTo, { replace: true })
    } catch (error) {
      const msg = getApiErrorMessage(
        error,
        '로그인에 실패했습니다. 이메일과 비밀번호를 확인해 주세요.',
      )
      setErrorMessage(msg)
      toast.error(msg)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center space-y-2 text-center">
          <div className="flex size-12 items-center justify-center rounded-xl bg-slate-900 text-white shadow-sm">
            <Trophy className="size-6" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Game Achievement Tracker
          </h1>
          <p className="text-sm text-muted-foreground">
            게임 업적 달성 현황과 나만의 공략 메모를 한곳에서 관리하세요
          </p>
        </div>

        <Card className="border-slate-200 bg-white shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">로그인</CardTitle>
            <CardDescription>
              가입한 이메일과 비밀번호로 로그인해 주세요.
            </CardDescription>
          </CardHeader>

          <form onSubmit={handleSubmit} noValidate>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="login-email">이메일</Label>
                <Input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  placeholder="gamer@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={isSubmitting}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="login-password">비밀번호</Label>
                <Input
                  id="login-password"
                  type="password"
                  autoComplete="current-password"
                  placeholder="6자 이상 입력"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isSubmitting}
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

            <CardFooter className="mt-4 flex flex-col gap-3">
              <Button
                type="submit"
                className="w-full"
                size="lg"
                disabled={isSubmitting}
              >
                {isSubmitting && <Loader2 className="mr-1.5 size-4 animate-spin" />}
                {isSubmitting ? '로그인 중...' : '로그인'}
              </Button>

              <p className="text-center text-sm text-muted-foreground">
                계정이 없으신가요?{' '}
                <Link
                  to="/signup"
                  className="font-medium text-slate-900 underline-offset-4 hover:underline"
                >
                  회원가입
                </Link>
              </p>
            </CardFooter>
          </form>
        </Card>
      </div>
    </div>
  )
}
