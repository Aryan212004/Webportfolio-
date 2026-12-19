import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { Eye, EyeOff } from 'lucide-react'
import AuthLayout from '../components/AuthLayout.jsx'
import GoogleButton from '../components/GoogleButton.jsx'
import { useAuth } from '../context/AuthContext.jsx'

export default function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, loading, configured, signIn } = useAuth()
  const [form, setForm] = useState({ email: '', password: '' })
  const [show, setShow] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (loading) return null
  if (user) return <Navigate to="/dashboard" replace />

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      await signIn(form)
      navigate(location.state?.from || '/dashboard', { replace: true })
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Log in to manage your portfolios."
      footer={<>New here? <Link to="/signup">Create an account</Link></>}
    >
      <form className="auth-form" onSubmit={submit} noValidate>
        {!configured && <p className="auth-error">Supabase keys are missing. Add them to .env.local and restart the dev server.</p>}
        <GoogleButton label="Continue with Google" onError={setError} />
        <label className="auth-field">
          <span>Email</span>
          <input className="auth-input" type="email" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={set('email')} autoFocus />
        </label>
        <label className="auth-field">
          <span>Password</span>
          <div className="auth-pw">
            <input className="auth-input" type={show ? 'text' : 'password'} autoComplete="current-password" placeholder="Your password" value={form.password} onChange={set('password')} />
            <button type="button" className="auth-eye" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'}>
              {show ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </label>
        <div style={{ textAlign: 'right' }}>
          <Link
            to="/forgot-password"
            state={{ email: form.email }}
            style={{ fontSize: '.85rem', color: '#d4f55a', textDecoration: 'none' }}
          >
            Forgot password?
          </Link>
        </div>
        {error && <p className="auth-error" role="alert">{error}</p>}
        <button className="auth-submit" type="submit" disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</button>
      </form>
    </AuthLayout>
  )
}