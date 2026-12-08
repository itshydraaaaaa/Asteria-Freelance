import { createBrowserClient } from '@supabase/ssr'

/**
 * Browser Supabase client. If the public URL or anon key is missing (a local
 * run without .env, or a misconfigured deploy) the page must still render, so
 * we hand back a minimal stand-in whose auth calls resolve quietly instead of
 * throwing during render.
 */
export function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !key) {
    const noop = async () => ({ data: null, error: null })
    return {
      auth: {
        signOut: noop,
        getUser: async () => ({ data: { user: null }, error: null }),
        getSession: async () => ({ data: { session: null }, error: null }),
        onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
      },
    } as unknown as ReturnType<typeof createBrowserClient>
  }
  return createBrowserClient(url, key)
}
