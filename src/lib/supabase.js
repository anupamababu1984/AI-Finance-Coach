import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const missingSupabaseEnv = [
  !url && 'VITE_SUPABASE_URL',
  !anonKey && 'VITE_SUPABASE_ANON_KEY',
].filter(Boolean)

// Supabase reports a used or expired email link in the address (#error_description=...).
// Read it now, because the redirect to the login page drops it.
const linkMessage = new URLSearchParams(window.location.hash.slice(1)).get('error_description')
export const emailLinkError = linkMessage ? new Error(linkMessage) : null

// null only when the variables are missing, in which case main.jsx shows a setup message
// instead of rendering the app.
export const supabase = missingSupabaseEnv.length > 0 ? null : createClient(url, anonKey)
