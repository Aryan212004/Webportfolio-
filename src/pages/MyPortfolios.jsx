import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Copy, ExternalLink, Eye, FolderOpen, Globe, GlobeLock, Pencil, PlusCircle, Trash2 } from 'lucide-react'
import { EmptyState, Modal, Spinner, StatusBadge, TemplateThumb, usePortfolios } from '../components/ui.jsx'
import PublishModal from '../components/PublishModal.jsx'
import { useToast } from '../components/Toast.jsx'
import { getTemplate } from '../templates/index.jsx'
import { cancelSubscription, deletePortfolio, listSubscriptions, unpublishPortfolio } from '../services/portfolioService'
import { PLAN, publicUrl } from '../config'
import { copyText, timeAgo } from '../utils'

const fmtDate = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })

function subLabel(s) {
  if (s.status === 'trialing') return `Free trial until ${s.trialEndsAt ? fmtDate(s.trialEndsAt) : 'soon'}, then ₹${PLAN.priceInr}/month`
  if (s.status === 'past_due') return 'Payment failed, retrying. Update your UPI or card with your bank.'
  if (s.cancelAtPeriodEnd) return `Cancels on ${s.currentPeriodEnd ? fmtDate(s.currentPeriodEnd) : 'the end of this period'}`
  return `₹${PLAN.priceInr}/month${s.currentPeriodEnd ? ` · renews ${fmtDate(s.currentPeriodEnd)}` : ''}`
}

export default function MyPortfolios() {
  const { items, loading, error, reload } = usePortfolios()
  const toast = useToast()
  const [publishing, setPublishing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [cancelling, setCancelling] = useState(null)
  const [subs, setSubs] = useState({})
  const [busy, setBusy] = useState(false)

  const loadSubs = () => listSubscriptions().then(setSubs).catch(() => setSubs({}))
  useEffect(() => { loadSubs() }, [items])

  if (loading) return <Spinner />

  const unpublish = async (p) => {
    try {
      await unpublishPortfolio(p.id)
      toast('Unpublished. Your subscription is still active. Cancel it to stop billing.')
      reload()
    } catch (e) {
      toast(e.message, 'err')
    }
  }

  const confirmDelete = async () => {
    setBusy(true)
    try {
      await deletePortfolio(deleting.id)
      toast('Portfolio deleted')
      setDeleting(null)
      reload()
    } catch (e) {
      toast(e.message, 'err')
    } finally {
      setBusy(false)
    }
  }

  const confirmCancel = async () => {
    setBusy(true)
    try {
      await cancelSubscription(cancelling.id)
      toast('Subscription cancelled')
      setCancelling(null)
      await loadSubs()
      reload()
    } catch (e) {
      toast(e.message, 'err')
    } finally {
      setBusy(false)
    }
  }

  const copyUrl = async (p) => {
    const ok = await copyText(publicUrl(p.username))
    toast(ok ? 'Link copied' : 'Could not copy the link', ok ? 'ok' : 'err')
  }

  const cancelSub = cancelling ? subs[cancelling.id] : null

  return (
    <>
      <div className="db-ph">
        <div>
          <h1>My Portfolios</h1>
          <p>Edit, preview and publish your portfolios.</p>
        </div>
        <Link to="/dashboard/create" className="db-btn primary"><PlusCircle size={16} />Create portfolio</Link>
      </div>

      {error && <p className="db-hint bad">{error}</p>}

      {items.length === 0 ? (
        <EmptyState icon={FolderOpen} title="No portfolios yet" text="Choose a template and start with your own details.">
          <Link to="/dashboard/create" className="db-btn primary">Create portfolio</Link>
        </EmptyState>
      ) : (
        <div className="db-grid">
          {items.map((p) => (
            <article className="db-card db-pcard" key={p.id}>
              <TemplateThumb templateId={p.templateId} data={p.data} />
              <div className="db-pcard-body">
                <div className="db-pcard-head">
                  <h3>{p.title}</h3>
                  <StatusBadge published={p.isPublished} />
                </div>
                <p className="db-muted">
                  {getTemplate(p.templateId).name} · Updated {timeAgo(p.updatedAt)}
                </p>
                {p.isPublished && <p className="db-url">{publicUrl(p.username)}</p>}
                {subs[p.id] && <p className="db-muted small">{subLabel(subs[p.id])}</p>}
              </div>
              <div className="db-actions">
                <Link className="db-btn sm" to={`/dashboard/editor/${p.id}`}><Pencil size={14} />Edit</Link>
                <Link className="db-btn sm" to={`/preview/${p.id}`}><Eye size={14} />Preview</Link>
                {p.isPublished ? (
                  <button className="db-btn sm" onClick={() => unpublish(p)}><GlobeLock size={14} />Unpublish</button>
                ) : (
                  <button className="db-btn sm primary" onClick={() => setPublishing(p)}><Globe size={14} />Publish</button>
                )}
                {subs[p.id] && !subs[p.id].cancelAtPeriodEnd && (
                  <button className="db-btn sm" onClick={() => setCancelling(p)}>Cancel subscription</button>
                )}
                {p.isPublished && (
                  <>
                    <button className="db-icon-btn" onClick={() => copyUrl(p)} aria-label="Copy public URL" title="Copy public URL"><Copy size={16} /></button>
                    <Link className="db-icon-btn" to={`/p/${p.username}`} target="_blank" aria-label="Open live page" title="Open live page"><ExternalLink size={16} /></Link>
                  </>
                )}
                <button className="db-icon-btn danger" onClick={() => setDeleting(p)} aria-label="Delete portfolio" title="Delete"><Trash2 size={16} /></button>
              </div>
            </article>
          ))}
        </div>
      )}

      {publishing && (
        <PublishModal
          portfolio={publishing}
          onClose={() => { setPublishing(null); loadSubs() }}
          onDone={() => { setPublishing(null); reload(); loadSubs() }}
        />
      )}

      {cancelling && (
        <Modal title="Cancel subscription?" onClose={() => setCancelling(null)}>
          <p className="db-muted">
            {cancelSub?.status === 'trialing'
              ? `“${cancelling.title}” will go offline now and you will not be charged.`
              : `“${cancelling.title}” stays online until ${cancelSub?.currentPeriodEnd ? fmtDate(cancelSub.currentPeriodEnd) : 'the end of this billing period'}, then goes offline. You won’t be charged again.`}
          </p>
          <div className="db-modal-actions">
            <button className="db-btn" onClick={() => setCancelling(null)}>Keep subscription</button>
            <button className="db-btn danger-solid" disabled={busy} onClick={confirmCancel}>
              {busy ? 'Cancelling…' : 'Cancel subscription'}
            </button>
          </div>
        </Modal>
      )}

      {deleting && (
        <Modal title="Delete portfolio?" onClose={() => setDeleting(null)}>
          <p className="db-muted">
            “{deleting.title}” will be deleted permanently{deleting.isPublished ? ' and its public page will go offline' : ''}
            {subs[deleting.id] ? ', and its subscription will be cancelled immediately' : ''}. This can’t be undone.
          </p>
          <div className="db-modal-actions">
            <button className="db-btn" onClick={() => setDeleting(null)}>Cancel</button>
            <button className="db-btn danger-solid" disabled={busy} onClick={confirmDelete}>
              {busy ? 'Deleting…' : 'Delete portfolio'}
            </button>
          </div>
        </Modal>
      )}
    </>
  )
}