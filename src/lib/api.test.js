import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('./supabase.js', () => ({ supabase: null }))
const { POLL_INTERVAL_MS, POLL_REQUEST_TIMEOUT_MS, POLL_TIMEOUT_MS, requestPlan, waitForPlan } = await import('./api.js')

const URL = 'https://n8n.test/webhook/plan'
const reply = (status, body) =>
  vi.stubGlobal('fetch', vi.fn(async () => new Response(typeof body === 'string' ? body : JSON.stringify(body), { status })))

afterEach(() => vi.unstubAllGlobals())

describe('requestPlan', () => {
  it('posts the user id and accepts a processing reply', async () => {
    reply(202, { status: 'processing', user_id: 'u1' })
    await requestPlan('u1', URL)
    const [url, options] = fetch.mock.calls[0]
    expect(url).toBe(URL)
    expect(options.method).toBe('POST')
    expect(JSON.parse(options.body)).toEqual({ user_id: 'u1' })
  })

  it("shows the workflow's own error message", async () => {
    reply(404, { status: 'error', message: 'No financial profile found' })
    await expect(requestPlan('u1', URL)).rejects.toThrow('No financial profile found')
  })

  it('explains test mode when the webhook is not registered', async () => {
    reply(404, { code: 404, message: 'The requested webhook "POST plan" is not registered.' })
    await expect(requestPlan('u1', URL)).rejects.toThrow(/isn't listening.*Execute workflow/)
  })

  it('explains network failures, server errors, odd replies and a missing URL', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => { throw new TypeError('Failed to fetch') }))
    await expect(requestPlan('u1', URL)).rejects.toThrow("Couldn't reach the plan generator")
    reply(500, { message: 'Error in workflow' })
    await expect(requestPlan('u1', URL)).rejects.toThrow('HTTP 500): Error in workflow')
    reply(200, '<html></html>')
    await expect(requestPlan('u1', URL)).rejects.toThrow('unexpected reply')
    await expect(requestPlan('u1', '')).rejects.toThrow('VITE_N8N_WEBHOOK_URL')
  })
})

describe('waitForPlan', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  const start = (findPlan, signal = new AbortController().signal) =>
    waitForPlan({ userId: 'u1', startedAt: new Date().toISOString(), signal, findPlan })

  it('polls every 5 seconds until a plan appears', async () => {
    const plan = { id: 'p1', status: 'active' }
    const findPlan = vi.fn().mockResolvedValueOnce(null).mockResolvedValueOnce(null).mockResolvedValue(plan)
    const result = start(findPlan)
    await vi.advanceTimersByTimeAsync(POLL_INTERVAL_MS * 2 - 1)
    expect(findPlan).toHaveBeenCalledTimes(2)
    await vi.advanceTimersByTimeAsync(1)
    expect(await result).toBe(plan)
  })

  it('gives up after 10 minutes', async () => {
    const findPlan = vi.fn().mockResolvedValue(null)
    const result = start(findPlan)
    await vi.advanceTimersByTimeAsync(POLL_TIMEOUT_MS)
    expect(await result).toBeNull()
    const calls = findPlan.mock.calls.length
    await vi.advanceTimersByTimeAsync(POLL_INTERVAL_MS * 5)
    expect(findPlan).toHaveBeenCalledTimes(calls)
  })

  it('survives one failed poll but reports three in a row', async () => {
    const plan = { id: 'p1', status: 'failed' }
    const flaky = start(vi.fn().mockRejectedValueOnce(new Error('blip')).mockResolvedValue(plan))
    await vi.advanceTimersByTimeAsync(POLL_INTERVAL_MS)
    expect(await flaky).toBe(plan)

    const down = start(vi.fn().mockRejectedValue(new Error('down')))
    const assertion = expect(down).rejects.toThrow('down')
    await vi.advanceTimersByTimeAsync(POLL_INTERVAL_MS * 2)
    await assertion
  })

  it('reports a database that never answers instead of waiting forever', async () => {
    const stalled = (_userId, _startedAt, signal) =>
      new Promise((_resolve, reject) => signal.addEventListener('abort', () => reject(signal.reason)))
    const assertion = expect(start(vi.fn(stalled))).rejects.toThrow('stopped replying')
    await vi.advanceTimersByTimeAsync((POLL_REQUEST_TIMEOUT_MS + POLL_INTERVAL_MS) * 3)
    await assertion
  })

  it('stops when aborted', async () => {
    const controller = new AbortController()
    const findPlan = vi.fn().mockResolvedValue(null)
    const assertion = expect(start(findPlan, controller.signal)).rejects.toThrow()
    await vi.advanceTimersByTimeAsync(1)
    controller.abort()
    await assertion
    await vi.advanceTimersByTimeAsync(POLL_INTERVAL_MS * 3)
    expect(findPlan).toHaveBeenCalledTimes(1)
  })
})
