import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } })

const KEY_ID = Deno.env.get('RAZORPAY_KEY_ID')!
const KEY_SECRET = Deno.env.get('RAZORPAY_KEY_SECRET')!
const ENTITLED = ['trialing', 'active', 'past_due']

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  try {
    const url = Deno.env.get('SUPABASE_URL')!
    const userClient = createClient(url, Deno.env.get('SUPABASE_ANON_KEY')!, {
      global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } },
    })
    const { data: { user } } = await userClient.auth.getUser()
    if (!user) return json({ error: 'You need to be logged in.' }, 401)

    const { portfolioId, immediate } = await req.json()
    const admin = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)

    const { data: subs } = await admin
      .from('subscriptions').select('*')
      .eq('user_id', user.id).eq('portfolio_id', portfolioId).in('status', ENTITLED)
    if (!subs?.length) return json({ cancelled: 0 })

    for (const sub of subs) {
      // A trial (or an immediate request, e.g. deleting the portfolio) ends right now.
      // A paid month stays online until the period ends.
      const now = !!immediate || sub.status === 'trialing'
      const res = await fetch(`https://api.razorpay.com/v1/subscriptions/${sub.razorpay_subscription_id}/cancel`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Basic ' + btoa(`${KEY_ID}:${KEY_SECRET}`) },
        body: JSON.stringify({ cancel_at_cycle_end: now ? 0 : 1 }),
      })
      if (!res.ok) {
        const rp = await res.json().catch(() => ({}))
        console.error('Razorpay cancel error', rp)
        return json({ error: rp?.error?.description || 'Could not cancel the subscription.' }, 502)
      }
      if (now) {
        await admin.from('subscriptions')
          .update({ status: 'cancelled', updated_at: new Date().toISOString() }).eq('id', sub.id)
        await admin.from('portfolios').update({ is_published: false }).eq('id', portfolioId)
      } else {
        await admin.from('subscriptions')
          .update({ cancel_at_period_end: true, updated_at: new Date().toISOString() }).eq('id', sub.id)
      }
    }
    return json({ cancelled: subs.length })
  } catch (e) {
    console.error(e)
    return json({ error: 'Something went wrong. Please try again.' }, 500)
  }
})