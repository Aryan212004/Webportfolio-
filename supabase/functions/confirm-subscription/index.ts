import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } })

const KEY_ID = Deno.env.get('RAZORPAY_KEY_ID')!
const KEY_SECRET = Deno.env.get('RAZORPAY_KEY_SECRET')!

// Asks Razorpay (server to server) whether the customer really approved the payment, so nobody can
// unlock a portfolio by calling this function without paying. Then it activates and publishes.
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  try {
    const url = Deno.env.get('SUPABASE_URL')!
    const userClient = createClient(url, Deno.env.get('SUPABASE_ANON_KEY')!, {
      global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } },
    })
    const { data: { user } } = await userClient.auth.getUser()
    if (!user) return json({ error: 'You need to be logged in.' }, 401)

    const { portfolioId, subscriptionId } = await req.json()
    const admin = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)

    const { data: row } = await admin
      .from('subscriptions').select('*')
      .eq('razorpay_subscription_id', subscriptionId)
      .eq('user_id', user.id)
      .eq('portfolio_id', portfolioId)
      .maybeSingle()
    if (!row) return json({ error: 'Subscription not found.' }, 404)
    if (['cancelled', 'expired'].includes(row.status)) return json({ confirmed: false, status: row.status })

    const res = await fetch(`https://api.razorpay.com/v1/subscriptions/${subscriptionId}`, {
      headers: { Authorization: 'Basic ' + btoa(`${KEY_ID}:${KEY_SECRET}`) },
    })
    const rp = await res.json()
    if (!res.ok) {
      console.error('Razorpay fetch error', rp)
      return json({ error: rp?.error?.description || 'Could not check the payment.' }, 502)
    }

    // "authenticated" = approved, waiting for the trial to end. "active" = already charging.
    if (!['authenticated', 'active'].includes(rp.status)) return json({ confirmed: false, status: rp.status })

    const next = rp.status === 'active' || row.status === 'active' ? 'active' : 'trialing'
    const update: Record<string, unknown> = { status: next, updated_at: new Date().toISOString() }
    if (rp.current_end) update.current_period_end = new Date(rp.current_end * 1000).toISOString()
    await admin.from('subscriptions').update(update).eq('id', row.id)

    let published = false
    if (row.desired_username) {
      const { error } = await admin
        .from('portfolios')
        .update({ username: row.desired_username, is_published: true, updated_at: new Date().toISOString() })
        .eq('id', portfolioId)
      published = !error
      if (error) console.error('Publish after payment failed', error)
    }
    return json({ confirmed: true, status: next, published })
  } catch (e) {
    console.error(e)
    return json({ error: 'Something went wrong. Please try again.' }, 500)
  }
})