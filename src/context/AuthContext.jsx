import { createContext, useContext, useEffect, useState } from 'react'
import { emailLinkError, supabase } from '../lib/supabase.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(emailLinkError)

  useEffect(() => {
    // Subscribing also delivers the stored session as an INITIAL_SESSION event.
    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
      if (nextSession) setError(null)
      setLoading(false)
    })
    supabase.auth.getSession().then(({ error: sessionError }) => {
      if (sessionError) setError(sessionError)
      setLoading(false)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  const value = { session, user: session?.user ?? null, loading, error }
  return <AuthContext value={value}>{children}</AuthContext>
}

export function useAuth() {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth must be used inside AuthProvider')
  return value
}
