// Authentication through Supabase Auth. Passwords are hashed and sessions are managed by Supabase.
import { supabase } from '../lib/supabase'
import { trackSignUp } from '../analytics.js'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const NOT_CONFIGURED =
  'Supabase is not set up yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_KEY to .env.local and restart the dev server.'

// Full address of a page in this app, including the base path. BASE_URL is '/' in dev and on your
// own domain, and '/Webportfolio-/' on the github.io address. It always ends with a slash.
const appUrl = (path) => `${window.location.origin}${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`

// Google sign-up leaves the page, so it is tracked when the user comes back.
// A new account has a first sign-in time within a minute of its creation time.
function trackNewGoogleUser(user) {
  if (!user || user.app_metadata?.provider !== 'google') return
  const gap = Math.abs(new Date(user.last_sign_in_at) - new Date(user.created_at))
  if (!(gap < 60000)) return
  const key = `signup_tracked_${user.id}`
  try {
    if (localStorage.getItem(key)) return
    localStorage.setItem(key, '1')
  } catch {
    // Storage is blocked: still track the sign-up.
  }
  trackSignUp()
}

if (supabase) {
  supabase.auth.onAuthStateChange((_event, session) => trackNewGoogleUser(session?.user))
}

export function mapUser(u) {
  if (!u) return null
  return {
    id: u.id,
    email: u.email,
    name: u.user_metadata?.full_name || u.user_metadata?.name || '',
  }
}

export function validatePassword(password) {
  if (password.length < 8) return 'Use at least 8 characters.'
  if (!/[a-z]/.test(password) || !/[A-Z]/.test(password)) return 'Include both uppercase and lowercase letters.'
  if (!/\d/.test(password)) return 'Include at least one number.'
  return ''
}

// Returns { user, needsConfirmation }.
export async function register({ name, email, password, confirm }) {
  if (!supabase) throw new Error(NOT_CONFIGURED)
  const cleanName = (name || '').trim()
  const cleanEmail = (email || '').trim().toLowerCase()
  if (!cleanName) throw new Error('Enter your full name.')
  if (!EMAIL_RE.test(cleanEmail)) throw new Error('Enter a valid email address.')
  const pwError = validatePassword(password || '')
  if (pwError) throw new Error(pwError)
  if (password !== confirm) throw new Error('Passwords do not match.')

  const { data, error } = await supabase.auth.signUp({
    email: cleanEmail,
    password,
    options: {
      data: { full_name: cleanName },
      // Where the confirmation link sends the user. They arrive already signed in.
      emailRedirectTo: appUrl('welcome'),
    },
  })
  if (error) {
    if (/already registered/i.test(error.message)) throw new Error('An account with this email already exists. Log in instead.')
    if (/rate limit/i.test(error.message)) throw new Error('Too many attempts. Please wait a few minutes and try again.')
    throw new Error(error.message)
  }
  // With email confirmation on, an existing email comes back as a user with no identities.
  if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
    throw new Error('An account with this email already exists. Log in instead.')
  }
  if (!data.session) return { user: null, needsConfirmation: true }
  return { user: mapUser(data.user), needsConfirmation: false }
}

export async function login({ email, password }) {
  if (!supabase) throw new Error(NOT_CONFIGURED)
  const cleanEmail = (email || '').trim().toLowerCase()
  if (!EMAIL_RE.test(cleanEmail)) throw new Error('Enter a valid email address.')
  if (!password) throw new Error('Enter your password.')
  const { data, error } = await supabase.auth.signInWithPassword({ email: cleanEmail, password })
  if (error) {
    if (/not confirmed/i.test(error.message)) throw new Error('Please confirm your email first. Check your inbox for the link.')
    if (/invalid login/i.test(error.message)) throw new Error('Incorrect email or password.')
    throw new Error(error.message)
  }
  return mapUser(data.user)
}

// Same call for sign in and sign up: a new Google account creates the user, an existing one logs in.
// The browser leaves for Google and comes back to /dashboard already signed in.
export async function loginWithGoogle() {
  if (!supabase) throw new Error(NOT_CONFIGURED)
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: appUrl('dashboard'),
      queryParams: { prompt: 'select_account' },
    },
  })
  if (error) throw new Error(error.message)
}

// Sends the "reset your password" email. The link opens /reset-password with a short-lived session.
export async function requestPasswordReset(email) {
  if (!supabase) throw new Error(NOT_CONFIGURED)
  const cleanEmail = (email || '').trim().toLowerCase()
  if (!EMAIL_RE.test(cleanEmail)) throw new Error('Enter a valid email address.')
  const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
    redirectTo: appUrl('reset-password'),
  })
  if (error) {
    if (/rate limit|too many/i.test(error.message)) {
      throw new Error('Too many attempts. Please wait a few minutes and try again.')
    }
    throw new Error(error.message)
  }
}

// Saves the new password for the user signed in through the reset link.
export async function updatePassword({ password, confirm }) {
  if (!supabase) throw new Error(NOT_CONFIGURED)
  const pwError = validatePassword(password || '')
  if (pwError) throw new Error(pwError)
  if (password !== confirm) throw new Error('Passwords do not match.')
  const { error } = await supabase.auth.updateUser({ password })
  if (error) {
    if (/different from the old|same as the old/i.test(error.message)) {
      throw new Error('Choose a password you have not used before.')
    }
    if (/session|not authenticated|expired/i.test(error.message)) {
      throw new Error('Your reset link has expired. Please request a new one.')
    }
    throw new Error(error.message)
  }
}

export async function getCurrentSession() {
  if (!supabase) return null
  const { data } = await supabase.auth.getSession()
  return data.session
}

// Listens to Supabase auth events (e.g. PASSWORD_RECOVERY). Returns a function that stops listening.
export function onAuthEvent(callback) {
  if (!supabase) return () => {}
  const { data } = supabase.auth.onAuthStateChange((event, session) => callback(event, session))
  return () => data.subscription.unsubscribe()
}

export async function logout() {
  if (supabase) await supabase.auth.signOut()
}