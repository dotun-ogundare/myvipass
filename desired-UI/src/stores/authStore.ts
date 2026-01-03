import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { User, AuthResponse } from '@/types'
import { UserStatus } from '@/types/enums'

interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean

  setAuth: (authData: AuthResponse) => void
  logout: () => void
  updateUser: (user: User) => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,

      setAuth: (authData: AuthResponse) => {
        const user: User = {
          id: authData.userId,
          email: authData.email,
          fullName: authData.fullName,
          role: authData.role,
          domainId: authData.domainId,
          domainName: authData.domainName,
          domainLogoUrl: authData.domainLogoUrl,
          domainType: authData.domainType,
          status: UserStatus.ACTIVE,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }

        localStorage.setItem('vipass_token', authData.token)
        localStorage.setItem('vipass_user', JSON.stringify(user))

        set({
          user,
          token: authData.token,
          isAuthenticated: true,
        })
      },

      logout: () => {
        localStorage.removeItem('vipass_token')
        localStorage.removeItem('vipass_user')
        localStorage.removeItem('vipass_refresh_token')

        set({
          user: null,
          token: null,
          isAuthenticated: false,
        })
      },

      updateUser: (user: User) => {
        localStorage.setItem('vipass_user', JSON.stringify(user))
        set({ user })
      },
    }),
    {
      name: 'vipass-auth',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
)
