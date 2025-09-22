// ✅ Reference: Supabase Next.js Quickstart + Clerk integration
// https://supabase.com/docs/guides/getting-started/quickstarts/nextjs
// https://supabase.com/docs/guides/auth/auth-clerk
import { createClient as createSupabaseClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL as string
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY as string

// Default client for non-authenticated operations
export const supabase = createSupabaseClient(supabaseUrl, supabaseAnonKey)

// Client factory for authenticated operations with Clerk
export function createClient() {
  return createSupabaseClient(supabaseUrl, supabaseAnonKey, {
    global: {
      // Custom headers for Clerk integration
      headers: {},
    },
  })
}