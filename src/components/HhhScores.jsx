import { getScores } from '../lib/db.js'
import { formatNumber } from '../lib/format.js'
import { useAsync } from '../lib/useAsync.js'
import { ErrorNotice, Loading } from './Status.jsx'

const SCORES = [
  ['helpful_score', 'Helpful'],
  ['honest_score', 'Honest'],
  ['harmless_score', 'Harmless'],
  ['overall_score', 'Overall'],
]

const JUST_CREATED_MS = 60_000
const RETRY_DELAY_MS = 2_000

// The workflow saves the scores moments after the plan, so a brand-new plan can be opened
// before its scores exist. Look a second time before saying there are none.
async function loadScores(plan) {
  const scores = await getScores(plan.id)
  if (scores || Date.now() - new Date(plan.created_at).getTime() > JUST_CREATED_MS) return scores
  await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS))
  return getScores(plan.id)
}

export default function HhhScores({ plan }) {
  const { data: scores, error, loading, reload } = useAsync(() => loadScores(plan), [plan.id])

  return (
    <section>
      <h2 className="text-lg font-semibold">Quality scores (out of 10)</h2>
      {loading && <Loading>Loading scores…</Loading>}
      {error && <ErrorNotice title="Couldn't load the scores" error={error} onRetry={reload} />}
      {!loading && !error && !scores && (
        <p className="mt-2 text-sm text-slate-600">
          No scores for this plan yet.{' '}
          <button type="button" onClick={reload} className="cursor-pointer font-medium text-teal-800 underline">
            Check again
          </button>
        </p>
      )}
      {scores && (
        <>
          <dl className="mt-3 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-slate-200 bg-slate-200 sm:grid-cols-4">
            {SCORES.map(([key, label]) => (
              <div key={key} className="bg-white px-4 py-3">
                <dt className="text-sm text-slate-600">{label}</dt>
                <dd className="text-xl font-semibold tabular-nums">{formatNumber(scores[key])}</dd>
              </div>
            ))}
          </dl>
          {scores.passed != null && (
            <p className="mt-3 text-sm text-slate-700">
              {scores.passed ? 'This plan passed the quality check.' : 'This plan did not pass the quality check.'}
            </p>
          )}
          {scores.reasoning && (
            <details className="mt-2 text-sm">
              <summary className="cursor-pointer font-medium text-teal-800">Why these scores</summary>
              <p className="mt-2 whitespace-pre-line text-slate-700">{scores.reasoning}</p>
            </details>
          )}
        </>
      )}
    </section>
  )
}
