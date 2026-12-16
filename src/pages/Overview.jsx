import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Eye, FileEdit, FolderOpen, Globe, PlusCircle } from 'lucide-react'
import { EmptyState, Spinner, usePortfolios } from '../components/ui.jsx'
import { getAccount, listActivity } from '../services/portfolioService'
import { timeAgo } from '../utils'

export default function Overview() {
  const { items, loading, error } = usePortfolios()
  const [activity, setActivity] = useState([])
  const account = getAccount()

  useEffect(() => { listActivity().then(setActivity) }, [])

  if (loading) return <Spinner />

  const published = items.filter((p) => p.isPublished).length
  const stats = [
    { label: 'Total portfolios', value: items.length, icon: FolderOpen },
    { label: 'Published', value: published, icon: Globe },
    { label: 'Drafts', value: items.length - published, icon: FileEdit },
    { label: 'Portfolio visits', value: items.reduce((n, p) => n + (p.visits || 0), 0), icon: Eye },
  ]

  return (
    <>
      <div className="db-ph">
        <div>
          <h1>{account.name ? `Welcome back, ${account.name.split(' ')[0]}` : 'Welcome back'}</h1>
          <p>Here is where your portfolios stand.</p>
        </div>
        <Link to="/dashboard/create" className="db-btn primary"><PlusCircle size={16} />Create portfolio</Link>
      </div>

      {error && <p className="db-hint bad">{error}</p>}

      <div className="db-stats">
        {stats.map(({ label, value, icon: Icon }) => (
          <div className="db-card db-stat" key={label}>
            <Icon size={18} />
            <strong>{value}</strong>
            <span>{label}</span>
          </div>
        ))}
      </div>

      <div className="db-two">
        <section className="db-card">
          <h3 className="db-card-title">Recent activity</h3>
          {activity.length === 0 ? (
            <p className="db-muted">Nothing yet. Create a portfolio and your activity will show up here.</p>
          ) : (
            <ul className="db-activity">
              {activity.slice(0, 8).map((a) => (
                <li key={a.id}><span>{a.text}</span><small>{timeAgo(a.at)}</small></li>
              ))}
            </ul>
          )}
        </section>

        <section className="db-card">
          <h3 className="db-card-title">Your portfolios</h3>
          {items.length === 0 ? (
            <EmptyState icon={FolderOpen} title="No portfolios yet" text="Pick a template and make your first one.">
              <Link to="/dashboard/create" className="db-btn primary">Create portfolio</Link>
            </EmptyState>
          ) : (
            <ul className="db-activity">
              {items.slice(0, 5).map((p) => (
                <li key={p.id}>
                  <Link to={`/dashboard/editor/${p.id}`}>{p.title}</Link>
                  <small>{p.isPublished ? 'Published' : 'Draft'}</small>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  )
}
