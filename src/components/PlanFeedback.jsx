import { useState } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../context/AuthContext.jsx'
import { ALREADY_RATED, createFeedback, getFeedback } from '../lib/db.js'
import { formatDate } from '../lib/format.js'
import { useAsync } from '../lib/useAsync.js'
import { Field } from './Field.jsx'
import { ErrorNotice, Loading, Notice } from './Status.jsx'

const RATING_LABELS = { worked: 'This worked', did_not_work: 'This did not work' }

function SavedFeedback({ feedback }) {
  return (
    <div className="mt-3 rounded-lg border border-slate-200 bg-white px-4 py-3">
      <p className="font-medium">{RATING_LABELS[feedback.rating] ?? feedback.rating}</p>
      {feedback.comment && <p className="mt-1 whitespace-pre-line text-slate-700">{feedback.comment}</p>}
      <p className="mt-1 text-sm text-slate-500">{formatDate(feedback.created_at)}</p>
    </div>
  )
}

/** Shows saved feedback, or the form when there is none and allowNew is set. */
export default function PlanFeedback({ planId, allowNew = false }) {
  const { user } = useAuth()
  const { data, error, loading, reload } = useAsync(() => getFeedback(user.id, planId), [user.id, planId])
  const [submitted, setSubmitted] = useState(null)
  const [comment, setComment] = useState('')
  const [sending, setSending] = useState(null)
  const [submitError, setSubmitError] = useState(null)

  const feedback = submitted ?? data

  async function submit(rating) {
    setSending(rating)
    setSubmitError(null)
    try {
      setSubmitted(await createFeedback(user.id, planId, { rating, comment: comment.trim() }))
    } catch (cause) {
      setSubmitError(cause)
      // Rated in another tab: load what was saved there and show it read-only.
      if (cause.message === ALREADY_RATED) reload()
    } finally {
      setSending(null)
    }
  }

  return (
    <section>
      <h2 className="text-lg font-semibold">Your feedback</h2>
      {submitError && (
        <div className="mt-3">
          <ErrorNotice error={submitError} />
        </div>
      )}
      {submitted && (
        <div className="mt-3">
          <Notice tone="success">Thanks, your feedback is saved.</Notice>
        </div>
      )}
      {loading && <Loading>Loading feedback…</Loading>}
      {error && <ErrorNotice title="Couldn't load your feedback" error={error} onRetry={reload} />}
      {feedback && <SavedFeedback feedback={feedback} />}
      {feedback && allowNew && (
        <Link to="/generate" className="btn btn-primary mt-4">
          Generate an updated plan
        </Link>
      )}
      {!loading && !error && !feedback && !allowNew && (
        <p className="mt-2 text-sm text-slate-600">No feedback was given on this plan.</p>
      )}
      {!loading && !error && !feedback && allowNew && (
        <div className="mt-3 space-y-4">
          <Field label="Comment (optional)" hint="Add your comment first, then choose how the plan went.">
            <textarea
              rows={3}
              className="input"
              value={comment}
              disabled={Boolean(sending)}
              onChange={(event) => setComment(event.target.value)}
            />
          </Field>
          <div className="flex flex-wrap gap-3">
            {Object.entries(RATING_LABELS).map(([rating, label]) => (
              <button
                key={rating}
                type="button"
                onClick={() => submit(rating)}
                disabled={Boolean(sending)}
                className="btn btn-secondary"
              >
                {sending === rating ? 'Saving…' : label}
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}
