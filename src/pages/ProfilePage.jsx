import GoalsSection from '../components/GoalsSection.jsx'
import ProfileForm from '../components/ProfileForm.jsx'
import { ErrorNotice, Loading } from '../components/Status.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { getCurrentProfile, listActiveGoals } from '../lib/db.js'
import { useAsync } from '../lib/useAsync.js'

const PANEL = 'mt-4 rounded-lg border border-slate-200 bg-white p-5 sm:p-6'

export default function ProfilePage() {
  const { user } = useAuth()
  const profile = useAsync(() => getCurrentProfile(user.id), [user.id])
  const goals = useAsync(() => listActiveGoals(user.id), [user.id])

  return (
    <>
      <h1 className="text-2xl font-semibold">Profile and goals</h1>
      <p className="mt-2 text-slate-700">Your plan is built from these numbers.</p>

      <section className="mt-8">
        <h2 className="text-lg font-semibold">Financial profile</h2>
        <div className={PANEL}>
          {profile.loading && <Loading>Loading your profile…</Loading>}
          {profile.error && (
            <ErrorNotice title="Couldn't load your profile" error={profile.error} onRetry={profile.reload} />
          )}
          {!profile.loading && !profile.error && <ProfileForm profile={profile.data} />}
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-lg font-semibold">Goals</h2>
        <div className={PANEL}>
          {goals.loading && <Loading>Loading your goals…</Loading>}
          {goals.error && <ErrorNotice title="Couldn't load your goals" error={goals.error} onRetry={goals.reload} />}
          {goals.data && <GoalsSection initialGoals={goals.data} />}
        </div>
      </section>
    </>
  )
}
