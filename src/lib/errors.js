const NETWORK_ERROR = /failed to fetch|networkerror|load failed|fetch failed/i

/** Turns a Supabase or fetch error into a sentence that can be shown to the user. */
export function describeError(error) {
  const message = error?.message || String(error || 'Unknown error')
  if (NETWORK_ERROR.test(message)) {
    return "Couldn't reach the database. Check your internet connection and that VITE_SUPABASE_URL is correct."
  }
  // Database codes (23505, PGRST116) help with debugging; auth codes only repeat the message.
  return /^[A-Z0-9]+$/.test(error?.code ?? '') ? `${message} (code ${error.code})` : message
}
