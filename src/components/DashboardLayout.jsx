import { useState } from 'react'
import { NavLink, Link, Outlet, useNavigate } from 'react-router-dom'
import {
  BarChart3, FolderOpen, LayoutDashboard, LayoutTemplate, LogOut, Menu, PlusCircle, Settings, X,
} from 'lucide-react'
import { getAccount } from '../services/portfolioService'
import { useAuth } from '../context/AuthContext.jsx'

const NAV = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/dashboard/portfolios', label: 'My Portfolios', icon: FolderOpen },
  { to: '/dashboard/create', label: 'Create Portfolio', icon: PlusCircle },
  { to: '/dashboard/templates', label: 'Templates', icon: LayoutTemplate },
  { to: '/dashboard/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/dashboard/settings', label: 'Account Settings', icon: Settings },
]

export default function DashboardLayout() {
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  const { signOut } = useAuth()
  const account = getAccount()

  const logout = async () => {
    await signOut()
    navigate('/')
  }

  return (
    <div className="db db-shell">
      <aside className={`db-side${open ? ' open' : ''}`}>
        <Link to="/" className="db-brand"><span className="db-brand-mark">W</span>web<span>portfolio</span></Link>
        <nav className="db-nav" onClick={() => setOpen(false)}>
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => (isActive ? 'active' : '')}>
              <Icon size={18} />{label}
            </NavLink>
          ))}
        </nav>
        <div className="db-side-foot">
          <div className="db-user">
            <span className="db-avatar">{(account.name || 'U')[0].toUpperCase()}</span>
            <span><b>{account.name || 'Your account'}</b><small>Free plan</small></span>
          </div>
          <button className="db-nav-btn" onClick={logout}><LogOut size={18} />Logout</button>
        </div>
      </aside>
      {open && <div className="db-scrim" onClick={() => setOpen(false)} />}

      <div className="db-main">
        <div className="db-topbar">
          <button className="db-icon-btn" onClick={() => setOpen(!open)} aria-label="Toggle menu">
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
          <Link to="/" className="db-brand"><span className="db-brand-mark">W</span>web<span>portfolio</span></Link>
        </div>
        <div className="db-content"><Outlet /></div>
      </div>
    </div>
  )
}
