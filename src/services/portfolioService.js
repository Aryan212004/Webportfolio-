// All data access goes through this file. Portfolios and subscriptions are stored in Supabase.
// Payments run through Supabase Edge Functions that talk to Razorpay.
// Activity log and account details still live in localStorage (per browser) for now.
import { supabase } from '../lib/supabase'
import { cloneSample, uid } from '../data/sampleData'
import { FREE_PLAN_LIMITS, RESERVED_USERNAMES, USERNAME_RE } from '../config'
import { getTemplate } from '../templates/index.jsx'

const A_KEY = 'wp_activity'
const ACC_KEY = 'wp_account'
const ENTITLED = ['trialing', 'active', 'past_due']

/* ---------- local helpers (activity + account only) ---------- */

function read(key, fallback) {
  try {
    const v = JSON.parse(localStorage.getItem(key))
    return v ?? fallback
  } catch {
    return fallback
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    throw new Error('Browser storage is full. Please clear some browser data and try again.')
  }
}

function logActivity(text) {
  try {
    const list = read(A_KEY, [])
    list.unshift({ id: uid(), text, at: new Date().toISOString() })
    write(A_KEY, list.slice(0, 20))
  } catch { /* activity is a nice-to-have */ }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

/* ---------- supabase helpers ---------- */

function db() {
  if (!supabase) {
    throw new Error('Supabase is not set up. Add VITE_SUPABASE_URL and VITE_SUPABASE_KEY to .env.local and restart the dev server.')
  }
  return supabase
}

async function currentUserId() {
  const { data } = await db().auth.getSession()
  const id = data?.session?.user?.id
  if (!id) throw new Error('You need to be logged in.')
  return id
}

function fromRow(r) {
  return {
    id: r.id,
    title: r.title,
    templateId: r.template_id,
    username: r.username || '',
    isPublished: r.is_published,
    visits: r.visits || 0,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
    data: r.data,
  }
}

function fromSub(r) {
  return {
    id: r.id,
    portfolioId: r.portfolio_id,
    status: r.status,
    trialEndsAt: r.trial_ends_at,
    currentPeriodEnd: r.current_period_end,
    cancelAtPeriodEnd: r.cancel_at_period_end,
  }
}

function friendlyError(error, fallback) {
  if (!error) return null
  if (error.code === '23505') return new Error('That username is already taken.')
  if (error.code === 'PGRST116') return new Error('Portfolio not found.')
  return new Error(error.message || fallback)
}

// Calls a Supabase Edge Function and turns its JSON error into a normal Error.
async function callFunction(name, body) {
  const { data, error } = await db().functions.invoke(name, { body })
  if (error) {
    let msg = error.message
    try {
      const j = await error.context.json()
      if (j?.error) msg = j.error
    } catch { /* keep the default message */ }
    throw new Error(msg)
  }
  if (data?.error) throw new Error(data.error)
  return data
}

/* ---------- activity ---------- */

export async function listActivity() {
  return read(A_KEY, [])
}

/* ---------- portfolios ---------- */

export async function listPortfolios() {
  const userId = await currentUserId()
  const { data, error } = await db()
    .from('portfolios')
    .select('*')
    .eq('user_id', userId)
    .order('updated_at', { ascending: false })
  if (error) throw friendlyError(error, 'Could not load your portfolios.')
  return data.map(fromRow)
}

export async function getPortfolio(id) {
  const userId = await currentUserId()
  const { data, error } = await db()
    .from('portfolios')
    .select('*')
    .eq('id', id)
    .eq('user_id', userId)
    .maybeSingle()
  if (error) throw friendlyError(error, 'Could not load this portfolio.')
  return data ? fromRow(data) : null
}

// Public: works for anyone, logged in or not (RLS only exposes published rows).
export async function getPublishedByUsername(username) {
  const u = (username || '').trim().toLowerCase()
  if (!u) return null
  const { data, error } = await db()
    .from('portfolios')
    .select('*')
    .eq('username', u)
    .eq('is_published', true)
    .maybeSingle()
  if (error) return null
  return data ? fromRow(data) : null
}

export async function createPortfolio({ title, templateId }) {
  const userId = await currentUserId()

  const { count, error: countError } = await db()
    .from('portfolios')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', userId)
  if (countError) throw friendlyError(countError, 'Could not create the portfolio.')
  if ((count || 0) >= FREE_PLAN_LIMITS.portfolios) {
    throw new Error(`You can have up to ${FREE_PLAN_LIMITS.portfolios} portfolios. Delete one to create another.`)
  }

  const template = getTemplate(templateId)
  const data = cloneSample()
  data.theme.accent = template.defaultAccent

  const { data: row, error } = await db()
    .from('portfolios')
    .insert({
      user_id: userId,
      title: (title || '').trim() || 'My Portfolio',
      template_id: template.id,
      data,
    })
    .select()
    .single()
  if (error) throw friendlyError(error, 'Could not create the portfolio.')

  const portfolio = fromRow(row)
  logActivity(`Created “${portfolio.title}”`)
  return portfolio
}

export async function updatePortfolio(id, patch) {
  const row = { updated_at: new Date().toISOString() }
  if ('title' in patch) row.title = patch.title
  if ('templateId' in patch) row.template_id = patch.templateId
  if ('data' in patch) row.data = patch.data
  if ('username' in patch) row.username = patch.username ? patch.username : null
  if ('isPublished' in patch) row.is_published = patch.isPublished

  const { data, error } = await db()
    .from('portfolios')
    .update(row)
    .eq('id', id)
    .select()
    .single()
  if (error) throw friendlyError(error, 'Could not save your changes.')
  return fromRow(data)
}

export async function deletePortfolio(id) {
  const { data: target } = await db().from('portfolios').select('title').eq('id', id).maybeSingle()

  // Stop billing first. If this fails we do NOT delete, so the user is never charged for nothing.
  await callFunction('cancel-subscription', { portfolioId: id, immediate: true })

  const { error } = await db().from('portfolios').delete().eq('id', id)
  if (error) throw friendlyError(error, 'Could not delete the portfolio.')
  if (target) logActivity(`Deleted “${target.title}”`)
}

/* ---------- subscriptions ---------- */

// The portfolio's current paid or trial subscription, or null.
export async function getActiveSubscription(portfolioId) {
  const { data, error } = await db()
    .from('subscriptions')
    .select('*')
    .eq('portfolio_id', portfolioId)
    .in('status', ENTITLED)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle()
  if (error) throw friendlyError(error, 'Could not load subscription details.')
  return data ? fromSub(data) : null
}

// { [portfolioId]: subscription } for the logged-in user.
export async function listSubscriptions() {
  const { data, error } = await db().from('subscriptions').select('*').in('status', ENTITLED)
  if (error) throw friendlyError(error, 'Could not load subscription details.')
  const map = {}
  data.forEach((r) => { if (r.portfolio_id) map[r.portfolio_id] = fromSub(r) })
  return map
}

// True if this user has never had a real subscription (the server enforces this too).
export async function isTrialEligible() {
  const { count, error } = await db()
    .from('subscriptions')
    .select('id', { count: 'exact', head: true })
    .neq('status', 'created')
  if (error) return false
  return (count || 0) === 0
}

let razorpayScript
function loadRazorpay() {
  if (window.Razorpay) return Promise.resolve()
  if (!razorpayScript) {
    razorpayScript = new Promise((resolve, reject) => {
      const s = document.createElement('script')
      s.src = 'https://checkout.razorpay.com/v1/checkout.js'
      s.onload = resolve
      s.onerror = () => {
        razorpayScript = null
        reject(new Error('Could not load the payment window. Check your connection and try again.'))
      }
      document.body.appendChild(s)
    })
  }
  return razorpayScript
}

function openCheckout({ keyId, subscriptionId }) {
  return new Promise((resolve, reject) => {
    const rzp = new window.Razorpay({
      key: keyId,
      subscription_id: subscriptionId,
      name: 'Web Portfolio',
      description: 'Portfolio subscription',
      theme: { color: '#c8f542' },
      handler: (response) => resolve(response),
      modal: { ondismiss: () => reject(new Error('Payment window closed. You have not been charged.')) },
    })
    rzp.on('payment.failed', (r) => reject(new Error(r?.error?.description || 'The payment failed. Please try again.')))
    rzp.open()
  })
}

// Asks the server to verify the payment with Razorpay. Returns the subscription once it is confirmed.
async function confirmWithServer(portfolioId, subscriptionId, onStep) {
  onStep('Confirming your payment…')
  for (let i = 0; i < 15; i += 1) {
    try {
      const r = await callFunction('confirm-subscription', { portfolioId, subscriptionId })
      if (r?.confirmed) {
        const sub = await getActiveSubscription(portfolioId)
        if (sub) return sub
      }
    } catch { /* try again below */ }
    // The webhook may have confirmed it in the meantime.
    const sub = await getActiveSubscription(portfolioId).catch(() => null)
    if (sub) return sub
    await sleep(2000)
  }
  return null
}

// Starts the subscription, opens Razorpay Checkout, then confirms the payment and publishes.
export async function subscribeToPortfolio(portfolioId, username, onStep = () => {}) {
  // Recovery: an earlier payment may have been approved but never confirmed. Check it before charging again.
  const { data: pending } = await db()
    .from('subscriptions')
    .select('razorpay_subscription_id')
    .eq('portfolio_id', portfolioId)
    .eq('status', 'created')
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle()
  if (pending) {
    try {
      const r = await callFunction('confirm-subscription', { portfolioId, subscriptionId: pending.razorpay_subscription_id })
      if (r?.confirmed) {
        const sub = await getActiveSubscription(portfolioId)
        if (sub) return sub
      }
    } catch { /* not paid yet: fall through to a new payment */ }
  }

  onStep('Opening secure payment…')
  const info = await callFunction('create-subscription', { portfolioId, username })
  await loadRazorpay()
  await openCheckout({ keyId: info.keyId, subscriptionId: info.subscriptionId })

  const sub = await confirmWithServer(portfolioId, info.subscriptionId, onStep)
  if (!sub) throw new Error('Your payment is being confirmed. Wait a minute, then click Publish again. You will not be charged twice.')
  logActivity(info.trial ? 'Started a free trial' : 'Started a subscription')
  return sub
}

export async function cancelSubscription(portfolioId) {
  const result = await callFunction('cancel-subscription', { portfolioId })
  logActivity('Cancelled a subscription')
  return result
}

/* ---------- publishing ---------- */

export async function checkUsername(username, excludeId) {
  const u = (username || '').trim().toLowerCase()
  if (!USERNAME_RE.test(u)) {
    return { ok: false, msg: 'Use 3–30 letters, numbers or hyphens. Start and end with a letter or number.' }
  }
  if (RESERVED_USERNAMES.includes(u)) return { ok: false, msg: 'That name is reserved. Try another.' }

  const { data, error } = await db().rpc('username_available', { u, exclude_id: excludeId || null })
  if (error) return { ok: false, msg: 'Could not check that username. Please try again.' }
  if (!data) return { ok: false, msg: 'That username is already taken.' }
  return { ok: true, msg: 'Available' }
}

export async function publishPortfolio(id, username) {
  const u = (username || '').trim().toLowerCase()
  const check = await checkUsername(u, id)
  if (!check.ok) throw new Error(check.msg)

  const sub = await getActiveSubscription(id)
  if (!sub) throw new Error('Start your free trial to publish this portfolio.')

  const updated = await updatePortfolio(id, { username: u, isPublished: true })
  logActivity(`Published “${updated.title}” at ${u}`)
  return updated
}

export async function unpublishPortfolio(id) {
  const updated = await updatePortfolio(id, { isPublished: false })
  logActivity(`Unpublished “${updated.title}”`)
  return updated
}

export async function recordVisit(id) {
  const key = `wp_visit_${id}`
  try {
    if (sessionStorage.getItem(key)) return
    sessionStorage.setItem(key, '1')
  } catch { /* ignore */ }
  try {
    await db().rpc('increment_visits', { p_id: id })
  } catch { /* visit counting must never break the page */ }
}

/* ---------- account (local for now) ---------- */

export function getAccount() {
  return read(ACC_KEY, { name: '', email: '' })
}

export function saveAccount(account) {
  write(ACC_KEY, account)
}