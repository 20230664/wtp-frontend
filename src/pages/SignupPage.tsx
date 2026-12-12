import { type FormEvent, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'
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

export function SignupPage() {
  const navigate = useNavigate()
  const accessToken = useAuthStore((state) => state.accessToken)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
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

    if (password !== confirmPassword) {
      const msg = '비밀번호 확인이 일치하지 않습니다.'
      setErrorMessage(msg)
      toast.error(msg)
      return
    }

    setIsSubmitting(true)
    try {
      await authApi.signup({
        email: trimmedEmail,
        password,
      })

      toast.success('회원가입이 완료되었습니다. 로그인해 주세요.')
      navigate('/login', { replace: true })
    } catch (error) {
      const msg = getApiErrorMessage(
        error,
        '회원가입에 실패했습니다. 입력 정보를 다시 확인해 주세요.',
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
            새 계정을 만들고 업적 트래킹을 시작해 보세요
          </p>
        </div>

        <Card className="border-slate-200 bg-white shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">회원가입</CardTitle>
            <CardDescription>
              이메일과 6자 이상의 비밀번호를 입력해 주세요.
            </CardDescription>
          </CardHeader>

          <form onSubmit={handleSubmit} noValidate>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="signup-email">이메일</Label>
                <Input
                  id="signup-email"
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
                <Label htmlFor="signup-password">비밀번호</Label>
                <Input
                  id="signup-password"
                  type="password"
                  autoComplete="new-password"
                  placeholder="최소 6자 이상"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isSubmitting}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="signup-confirm-password">비밀번호 확인</Label>
                <Input
                  id="signup-confirm-password"
                  type="password"
                  autoComplete="new-password"
                  placeholder="비밀번호를 다시 입력"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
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
                {isSubmitting ? '가입 처리 중...' : '회원가입'}
              </Button>

              <p className="text-center text-sm text-muted-foreground">
                이미 계정이 있으신가요?{' '}
                <Link
                  to="/login"
                  className="font-medium text-slate-900 underline-offset-4 hover:underline"
                >
                  로그인
                </Link>
              </p>
            </CardFooter>
          </form>
        </Card>
      </div>
    </div>
  )
}
