import type { Database } from './database.types'
import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

export const isSupabaseConfigured = Boolean(url && key)

if (!isSupabaseConfigured) {
  console.warn('[tournue] VITE_SUPABASE_URL / VITE_SUPABASE_PUBLISHABLE_KEY missing – copy .env.example to .env.local')
}

/**
 * The only Supabase client in the browser. It uses the publishable key;
 * all authorisation is enforced by Row Level Security in the database.
 */
export const supabase = createClient<Database>(
  url || 'http://127.0.0.1:54321',
  key || 'missing-key',
  {
    auth: { flowType: 'pkce', detectSessionInUrl: true },
    realtime: { params: { eventsPerSecond: 20 } },
  },
)
