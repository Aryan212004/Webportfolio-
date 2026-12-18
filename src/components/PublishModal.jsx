import { useEffect, useState } from 'react'
import { Copy, ExternalLink } from 'lucide-react'
import { Modal } from './ui.jsx'
import { useToast } from './Toast.jsx'
import { IS_LOCAL, PLAN, URL_HINT, publicUrl } from '../config'
import {
  checkUsername, getActiveSubscription, isTrialEligible, publishPortfolio, subscribeToPortfolio,
} from '../services/portfolioService'
import { copyText } from '../utils'

const fmtDate = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })

export default function PublishModal({ portfolio, onClose, onDone }) {
  const toast = useToast()
  const [username, setUsername] = useState(portfolio.username || '')
  const [status, setStatus] = useState({ ok: null, msg: '' })
  const [busy, setBusy] = useState(false)
  const [step, setStep] = useState('')
  const [error, setError] = useState('')
  const [published, setPublished] = useState(null)
  const [sub, setSub] = useState(undefined) // undefined = loading, null = none
  const [trialOk, setTrialOk] = useState(true)

  useEffect(() => {
    getActiveSubscription(portfolio.id).then(setSub).catch(() => setSub(null))
    isTrialEligible().then(setTrialOk)
  }, [portfolio.id])

  useEffect(() => {
    if (!username) {
      setStatus({ ok: null, msg: '' })
      return undefined
    }
    let cancelled = false
    const t = setTimeout(async () => {
      const r = await checkUsername(username, portfolio.id)
      if (!cancelled) setStatus(r)
    }, 250)
    return () => { cancelled = true; clearTimeout(t) }
  }, [username, portfolio.id])

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      if (!sub) {
        // Opens Razorpay, confirms the payment with the server, which also publishes the portfolio.
        setSub(await subscribeToPortfolio(portfolio.id, username, setStep))
      }
      setStep('Publishing…')
      const updated = await publishPortfolio(portfolio.id, username)
      toast('Published')
      setPublished(updated)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
      setStep('')
    }
  }

  if (published) {
    const url = publicUrl(published.username)
    const copy = async () => {
      const ok = await copyText(url)
      toast(ok ? 'Link copied' : 'Could not copy the link', ok ? 'ok' : 'err')
    }
    return (
      <Modal title="Your portfolio is live" onClose={() => onDone(published)}>
        <p className="db-muted">Anyone with this link can view it:</p>
        <p className="db-url">{url}</p>
        {IS_LOCAL && (
          <p className="db-muted small">You are on localhost, so this link only works while your dev server is running.</p>
        )}
        <div className="db-modal-actions">
          <button type="button" className="db-btn" onClick={copy}><Copy size={14} />Copy link</button>
          <a className="db-btn primary" href={url} target="_blank" rel="noreferrer"><ExternalLink size={14} />Open live page</a>
          <button type="button" className="db-btn" onClick={() => onDone(published)}>Done</button>
        </div>
      </Modal>
    )
  }

  const loading = sub === undefined
  const buttonLabel = sub
    ? 'Publish'
    : trialOk
      ? `Start ${PLAN.trialDays}-day free trial & publish`
      : `Subscribe ₹${PLAN.priceInr}/month & publish`

  return (
    <Modal title="Publish your portfolio" onClose={onClose}>
      <form onSubmit={submit} className="db-form">
        <p className="db-muted">Choose the name for your link. You can change it later.</p>
        <label className="db-field">
          <span>Username</span>
          <div className="db-suffix">
            {IS_LOCAL && <em>{URL_HINT}</em>}
            <input
              className="db-input"
              value={username}
              onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/\s/g, ''))}
              placeholder="yourname"
              autoFocus
              maxLength={30}
            />
            {!IS_LOCAL && <em>{URL_HINT}</em>}
          </div>
        </label>
        {username && status.ok && <p className="db-muted small">Your link: {publicUrl(username)}</p>}
        {status.msg && <p className={`db-hint ${status.ok ? 'ok' : 'bad'}`}>{status.msg}</p>}

        {!loading && (
          <div className="db-plan">
            {sub ? (
              <p className="db-muted small">
                {sub.status === 'trialing' && sub.trialEndsAt
                  ? `Free trial active until ${fmtDate(sub.trialEndsAt)}, then ₹${PLAN.priceInr}/month. Cancel anytime before then to pay nothing.`
                  : `Subscription active (₹${PLAN.priceInr}/month for this portfolio).`}
              </p>
            ) : trialOk ? (
              <p className="db-muted small">
                <b>₹{PLAN.priceInr}/month per portfolio.</b> Try it free for {PLAN.trialDays} days. You approve UPI AutoPay or a card now,
                and your first ₹{PLAN.priceInr} is charged only after the trial. Cancel before it ends and you pay nothing.
              </p>
            ) : (
              <p className="db-muted small">
                <b>₹{PLAN.priceInr}/month per portfolio</b>, charged when you subscribe. Cancel anytime from My Portfolios.
              </p>
            )}
          </div>
        )}

        {error && <p className="db-hint bad">{error}</p>}
        <div className="db-modal-actions">
          <button type="button" className="db-btn" onClick={onClose}>Cancel</button>
          <button type="submit" className="db-btn primary" disabled={busy || loading || !status.ok}>
            {busy ? step || 'Please wait…' : buttonLabel}
          </button>
        </div>
      </form>
    </Modal>
  )
}