import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { ErrorNotice, Notice, Spinner } from '../components/Status.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { POLL_TIMEOUT_MS, requestPlan, waitForPlan } from '../lib/api.js'

// The start time is kept for the browser tab, so leaving this page or refreshing it
// resumes the wait instead of losing track of a plan that is still being generated.
const storageKey = (userId) => `finance-coach:generating:${userId}`

function readPendingStart(userId) {
  const startedAt = sessionStorage.getItem(storageKey(userId))
  if (!startedAt) return null
  return Date.now() - new Date(startedAt).getTime() < POLL_TIMEOUT_MS ? startedAt : null
}

export default function GeneratePage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [sending, setSending] = useState(false)
  const [waitingSince, setWaitingSince] = useState(() => readPendingStart(user.id))
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!waitingSince) return
    const controller = new AbortController()

    function finish(message) {
      sessionStorage.removeItem(storageKey(user.id))
      setWaitingSince(null)
      if (message) setError(new Error(message))
    }

    waitForPlan({ userId: user.id, startedAt: waitingSince, signal: controller.signal }).then(
      (plan) => {
        if (!plan) {
          finish('This is taking longer than 10 minutes, so we stopped waiting. Your plan may still arrive: check History in a few minutes, or try again.')
        } else if (plan.status === 'failed') {
          finish("We couldn't generate a plan this time. Please try again.")
        } else {
          finish()
          navigate('/plan')
        }
      },
      (pollError) => {
        if (controller.signal.aborted) return
        finish()
        setError(pollError)
      },
    )
    return () => controller.abort()
  }, [waitingSince, user.id, navigate])

  async function handleGenerate() {
    setError(null)
    setSending(true)
    const startedAt = new Date().toISOString()
    try {
      await requestPlan(user.id)
      sessionStorage.setItem(storageKey(user.id), startedAt)
      setWaitingSince(startedAt)
    } catch (requestError) {
      setError(requestError)
    } finally {
      setSending(false)
    }
  }

  const busy = sending || Boolean(waitingSince)

  return (
    <div className="max-w-xl">
      <h1 className="text-2xl font-semibold">Generate a plan</h1>
      <p className="mt-2 text-slate-700">
        Your coach builds a plan from your current{' '}
        <Link to="/profile" className="font-medium text-teal-800 underline">
          profile and goals
        </Link>
        . Make sure they are up to date first.
      </p>

      <div className="mt-6 space-y-4">
        {error && <ErrorNotice error={error} />}
        {waitingSince && (
          <Notice>
            <span className="flex items-start gap-3">
              <Spinner className="mt-0.5 size-4" />
              <span>
                <strong className="font-medium">Generating your plan.</strong> This takes a few minutes. Your plan
                opens here when it is ready.
              </span>
            </span>
          </Notice>
        )}
        <button type="button" onClick={handleGenerate} disabled={busy} className="btn btn-primary">
          {sending ? 'Sending request…' : waitingSince ? 'Generating…' : 'Generate my plan'}
        </button>
      </div>
    </div>
  )
}
