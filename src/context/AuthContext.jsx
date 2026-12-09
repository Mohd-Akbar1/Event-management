import { createContext, useContext, useState } from 'react'
import { authService } from '@/services/authService'

const AuthContext = createContext(undefined)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => authService.getCurrentSession())

  const login = async (payload) => {
    const nextSession = await authService.login(payload)
    setSession(nextSession)
  }

  const register = async (payload) => {
    const nextSession = await authService.registerOrganization(payload)
    setSession(nextSession)
  }

  const updateProfile = async (updates) => {
    if (!session) return
    const nextSession = await authService.updateOrganizationProfile(
      session.organization.id,
      updates
    )
    setSession(nextSession)
  }

  const logout = () => {
    authService.logout()
    setSession(null)
  }

  return (
    <AuthContext.Provider
      value={{
        session,
        organization: session?.organization || null,
        isAuthenticated: Boolean(session),
        login,
        register,
        updateProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider')
  }
  return ctx
}
