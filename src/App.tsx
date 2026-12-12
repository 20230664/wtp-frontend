import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Layout } from '@/components/Layout'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import { Toaster } from '@/components/ui/sonner'
import { GameCatalogPage } from '@/pages/GameCatalogPage'
import { LoginPage } from '@/pages/LoginPage'
import { MyAchievementCreatePage } from '@/pages/MyAchievementCreatePage'
import { MyAchievementDetailPage } from '@/pages/MyAchievementDetailPage'
import { MyAchievementListPage } from '@/pages/MyAchievementListPage'
import { SignupPage } from '@/pages/SignupPage'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 1000 * 30,
      refetchOnWindowFocus: false,
    },
  },
})

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />

          <Route element={<ProtectedRoute />}>
            <Route element={<Layout />}>
              <Route path="/" element={<MyAchievementListPage />} />
              <Route path="/games" element={<GameCatalogPage />} />
              <Route
                path="/my-achievements/new"
                element={<MyAchievementCreatePage />}
              />
              <Route
                path="/my-achievements/:id"
                element={<MyAchievementDetailPage />}
              />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>

      <Toaster position="top-right" richColors closeButton />
    </QueryClientProvider>
  )
}

export default App
