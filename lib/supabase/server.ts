import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { cookies } from 'next/headers'

/**
 * Creates an async Supabase server client.
 * Must be awaited: `const supabase = await createClient()`
 * Compatible with Next.js 15 where `cookies()` returns a Promise.
 */
export async function createClient() {
  // Supabase Auth is optional now that data lives in Postgres. Without its env
  // vars, hand back a stand-in whose auth calls report "no user" instead of
  // throwing, so login and sign-up go straight to our own bcrypt flow.
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    const none = async () => ({ data: { user: null, session: null }, error: { message: 'Supabase Auth not configured' } })
    return {
      auth: {
        getUser: none, getSession: none, signInWithPassword: none, signUp: none,
        signOut: async () => ({ error: null }),
      },
    } as unknown as ReturnType<typeof createServerClient>
  }
  const cookieStore = await cookies()

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value
        },
        set(name: string, value: string, options: CookieOptions) {
          try { cookieStore.set({ name, value, ...options }) } catch {}
        },
        remove(name: string, options: CookieOptions) {
          try { cookieStore.set({ name, value: '', ...options }) } catch {}
        },
      },
    }
  )
}