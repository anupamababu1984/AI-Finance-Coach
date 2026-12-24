import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const missingSupabaseEnv = [
  !url && 'VITE_SUPABASE_URL',
  !anonKey && 'VITE_SUPABASE_ANON_KEY',
].filter(Boolean)

// null only when the variables are missing, in which case main.jsx shows a setup message
// instead of rendering the app.
export const supabase = missingSupabaseEnv.length > 0 ? null : createClient(url, anonKey)
