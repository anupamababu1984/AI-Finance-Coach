import { supabase } from './supabase.js'

export const POLL_INTERVAL_MS = 5_000
export const POLL_TIMEOUT_MS = 10 * 60_000
const WEBHOOK_TIMEOUT_MS = 30_000
export const POLL_REQUEST_TIMEOUT_MS = 15_000
const MAX_CONSECUTIVE_POLL_ERRORS = 3

const TEST_MODE_HINT =
  'If you are using an n8n test URL, open the workflow in n8n, click "Execute workflow" so it is listening, then try again. Otherwise check that the workflow is active.'

/**
 * Asks n8n to start generating a plan. Resolves once n8n has accepted the request;
 * the plan itself arrives later in the plans table (see waitForPlan).
 */
export async function requestPlan(userId, webhookUrl = import.meta.env.VITE_N8N_WEBHOOK_URL) {
  if (!webhookUrl) {
    throw new Error('VITE_N8N_WEBHOOK_URL is not set. Add it to .env and restart the dev server.')
  }

  let response
  let text
  try {
    response = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: userId }),
      signal: AbortSignal.timeout(WEBHOOK_TIMEOUT_MS),
    })
    text = await response.text()
  } catch (cause) {
    const reason =
      cause.name === 'TimeoutError'
        ? 'The plan generator did not reply within 30 seconds.'
        : "Couldn't reach the plan generator. n8n may be offline, or it may not allow requests from this site (CORS)."
    throw new Error(`${reason} ${TEST_MODE_HINT}`, { cause })
  }

  let body = null
  try {
    body = JSON.parse(text)
  } catch {
    // Not JSON; handled below.
  }

  // The workflow's own error, e.g. "no profile found".
  if (body?.status === 'error') {
    throw new Error(body.message || 'The plan generator reported an error without a message.')
  }
  // n8n's reply when no workflow is registered or listening at this URL.
  if (response.status === 404) {
    throw new Error(`The plan generator isn't listening. ${TEST_MODE_HINT}`)
  }
  if (!response.ok) {
    const detail = body?.message ? `: ${body.message}` : '.'
    throw new Error(`The plan generator returned an error (HTTP ${response.status})${detail}`)
  }
  if (body?.status !== 'processing') {
    throw new Error(
      `The plan generator sent an unexpected reply (HTTP ${response.status}). Check that the n8n workflow responds with status "processing".`,
    )
  }
}

async function findFinishedPlan(userId, startedAt, signal) {
  const { data, error } = await supabase
    .from('plans')
    .select('id, status, created_at')
    .eq('user_id', userId)
    .gt('created_at', startedAt)
    .in('status', ['active', 'failed'])
    .order('created_at', { ascending: false })
    .limit(1)
    .abortSignal(signal)
    .maybeSingle()
  if (error) throw error
  return data
}

/** Runs one poll, giving up on it if the database never answers, so a stalled request can't outlast the deadline. */
async function pollOnce(findPlan, userId, startedAt, signal) {
  const timeout = new AbortController()
  const timer = setTimeout(() => timeout.abort(), POLL_REQUEST_TIMEOUT_MS)
  try {
    return await findPlan(userId, startedAt, AbortSignal.any([signal, timeout.signal]))
  } catch (cause) {
    if (!timeout.signal.aborted || signal.aborted) throw cause
    throw new Error(
      'The database stopped replying while we waited for your plan. Check your internet connection, then look in History before trying again.',
      { cause },
    )
  } finally {
    clearTimeout(timer)
  }
}

function sleep(ms, signal) {
  return new Promise((resolve, reject) => {
    signal.throwIfAborted()
    const onAbort = () => {
      clearTimeout(timer)
      reject(signal.reason)
    }
    const timer = setTimeout(() => {
      signal.removeEventListener('abort', onAbort)
      resolve()
    }, ms)
    signal.addEventListener('abort', onAbort, { once: true })
  })
}

/**
 * Polls the plans table until a plan newer than startedAt (ISO string) is active or failed.
 * Resolves with that plan, or null after POLL_TIMEOUT_MS. Rejects with signal.reason on abort.
 */
export async function waitForPlan({ userId, startedAt, signal, findPlan = findFinishedPlan }) {
  const deadline = new Date(startedAt).getTime() + POLL_TIMEOUT_MS
  let consecutiveErrors = 0

  while (true) {
    try {
      const plan = await pollOnce(findPlan, userId, startedAt, signal)
      signal.throwIfAborted()
      if (plan) return plan
      consecutiveErrors = 0
    } catch (error) {
      signal.throwIfAborted()
      // One dropped request shouldn't end a wait of several minutes.
      consecutiveErrors += 1
      if (consecutiveErrors >= MAX_CONSECUTIVE_POLL_ERRORS) throw error
    }
    if (Date.now() + POLL_INTERVAL_MS > deadline) return null
    await sleep(POLL_INTERVAL_MS, signal)
  }
}
