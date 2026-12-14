import { createClient } from '@supabase/supabase-js'

// The club's Supabase project. The key is the public "publishable" key, meant to ship in
// the app; data is protected by the database's RLS rules. Env vars override these.
const url = (import.meta.env.VITE_SUPABASE_URL as string | undefined) || 'https://uvirufwwnxzaswkwvnbe.supabase.co'
const key = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) || 'sb_publishable_nYLRWNZi0EthuovUCZgeiQ_DJHwS9MQ'

export const isConfigured = Boolean(url && key)

// Fallback values keep the app from crashing before .env is filled in;
// the login page shows a setup message instead.
export const supabase = createClient(url ?? 'http://localhost', key ?? 'missing-key')
