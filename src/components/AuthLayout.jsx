import { Link } from 'react-router-dom'
import { Check } from 'lucide-react'
import './auth.css'

const POINTS = [
  'Upload your resume and start with your details',
  'Choose from four professionally designed templates',
  'Publish on your own Web Portfolio link',
]

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="auth">
      <aside className="auth-side">
        <Link to="/" className="auth-brand"><span className="auth-mark">W</span>web<span>portfolio</span></Link>
        <div className="auth-pitch">
          <h2>Your career. Your identity. Your website.</h2>
          <ul>
            {POINTS.map((p) => <li key={p}><Check size={16} />{p}</li>)}
          </ul>
        </div>
        <small>© 2026 Web Portfolio</small>
      </aside>

      <main className="auth-main">
        <Link to="/" className="auth-brand auth-brand-mobile"><span className="auth-mark">W</span>web<span>portfolio</span></Link>
        <div className="auth-card">
          <h1>{title}</h1>
          <p className="auth-sub">{subtitle}</p>
          {children}
          <p className="auth-foot">{footer}</p>
        </div>
      </main>
    </div>
  )
}
