import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } })

const KEY_ID = Deno.env.get('RAZORPAY_KEY_ID')!
const KEY_SECRET = Deno.env.get('RAZORPAY_KEY_SECRET')!
const PLAN_ID_INR = Deno.env.get('RAZORPAY_PLAN_ID')!
const PLAN_ID_USD = Deno.env.get('RAZORPAY_PLAN_ID_USD') ?? ''
const TRIAL_DAYS = Number(Deno.env.get('TRIAL_DAYS') ?? '3')
const ENTITLED = ['trialing', 'active', 'past_due']

// Keep in sync with src/config.js
const USERNAME_RE = /^[a-z0-9][a-z0-9-]{1,28}[a-z0-9]$/
const RESERVED = [
  'www', 'app', 'api', 'admin', 'dashboard', 'login', 'register', 'signup',
  'mail', 'support', 'help', 'blog', 'static', 'assets', 'cdn', 'ftp', 'root',
  'about', 'pricing', 'templates', 'settings', 'account', 'preview', 'p',
]

const razorpayAuth = () => 'Basic ' + btoa(`${KEY_ID}:${KEY_SECRET}`)

// India (or unknown country) pays in INR. Everyone else pays in USD if a USD plan is set.
function pickPlan(req: Request) {
  const country = (req.headers.get('cf-ipcountry') ?? '').toUpperCase()
  const abroad = country !== '' && country !== 'IN'
  const plan = abroad && PLAN_ID_USD
    ? { planId: PLAN_ID_USD, currency: 'USD' }
    : { planId: PLAN_ID_INR, currency: 'INR' }

  console.log('plan-pick', { country, currency: plan.currency, planId: plan.planId })
  return plan
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  try {
    if (!KEY_ID || !KEY_SECRET || !PLAN_ID_INR) {
      console.error('Missing secrets', { KEY_ID: !!KEY_ID, KEY_SECRET: !!KEY_SECRET, PLAN_ID: !!PLAN_ID_INR })
      return json({ error: 'Payments are not configured yet. Please try again later.' }, 500)
    }

    const url = Deno.env.get('SUPABASE_URL')!
    const userClient = createClient(url, Deno.env.get('SUPABASE_ANON_KEY')!, {
      global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } },
    })
    const { data: { user } } = await userClient.auth.getUser()
    if (!user) return json({ error: 'You need to be logged in.' }, 401)

    const { portfolioId, username } = await req.json()
    const wanted = String(username ?? '').trim().toLowerCase()
    if (!USERNAME_RE.test(wanted) || RESERVED.includes(wanted)) {
      return json({ error: 'Choose a valid username.' }, 400)
    }

    // RLS guarantees this only finds the caller's own portfolio.
    const { data: portfolio } = await userClient.from('portfolios').select('id').eq('id', portfolioId).maybeSingle()
    if (!portfolio) return json({ error: 'Portfolio not found.' }, 404)

    const admin = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)

    // Check the username BEFORE taking any payment.
    const { data: free } = await admin.rpc('username_available', { u: wanted, exclude_id: portfolioId })
    if (!free) return json({ error: 'That username is already taken.' }, 409)

    const { data: existing } = await admin.from('subscriptions').select('status').eq('portfolio_id', portfolioId)
    if (existing?.some((s) => ENTITLED.includes(s.status))) {
      return json({ error: 'This portfolio already has an active subscription.' }, 409)
    }

    // Trial only for a user's first real subscription.
    const { count } = await admin
      .from('subscriptions').select('id', { count: 'exact', head: true })
      .eq('user_id', user.id).neq('status', 'created')
    const trial = (count ?? 0) === 0

    const { planId, currency } = pickPlan(req)

    // Make sure the plan ID really is in the currency we expect.
    const planRes = await fetch(`https://api.razorpay.com/v1/plans/${planId}`, {
      headers: { Authorization: razorpayAuth() },
    })
    const plan = await planRes.json()
    if (!planRes.ok || plan?.item?.currency !== currency) {
      console.error('Plan check failed', { planId, expected: currency, got: plan?.item?.currency, error: plan?.error })
      return json({ error: 'Payments are not configured correctly. Please try again later.' }, 500)
    }

    const body: Record<string, unknown> = {
      plan_id: planId,
      total_count: 120,
      quantity: 1,
      customer_notify: 1,
      notes: { portfolio_id: portfolioId, user_id: user.id, currency },
    }
    let trialEndsAt: string | null = null
    if (trial) {
      const startAt = Math.floor(Date.now() / 1000) + Math.round(TRIAL_DAYS * 86400)
      body.start_at = startAt
      trialEndsAt = new Date(startAt * 1000).toISOString()
    }

    const res = await fetch('https://api.razorpay.com/v1/subscriptions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: razorpayAuth() },
      body: JSON.stringify(body),
    })
    const rp = await res.json()
    if (!res.ok) {
      console.error('Razorpay error', rp)
      return json({ error: rp?.error?.description || 'Could not start the subscription.' }, 502)
    }

    const { error } = await admin.from('subscriptions').insert({
      user_id: user.id,
      portfolio_id: portfolioId,
      razorpay_subscription_id: rp.id,
      status: 'created',
      trial_ends_at: trialEndsAt,
      desired_username: wanted,
    })
    if (error) return json({ error: error.message }, 500)

    return json({ subscriptionId: rp.id, keyId: KEY_ID, trial, trialEndsAt, currency })
  } catch (e) {
    console.error(e)
    return json({ error: 'Something went wrong. Please try again.' }, 500)
  }
})