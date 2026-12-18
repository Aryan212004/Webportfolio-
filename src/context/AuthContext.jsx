import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { supabase } from '../lib/supabase'
import { login, loginWithGoogle, logout, mapUser, register } from '../services/authService'
import { saveAccount } from '../services/portfolioService'

const AuthContext = createContext(null)

export const useAuth = () => useContext(AuthContext)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!supabase) {
      setLoading(false)
      return undefined
    }
    let active = true
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return
      setUser(mapUser(data.session?.user))
      setLoading(false)
    })
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(mapUser(session?.user))
    })
    return () => {
      active = false
      sub.subscription.unsubscribe()
    }
  }, [])

  // Keep the dashboard's name/email display in sync with the signed-in user.
  useEffect(() => {
    if (!user) return
    try { saveAccount({ name: user.name, email: user.email }) } catch { /* ignore */ }
  }, [user])

  const value = useMemo(() => ({
    user,
    loading,
    configured: !!supabase,
    signUp: async (form) => {
      const result = await register(form)
      if (result.user) setUser(result.user)
      return result
    },
    signIn: async (form) => {
      const u = await login(form)
      setUser(u)
      return u
    },
    signInWithGoogle: () => loginWithGoogle(),
    signOut: async () => {
      await logout()
      setUser(null)
    },
  }), [user, loading])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}