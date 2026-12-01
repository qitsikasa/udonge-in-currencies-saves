import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const envListo = Boolean(url && anonKey)

if (!envListo) {
  // eslint-disable-next-line no-console
  console.error('Faltan VITE_SUPABASE_URL o VITE_SUPABASE_ANON_KEY en web/.env.local')
}

// NUNCA usar service_role key aquí: el frontend solo tiene la anon key.
export const supabase = createClient(url || 'http://localhost', anonKey || 'placeholder', {
  auth: { persistSession: false, autoRefreshToken: false },
})
