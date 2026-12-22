import { Link, useParams } from 'react-router'
import HhhScores from '../components/HhhScores.jsx'
import PlanFeedback from '../components/PlanFeedback.jsx'
import PlanSummary from '../components/PlanSummary.jsx'
import { ErrorNotice, Loading, Notice } from '../components/Status.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { getPlan } from '../lib/db.js'
import { useAsync } from '../lib/useAsync.js'

export default function HistoryPlanPage() {
  const { user } = useAuth()
  const { planId } = useParams()
  const { data: plan, error, loading, reload } = useAsync(() => getPlan(user.id, planId), [user.id, planId])

  return (
    <div className="space-y-6">
      <Link to="/history" className="text-sm font-medium text-teal-800 underline">
        Back to history
      </Link>
      {loading && <Loading>Loading plan…</Loading>}
      {error && <ErrorNotice title="Couldn't load this plan" error={error} onRetry={reload} />}
      {!loading && !error && !plan && <Notice>This plan doesn't exist or isn't yours.</Notice>}
      {plan && (
        <div className="space-y-10">
          <div>
            <PlanSummary plan={plan} title={`Plan version ${plan.version}`} />
          </div>
          <HhhScores plan={plan} />
          <PlanFeedback planId={plan.id} />
        </div>
      )}
    </div>
  )
}
