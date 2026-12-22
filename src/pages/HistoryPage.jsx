import { Link } from 'react-router'
import { ErrorNotice, Loading } from '../components/Status.jsx'
import StatusBadge from '../components/StatusBadge.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { listPlans } from '../lib/db.js'
import { formatDate } from '../lib/format.js'
import { useAsync } from '../lib/useAsync.js'

export default function HistoryPage() {
  const { user } = useAuth()
  const { data: plans, error, loading, reload } = useAsync(() => listPlans(user.id), [user.id])

  return (
    <>
      <h1 className="text-2xl font-semibold">Plan history</h1>
      {loading && <Loading>Loading your plans…</Loading>}
      {error && (
        <div className="mt-6">
          <ErrorNotice title="Couldn't load your plans" error={error} onRetry={reload} />
        </div>
      )}
      {plans?.length === 0 && (
        <p className="mt-2 text-slate-700">
          No plans yet.{' '}
          <Link to="/generate" className="font-medium text-teal-800 underline">
            Generate your first plan
          </Link>
          .
        </p>
      )}
      {plans?.length > 0 && (
        <ul className="mt-6 divide-y divide-slate-200 overflow-hidden rounded-lg border border-slate-200 bg-white">
          {plans.map((plan) => (
            <li key={plan.id}>
              <Link
                to={`/history/${plan.id}`}
                className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3 hover:bg-slate-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-teal-700"
              >
                <span className="font-medium">Version {plan.version}</span>
                <span className="text-sm text-slate-600">{formatDate(plan.created_at)}</span>
                <span className="ml-auto">
                  <StatusBadge status={plan.status} />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
