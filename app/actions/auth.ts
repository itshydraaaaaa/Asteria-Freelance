'use server'

import { revalidatePath } from 'next/cache'
import { cookies, headers } from 'next/headers'
import bcrypt from 'bcryptjs'
import { createClient as createSupabaseClient } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/server'
import { db } from '@/lib/db'
import { signSessionToken } from '@/lib/auth'
import { rateLimitByIp, checkAccountLockout, recordFailedLogin, resetFailedLogins } from '@/lib/rateLimit'

const ALLOWED_SIGNUP_ROLES = new Set(['CLIENT', 'FREELANCER'])
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

async function clientIp(): Promise<string> {
  try {
    const h = await headers()
    return (h.get('x-forwarded-for') || h.get('x-real-ip') || '0.0.0.0').split(',')[0].trim()
  } catch {
    return '0.0.0.0' // outside a request (tests, scripts)
  }
}

async function setSessionCookie(userId: string, role: string) {
  const token = signSessionToken(userId, role)
  const cookieStore = await cookies()
  cookieStore.set('auth_session_token', token, {
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
    sameSite: 'lax',
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
  })
}

function getAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (url && serviceKey && serviceKey !== 'your-service-role-key-here') {
    return createSupabaseClient(url, serviceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    })
  }
  return null
}

export async function login(formData: FormData) {
  const email = (formData.get('email') as string)?.trim().toLowerCase()
  const password = formData.get('password') as string

  if (!email || !password) {
    return { error: 'Email and password are required' }
  }

  const limited = await rateLimitByIp(await clientIp(), '/api/auth/login', { limit: 10, windowSecs: 60 })
  if (limited) return { error: 'Too many login attempts. Please wait a minute and try again.' }
  const lock = checkAccountLockout(email)
  if (lock.locked) return { error: `Too many failed attempts. Try again in ${lock.backoffSecs}s.` }

  // 1. Try Supabase Auth standard login
  try {
    const supabase = await createClient()
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (!authError && authData?.user) {
      const u = (await db.user.findUnique({ where: { id: authData.user.id } })) ||
                (await db.user.findUnique({ where: { email } }))

      if (u && (u.verifiedStatus === 'BANNED' || (u as any).status === 'BANNED')) {
        return { error: 'Your account has been suspended by an administrator. Please contact support.' }
      }

      const role = u?.role ?? authData.user.user_metadata?.role ?? 'CLIENT'
      await setSessionCookie(authData.user.id, role)
      resetFailedLogins(email)
      revalidatePath('/', 'layout')
      return { success: true, redirect: role === 'ADMIN' ? '/dashboard/admin' : '/dashboard' }
    }
  } catch (err) {
    console.error('Supabase signInWithPassword error:', err)
  }

  // 2. Fallback check against database User table (verifying hashed password)
  try {
    const dbUser = await db.user.findUnique({ where: { email }, withSecret: true })
    if (dbUser) {
      if (dbUser.verifiedStatus === 'BANNED' || (dbUser as any).status === 'BANNED') {
        return { error: 'Your account has been suspended by an administrator. Please contact support.' }
      }

      // Only bcrypt hashes are accepted. Legacy plaintext values are hashed by the
      // 20261208 security migration; anything else must go through password reset.
      const storedHash: string | undefined = (dbUser as any).password_hash || dbUser.password
      const passwordValid =
        !!storedHash && /^\$2[aby]\$/.test(storedHash) && (await bcrypt.compare(password, storedHash))

      if (!passwordValid) {
        recordFailedLogin(email)
        return { error: 'Invalid email or password.' }
      }

      await setSessionCookie(dbUser.id, dbUser.role)
      resetFailedLogins(email)
      revalidatePath('/', 'layout')
      return { success: true, redirect: dbUser.role === 'ADMIN' ? '/dashboard/admin' : '/dashboard' }
    }
  } catch (err) {
    console.error('Database login lookup error:', err)
  }

  recordFailedLogin(email)
  return { error: 'Invalid email or password.' }
}

export async function register(formData: FormData) {
  const email = (formData.get('email') as string)?.trim().toLowerCase()
  const password = formData.get('password') as string
  const name = (formData.get('name') as string)?.trim()
  const requestedRole = String(formData.get('role') || 'CLIENT').toUpperCase()

  if (!email || !password || !name) {
    return { error: 'All fields are required' }
  }

  // Never let the client choose ADMIN (or any unknown role).
  if (!ALLOWED_SIGNUP_ROLES.has(requestedRole)) {
    return { error: 'Invalid account type.' }
  }
  const role = requestedRole as 'CLIENT' | 'FREELANCER'

  if (!EMAIL_RE.test(email) || email.length > 254) {
    return { error: 'Please enter a valid email address.' }
  }
  if (name.length > 80) {
    return { error: 'Name is too long.' }
  }
  if (password.length < 8 || password.length > 128) {
    return { error: 'Password must be between 8 and 128 characters.' }
  }

  const limited = await rateLimitByIp(await clientIp(), '/api/auth/register', { limit: 5, windowSecs: 600 })
  if (limited) return { error: 'Too many sign-ups from this network. Please try again later.' }

  // 1. Check if user already exists in database
  const existingUser = await db.user.findUnique({ where: { email } })
  if (existingUser) {
    return { error: 'An account with this email address already exists. Please log in.' }
  }

  let createdUserId: string | null = null

  // 2. Create in auth.users via Admin API (auto-confirmed) or standard signUp
  const adminClient = getAdminClient()
  if (adminClient) {
    try {
      const { data: adminAuthUser, error: adminErr } = await adminClient.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { name, role },
      })
      if (!adminErr && adminAuthUser?.user?.id) {
        createdUserId = adminAuthUser.user.id
      } else if (adminErr) {
        console.warn('Admin createUser notice:', adminErr.message)
      }
    } catch (err: any) {
      console.warn('Admin createUser catch:', err.message)
    }
  }

  if (!createdUserId) {
    try {
      const supabase = await createClient()
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { name, role },
        },
      })
      if (!authError && authData?.user?.id) {
        createdUserId = authData.user.id
      }
    } catch (err: any) {
      console.warn('Standard signUp catch:', err.message)
    }
  }

  // 3. Hash password and insert into Supabase User database table
  try {
    const password_hash = await bcrypt.hash(password, 12)

    const newUser = await db.user.create({
      data: {
        id: createdUserId || undefined,
        email,
        name,
        role,
        password_hash,
        walletBalance: 0, // balances only ever change through the ledger

        verifiedStatus: 'UNSUBMITTED',
      } as any,
    })

    await setSessionCookie(newUser.id, newUser.role)

    revalidatePath('/', 'layout')
    return { success: true, redirect: '/dashboard' }
  } catch (dbErr: any) {
    console.error('db.user.create error:', dbErr)
    return { error: 'We could not create your account. Please try again.' }
  }
}

export async function logout() {
  try {
    const supabase = await createClient()
    await supabase.auth.signOut()
  } catch {}

  const cookieStore = await cookies()
  cookieStore.delete('auth_session_token')
  cookieStore.delete('demo_user_id')
  cookieStore.delete('demo_user_role')
  revalidatePath('/', 'layout')
  return { success: true }
}