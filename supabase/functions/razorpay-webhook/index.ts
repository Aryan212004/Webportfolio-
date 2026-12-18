import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const SECRET = Deno.env.get('RAZORPAY_WEBHOOK_SECRET')!
const enc = new TextEncoder()

const STATUS_FOR_EVENT: Record<string, string> = {
  'subscription.authenticated': 'trialing',
  'subscription.activated': 'active',
  'subscription.charged': 'active',
  'subscription.resumed': 'active',
  'subscription.pending': 'past_due',
  'subscription.paused': 'past_due',
  'subscription.halted': 'expired',
  'subscription.completed': 'expired',
  'subscription.cancelled': 'cancelled',
}

function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return diff === 0
}

async function sign(body: string) {
  const key = await crypto.subtle.importKey('raw', enc.encode(SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const mac = await crypto.subtle.sign('HMAC', key, enc.encode(body))
  return [...new Uint8Array(mac)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

Deno.serve(async (req) => {
  const raw = await req.text()
  const signature = req.headers.get('x-razorpay-signature') ?? ''
  if (!SECRET || !safeEqual(await sign(raw), signature)) return new Response('Invalid signature', { status: 401 })

  const event = JSON.parse(raw)
  const entity = event?.payload?.subscription?.entity
  const next = STATUS_FOR_EVENT[event?.event]
  if (!entity?.id || !next) return new Response('ignored', { status: 200 })

  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
  const { data: row } = await admin.from('subscriptions').select('*').eq('razorpay_subscription_id', entity.id).maybeSingle()
  if (!row) return new Response('unknown subscription', { status: 200 }) // 200 so Razorpay stops retrying

  // Webhooks can arrive out of order: never revive an ended subscription or downgrade a paid one.
  if (['cancelled', 'expired'].includes(row.status)) return new Response('already ended', { status: 200 })
  const status = next === 'trialing' && ['active', 'past_due'].includes(row.status) ? row.status : next

  const update: Record<string, unknown> = { status, updated_at: new Date().toISOString() }
  if (entity.current_end) update.current_period_end = new Date(entity.current_end * 1000).toISOString()
  await admin.from('subscriptions').update(update).eq('id', row.id)

  // Paid or trial started: make sure the portfolio is live (covers a closed browser tab).
  if (['trialing', 'active'].includes(status) && row.desired_username && row.portfolio_id) {
    const { error } = await admin
      .from('portfolios')
      .update({ username: row.desired_username, is_published: true, updated_at: new Date().toISOString() })
      .eq('id', row.portfolio_id)
    if (error) console.error('Publish after webhook failed', error)
  }

  // Lost access (cancelled, or payments failed for good): take the page offline.
  if ((status === 'cancelled' || status === 'expired') && row.portfolio_id) {
    await admin.from('portfolios').update({ is_published: false }).eq('id', row.portfolio_id)
  }
  return new Response('ok', { status: 200 })
})