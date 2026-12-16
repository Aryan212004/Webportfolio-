// All data access goes through this file. Portfolios are stored in Supabase (Postgres) so that
// published pages work in every browser and on every device. The exported function names and the
// shape of the portfolio objects are unchanged, so the pages don't need to change.
// Activity log and account details still live in localStorage (per browser) for now.
import { supabase } from '../lib/supabase'
import { cloneSample, uid } from '../data/sampleData'
import { FREE_PLAN_LIMITS, RESERVED_USERNAMES, USERNAME_RE } from '../config'
import { getTemplate } from '../templates/index.jsx'

const A_KEY = 'wp_activity'
const ACC_KEY = 'wp_account'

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

// Database row (snake_case) -> the object the app uses (camelCase).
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

function friendlyError(error, fallback) {
  if (!error) return null
  if (error.code === '23505') return new Error('That username is already taken.')
  if (error.code === 'PGRST116') return new Error('Portfolio not found.')
  return new Error(error.message || fallback)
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
    throw new Error(`The free plan allows ${FREE_PLAN_LIMITS.portfolios} portfolios. Delete one to create another.`)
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
  const { error } = await db().from('portfolios').delete().eq('id', id)
  if (error) throw friendlyError(error, 'Could not delete the portfolio.')
  if (target) logActivity(`Deleted “${target.title}”`)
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

  const userId = await currentUserId()
  const { count, error: countError } = await db()
    .from('portfolios')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', userId)
    .eq('is_published', true)
    .neq('id', id)
  if (countError) throw friendlyError(countError, 'Could not publish.')
  if ((count || 0) >= FREE_PLAN_LIMITS.published) {
    throw new Error('The free plan allows 1 published portfolio. Unpublish another one first.')
  }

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