import { useState } from 'react'
import { useToast } from '../components/Toast.jsx'
import { getAccount, saveAccount } from '../services/portfolioService'
import { FREE_PLAN_LIMITS } from '../config'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function Settings() {
  const toast = useToast()
  const [form, setForm] = useState(getAccount())
  const [error, setError] = useState('')

  const submit = (e) => {
    e.preventDefault()
    if (!form.name.trim()) return setError('Enter your name.')
    if (!EMAIL_RE.test(form.email)) return setError('Enter a valid email address.')
    try {
      saveAccount({ name: form.name.trim(), email: form.email.trim() })
      setError('')
      toast('Settings saved')
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <>
      <div className="db-ph">
        <div>
          <h1>Account settings</h1>
          <p>Manage your details and plan.</p>
        </div>
      </div>

      <div className="db-two">
        <form className="db-card db-form" onSubmit={submit}>
          <h3 className="db-card-title">Profile</h3>
          <label className="db-field">
            <span>Full name</span>
            <input className="db-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </label>
          <label className="db-field">
            <span>Email</span>
            <input className="db-input" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </label>
          {error && <p className="db-hint bad">{error}</p>}
          <div><button className="db-btn primary" type="submit">Save changes</button></div>
          <p className="db-muted small">Password and sign-in settings arrive with the authentication phase.</p>
        </form>

        <section className="db-card">
          <h3 className="db-card-title">Plan</h3>
          <p><span className="db-badge pub">Free</span></p>
          <ul className="db-activity">
            <li><span>Portfolios</span><small>up to {FREE_PLAN_LIMITS.portfolios}</small></li>
            <li><span>Published at once</span><small>{FREE_PLAN_LIMITS.published}</small></li>
            <li><span>Web Portfolio subdomain</span><small>included</small></li>
          </ul>
          <p className="db-muted small">Pro and Premium plans will unlock more templates, analytics and custom domains.</p>
        </section>
      </div>
    </>
  )
}
