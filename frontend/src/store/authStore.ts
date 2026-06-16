import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { AuthResponse } from '@/types'

interface AuthState {
  token: string | null
  email: string | null
  fullName: string | null
  isAuthenticated: boolean
  login: (data: AuthResponse) => void
  logout: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      email: null,
      fullName: null,
      isAuthenticated: false,

      login: (data: AuthResponse) => {
        localStorage.setItem('token', data.token)
        set({
          token: data.token,
          email: data.email,
          fullName: data.fullName,
          isAuthenticated: true,
        })
      },

      logout: () => {
        localStorage.removeItem('token')
        set({ token: null, email: null, fullName: null, isAuthenticated: false })
      },
    }),
    { name: 'auth-storage' }
  )
)
