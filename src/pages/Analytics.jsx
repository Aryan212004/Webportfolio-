import { Link } from 'react-router-dom'
import { BarChart3 } from 'lucide-react'
import { EmptyState, Spinner, StatusBadge, usePortfolios } from '../components/ui.jsx'
import { publicUrl } from '../config'

export default function Analytics() {
  const { items, loading } = usePortfolios()
  if (loading) return <Spinner />

  const total = items.reduce((n, p) => n + (p.visits || 0), 0)
  const rows = [...items].sort((a, b) => (b.visits || 0) - (a.visits || 0))

  return (
    <>
      <div className="db-ph">
        <div>
          <h1>Analytics</h1>
          <p>Visits to your published portfolios.</p>
        </div>
      </div>

      {items.length === 0 ? (
        <EmptyState icon={BarChart3} title="No data yet" text="Publish a portfolio and visits will be counted here.">
          <Link to="/dashboard/create" className="db-btn primary">Create portfolio</Link>
        </EmptyState>
      ) : (
        <>
          <div className="db-stats">
            <div className="db-card db-stat"><BarChart3 size={18} /><strong>{total}</strong><span>Total visits</span></div>
            <div className="db-card db-stat"><BarChart3 size={18} /><strong>{items.filter((p) => p.isPublished).length}</strong><span>Live portfolios</span></div>
          </div>

          <div className="db-card db-table-wrap">
            <table className="db-table">
              <thead><tr><th>Portfolio</th><th>Status</th><th>Link</th><th className="r">Visits</th></tr></thead>
              <tbody>
                {rows.map((p) => (
                  <tr key={p.id}>
                    <td>{p.title}</td>
                    <td><StatusBadge published={p.isPublished} /></td>
                    <td className="db-muted">{p.isPublished ? publicUrl(p.username) : '—'}</td>
                    <td className="r">{p.visits || 0}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="db-muted small">Visit counts are stored in this browser for now. Visitor trends and charts arrive with the analytics phase.</p>
        </>
      )}
    </>
  )
}
