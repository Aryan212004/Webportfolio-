import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import AuthLayout from '../components/AuthLayout.jsx'
import { requestPasswordReset } from '../services/authService.js'

export default function ForgotPassword() {
  const location = useLocation()
  const [email, setEmail] = useState(location.state?.email || '')
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [cooldown, setCooldown] = useState(0)

  // Counts down the "send again" timer so people don't hit email rate limits.
  useEffect(() => {
    if (cooldown <= 0) return
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000)
    return () => clearTimeout(t)
  }, [cooldown])

  const send = async () => {
    setError('')
    setBusy(true)
    try {
      await requestPasswordReset(email)
      setSent(true)
      setCooldown(60)
    } catch (err) {
      setError(err.message || 'Could not send the reset email. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  const submit = (e) => {
    e.preventDefault()
    send()
  }

  const footer = <>Remembered it? <Link to="/login">Back to log in</Link></>

  if (sent) {
    return (
      <AuthLayout title="Check your email" subtitle="We've sent you a link to reset your password." footer={footer}>
        <div className="auth-form">
          <p
            role="status"
            style={{
              padding: '14px 16px',
              borderRadius: 12,
              border: '1px solid rgba(212, 245, 90, .35)',
              background: 'rgba(212, 245, 90, .08)',
              lineHeight: 1.55,
            }}
          >
            If an account exists for <b>{email.trim()}</b>, a reset link is on its way. It can take a minute,
            so check your spam folder too.
          </p>
          {error && <p className="auth-error" role="alert">{error}</p>}
          <button className="auth-submit" type="button" onClick={send} disabled={busy || cooldown > 0}>
            {busy ? 'Sending…' : cooldown > 0 ? `Send again in ${cooldown}s` : 'Send again'}
          </button>
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout
      title="Forgot your password?"
      subtitle="Enter your email and we'll send you a link to reset it."
      footer={footer}
    >
      <form className="auth-form" onSubmit={submit} noValidate>
        <label className="auth-field">
          <span>Email</span>
          <input
            className="auth-input"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoFocus
          />
        </label>
        {error && <p className="auth-error" role="alert">{error}</p>}
        <button className="auth-submit" type="submit" disabled={busy}>
          {busy ? 'Sending…' : 'Send reset link'}
        </button>
      </form>
    </AuthLayout>
  )
}