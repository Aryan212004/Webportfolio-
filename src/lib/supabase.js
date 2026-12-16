import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_KEY

// null when the .env.local values are missing, so the app can show a clear message instead of crashing.
// detectSessionInUrl lets the email-confirmation link sign the user in automatically.
export const supabase = url && key
  ? createClient(url, key, { auth: { detectSessionInUrl: true, flowType: 'implicit' } })
  : null
