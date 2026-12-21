import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, MailCheck } from 'lucide-react'
import AuthLayout from '../components/AuthLayout.jsx'
import GoogleButton from '../components/GoogleButton.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { trackSignUp } from '../analytics.js'

export default function Signup() {
  const navigate = useNavigate()
  const { user, loading, configured, signUp } = useAuth()
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [show, setShow] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [confirmEmail, setConfirmEmail] = useState('')

  if (loading) return null
  if (user && !confirmEmail) return <Navigate to="/dashboard" replace />

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      const result = await signUp(form)
      trackSignUp()
      if (result.needsConfirmation) {
        setConfirmEmail(form.email.trim().toLowerCase())
        setBusy(false)
        return
      }
      navigate('/dashboard/create', { replace: true })
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  if (confirmEmail) {
    return (
      <AuthLayout
        title="Check your email"
        subtitle={`We sent a confirmation link to ${confirmEmail}. Open it to activate your account, then log in.`}
        footer={<>Confirmed already? <Link to="/login">Log in</Link></>}
      >
        <p className="auth-hint" style={{ display: 'flex', gap: 10, alignItems: 'center' }}><MailCheck size={18} /> It can take a minute. Check spam if you don’t see it.</p>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Start building your portfolio in minutes."
      footer={<>Already have an account? <Link to="/login">Log in</Link></>}
    >
      <form className="auth-form" onSubmit={submit} noValidate>
        {!configured && <p className="auth-error">Supabase keys are missing. Add them to .env.local and restart the dev server.</p>}
        <GoogleButton label="Sign up with Google" onError={setError} />
        <label className="auth-field">
          <span>Full name</span>
          <input className="auth-input" autoComplete="name" placeholder="Your full name" value={form.name} onChange={set('name')} autoFocus />
        </label>
        <label className="auth-field">
          <span>Email</span>
          <input className="auth-input" type="email" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={set('email')} />
        </label>
        <label className="auth-field">
          <span>Password</span>
          <div className="auth-pw">
            <input className="auth-input" type={show ? 'text' : 'password'} autoComplete="new-password" placeholder="Create a password" value={form.password} onChange={set('password')} />
            <button type="button" className="auth-eye" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'}>
              {show ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          <small className="auth-hint">At least 8 characters with uppercase, lowercase and a number.</small>
        </label>
        <label className="auth-field">
          <span>Confirm password</span>
          <input className="auth-input" type={show ? 'text' : 'password'} autoComplete="new-password" placeholder="Repeat your password" value={form.confirm} onChange={set('confirm')} />
        </label>
        {error && <p className="auth-error" role="alert">{error}</p>}
        <button className="auth-submit" type="submit" disabled={busy}>{busy ? 'Creating account…' : 'Create account'}</button>
      </form>
    </AuthLayout>
  )
}