import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff } from 'lucide-react'
import AuthLayout from '../components/AuthLayout.jsx'
import { getCurrentSession, onAuthEvent, updatePassword } from '../services/authService.js'

export default function ResetPassword() {
  const navigate = useNavigate()
  const [status, setStatus] = useState('checking') // checking | ready | invalid | done
  const [form, setForm] = useState({ password: '', confirm: '' })
  const [show, setShow] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const redirectTimer = useRef(null)

  // The link in the email signs the user in with a short-lived "recovery" session.
  useEffect(() => {
    let active = true

    const stop = onAuthEvent((event, session) => {
      if (!active) return
      if (event === 'PASSWORD_RECOVERY' || (event === 'SIGNED_IN' && session)) {
        setStatus((s) => (s === 'done' ? s : 'ready'))
      }
    })

    // The event can fire before this page mounts, so also check for an existing session.
    getCurrentSession().then((session) => {
      if (active && session) setStatus((s) => (s === 'checking' ? 'ready' : s))
    })

    // No session after a few seconds means the link is missing, expired or already used.
    const timeout = setTimeout(() => {
      if (active) setStatus((s) => (s === 'checking' ? 'invalid' : s))
    }, 4000)

    return () => {
      active = false
      clearTimeout(timeout)
      clearTimeout(redirectTimer.current)
      stop()
    }
  }, [])

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      await updatePassword(form)
      setStatus('done')
      redirectTimer.current = setTimeout(() => navigate('/dashboard', { replace: true }), 1800)
    } catch (err) {
      setError(err.message || 'Could not update your password. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  if (status === 'checking') {
    return (
      <AuthLayout title="Checking your link…" subtitle="One moment." footer={null}>
        <div />
      </AuthLayout>
    )
  }

  if (status === 'invalid') {
    return (
      <AuthLayout
        title="Link expired"
        subtitle="This reset link is invalid or has already been used."
        footer={<Link to="/login">Back to log in</Link>}
      >
        <div className="auth-form">
          <Link className="auth-submit" to="/forgot-password" style={{ textAlign: 'center', textDecoration: 'none' }}>
            Request a new link
          </Link>
        </div>
      </AuthLayout>
    )
  }

  if (status === 'done') {
    return (
      <AuthLayout title="Password updated" subtitle="You're all set. Taking you to your dashboard…" footer={null}>
        <div className="auth-form">
          <Link className="auth-submit" to="/dashboard" style={{ textAlign: 'center', textDecoration: 'none' }}>
            Go to dashboard
          </Link>
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout
      title="Set a new password"
      subtitle="Choose a strong password for your account."
      footer={<Link to="/login">Back to log in</Link>}
    >
      <form className="auth-form" onSubmit={submit} noValidate>
        <label className="auth-field">
          <span>New password</span>
          <div className="auth-pw">
            <input
              className="auth-input"
              type={show ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="Create a password"
              value={form.password}
              onChange={set('password')}
              autoFocus
            />
            <button type="button" className="auth-eye" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'}>
              {show ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </label>
        <label className="auth-field">
          <span>Confirm new password</span>
          <input
            className="auth-input"
            type={show ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder="Repeat your password"
            value={form.confirm}
            onChange={set('confirm')}
          />
        </label>
        {error && <p className="auth-error" role="alert">{error}</p>}
        <button className="auth-submit" type="submit" disabled={busy}>
          {busy ? 'Saving…' : 'Update password'}
        </button>
      </form>
    </AuthLayout>
  )
}