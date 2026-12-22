import { useState } from 'react'
import { NavLink, Outlet } from 'react-router'
import { useAuth } from '../context/AuthContext.jsx'
import { supabase } from '../lib/supabase.js'
import { ErrorNotice } from './Status.jsx'

const LINKS = [
  ['/profile', 'Profile'],
  ['/generate', 'Generate'],
  ['/plan', 'Current plan'],
  ['/history', 'History'],
]

export default function Layout() {
  const { user } = useAuth()
  const [signingOut, setSigningOut] = useState(false)
  const [error, setError] = useState(null)

  async function signOut() {
    setSigningOut(true)
    setError(null)
    const { error: signOutError } = await supabase.auth.signOut({ scope: 'local' })
    // On success ProtectedRoute redirects to the login page.
    if (signOutError) {
      setError(signOutError)
      setSigningOut(false)
    }
  }

  return (
    <>
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center gap-x-6 px-4 sm:flex-nowrap">
          <span className="py-3 font-semibold whitespace-nowrap text-teal-900">Finance Coach</span>
          <nav
            aria-label="Main"
            className="order-last -mx-4 flex w-screen gap-5 overflow-x-auto px-4 sm:order-none sm:mx-0 sm:w-auto sm:flex-1 sm:px-0"
          >
            {LINKS.map(([to, label]) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `border-b-2 py-3 text-sm whitespace-nowrap ${
                    isActive
                      ? 'border-teal-800 font-medium text-teal-900'
                      : 'border-transparent text-slate-600 hover:text-slate-900'
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>
          <button
            type="button"
            onClick={signOut}
            disabled={signingOut}
            title={`Signed in as ${user.email}`}
            className="btn btn-quiet ml-auto whitespace-nowrap"
          >
            {signingOut ? 'Signing out…' : 'Sign out'}
          </button>
        </div>
      </header>
      <main className="mx-auto max-w-4xl px-4 py-8">
        {error && (
          <div className="mb-6">
            <ErrorNotice title="Couldn't sign you out" error={error} />
          </div>
        )}
        <Outlet />
      </main>
    </>
  )
}
