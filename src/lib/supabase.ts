import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

export const isConfigured = Boolean(url && key)

// Fallback values keep the app from crashing before .env is filled in;
// the login page shows a setup message instead.
export const supabase = createClient(url ?? 'http://localhost', key ?? 'missing-key')
