import { Link } from 'react-router'
import HhhScores from '../components/HhhScores.jsx'
import PlanFeedback from '../components/PlanFeedback.jsx'
import PlanSummary from '../components/PlanSummary.jsx'
import { ErrorNotice, Loading } from '../components/Status.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { getLatestActivePlan } from '../lib/db.js'
import { useAsync } from '../lib/useAsync.js'

export default function PlanPage() {
  const { user } = useAuth()
  const { data: plan, error, loading, reload } = useAsync(() => getLatestActivePlan(user.id), [user.id])

  if (loading) return <Loading>Loading your plan…</Loading>
  if (error) return <ErrorNotice title="Couldn't load your plan" error={error} onRetry={reload} />
  if (!plan) {
    return (
      <div className="max-w-xl">
        <h1 className="text-2xl font-semibold">You don't have a plan yet</h1>
        <p className="mt-2 text-slate-700">Fill in your profile and goals, then generate your first plan.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link to="/profile" className="btn btn-primary">
            Fill in my profile
          </Link>
          <Link to="/generate" className="btn btn-secondary">
            Generate a plan
          </Link>
        </div>
      </div>
    )
  }
  return (
    <div className="space-y-10">
      <div>
        <PlanSummary plan={plan} title="Your current plan" />
      </div>
      <HhhScores plan={plan} />
      <PlanFeedback planId={plan.id} allowNew />
    </div>
  )
}
