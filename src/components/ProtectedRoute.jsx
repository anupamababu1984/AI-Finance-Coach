import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from '../context/AuthContext.jsx'
import { Loading } from './Status.jsx'

export default function ProtectedRoute() {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <main className="mx-auto max-w-4xl px-4">
        <Loading>Checking your sign-in…</Loading>
      </main>
    )
  }
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  // Remount every page if a different user signs in, so no state carries over.
  return <Outlet key={user.id} />
}
