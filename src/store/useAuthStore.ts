import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

interface AuthState {
  accessToken: string | null
  refreshToken: string | null
  userEmail: string | null
  setAuth: (params: {
    accessToken: string
    refreshToken: string
    userEmail?: string | null
  }) => void
  setTokens: (accessToken: string, refreshToken: string) => void
  clearAuth: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      accessToken: null,
      refreshToken: null,
      userEmail: null,
      setAuth: ({ accessToken, refreshToken, userEmail }) =>
        set((state) => ({
          accessToken,
          refreshToken,
          userEmail: userEmail !== undefined ? userEmail : state.userEmail,
        })),
      setTokens: (accessToken, refreshToken) =>
        set({
          accessToken,
          refreshToken,
        }),
      clearAuth: () =>
        set({
          accessToken: null,
          refreshToken: null,
          userEmail: null,
        }),
    }),
    {
      name: 'wtp-auth-storage',
      storage: createJSONStorage(() => sessionStorage),
    },
  ),
)
