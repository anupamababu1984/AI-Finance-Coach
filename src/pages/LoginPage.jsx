import { useState } from 'react'
import { Navigate, useLocation } from 'react-router'
import { Field } from '../components/Field.jsx'
import { ErrorNotice, Loading, Notice, Spinner } from '../components/Status.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { supabase } from '../lib/supabase.js'

export default function LoginPage() {
  const { user, loading, error: sessionError } = useAuth()
  const location = useLocation()
  const [mode, setMode] = useState('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)
  const [message, setMessage] = useState('')

  if (user) return <Navigate to={location.state?.from ?? '/plan'} replace />

  const isSignUp = mode === 'signup'

  async function handleSubmit(event) {
    event.preventDefault()
    setSubmitting(true)
    setError(null)
    setMessage('')

    const { data, error: authError } = isSignUp
      ? await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: window.location.origin },
        })
      : await supabase.auth.signInWithPassword({ email, password })

    setSubmitting(false)
    if (authError) {
      setError(authError)
    } else if (!data.session) {
      // Email confirmation is on. Supabase answers the same way for an address that already exists.
      setMessage(
        `Check ${email} for a confirmation link, then sign in. If nothing arrives, you may already have an account.`,
      )
      setMode('signin')
      setPassword('')
    }
  }

  function switchMode() {
    setMode(isSignUp ? 'signin' : 'signup')
    setError(null)
    setMessage('')
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center px-4 py-12">
      <p className="font-semibold text-teal-900">Finance Coach</p>
      <h1 className="mt-1 text-2xl font-semibold">{isSignUp ? 'Create your account' : 'Sign in'}</h1>

      {loading ? (
        <Loading>Checking your sign-in…</Loading>
      ) : (
        <>
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <Field label="Email">
              <input
                type="email"
                required
                autoComplete="email"
                className="input"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </Field>
            <Field label="Password" hint={isSignUp ? 'At least 6 characters.' : undefined}>
              <input
                type="password"
                required
                minLength={isSignUp ? 6 : undefined}
                autoComplete={isSignUp ? 'new-password' : 'current-password'}
                className="input"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </Field>
            {message && <Notice tone="success">{message}</Notice>}
            {!message && (error || sessionError) && <ErrorNotice error={error || sessionError} />}
            <button type="submit" disabled={submitting} className="btn btn-primary w-full">
              {submitting && <Spinner className="size-4" />}
              {isSignUp ? 'Sign up' : 'Sign in'}
            </button>
          </form>
          <p className="mt-6 text-sm text-slate-600">
            {isSignUp ? 'Already have an account?' : 'New here?'}{' '}
            <button type="button" onClick={switchMode} className="cursor-pointer font-medium text-teal-800 underline">
              {isSignUp ? 'Sign in' : 'Create an account'}
            </button>
          </p>
        </>
      )}
    </main>
  )
}
