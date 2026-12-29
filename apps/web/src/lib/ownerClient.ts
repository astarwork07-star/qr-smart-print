import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

/**
 * Separate from the anonymous customer client in api.ts.
 * Shop-owner sessions must persist across browser visits.
 * This client uses only the public anon/publishable key; never a service-role key.
 */
export const ownerClient = createClient(
  url ?? 'http://invalid.localhost',
  key ?? 'missing',
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  },
)

export const ownerConfigError =
  !url || !key
    ? "Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your hosting provider's build environment."
    : null
