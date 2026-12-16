import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Copy, ExternalLink, Eye, FolderOpen, Globe, GlobeLock, Pencil, PlusCircle, Trash2 } from 'lucide-react'
import { EmptyState, Modal, Spinner, StatusBadge, TemplateThumb, usePortfolios } from '../components/ui.jsx'
import PublishModal from '../components/PublishModal.jsx'
import { useToast } from '../components/Toast.jsx'
import { getTemplate } from '../templates/index.jsx'
import { deletePortfolio, unpublishPortfolio } from '../services/portfolioService'
import { publicUrl } from '../config'
import { copyText, timeAgo } from '../utils'

export default function MyPortfolios() {
  const { items, loading, error, reload } = usePortfolios()
  const toast = useToast()
  const [publishing, setPublishing] = useState(null)
  const [deleting, setDeleting] = useState(null)

  if (loading) return <Spinner />

  const unpublish = async (p) => {
    try {
      await unpublishPortfolio(p.id)
      toast('Unpublished')
      reload()
    } catch (e) {
      toast(e.message, 'err')
    }
  }

  const confirmDelete = async () => {
    try {
      await deletePortfolio(deleting.id)
      toast('Portfolio deleted')
      setDeleting(null)
      reload()
    } catch (e) {
      toast(e.message, 'err')
    }
  }

  const copyUrl = async (p) => {
    const ok = await copyText(publicUrl(p.username))
    toast(ok ? 'Link copied' : 'Could not copy the link', ok ? 'ok' : 'err')
  }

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
              </div>
              <div className="db-actions">
                <Link className="db-btn sm" to={`/dashboard/editor/${p.id}`}><Pencil size={14} />Edit</Link>
                <Link className="db-btn sm" to={`/preview/${p.id}`}><Eye size={14} />Preview</Link>
                {p.isPublished ? (
                  <button className="db-btn sm" onClick={() => unpublish(p)}><GlobeLock size={14} />Unpublish</button>
                ) : (
                  <button className="db-btn sm primary" onClick={() => setPublishing(p)}><Globe size={14} />Publish</button>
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
          onClose={() => setPublishing(null)}
          onDone={() => { setPublishing(null); reload() }}
        />
      )}

      {deleting && (
        <Modal title="Delete portfolio?" onClose={() => setDeleting(null)}>
          <p className="db-muted">
            “{deleting.title}” will be deleted permanently{deleting.isPublished ? ' and its public page will go offline' : ''}. This can’t be undone.
          </p>
          <div className="db-modal-actions">
            <button className="db-btn" onClick={() => setDeleting(null)}>Cancel</button>
            <button className="db-btn danger-solid" onClick={confirmDelete}>Delete portfolio</button>
          </div>
        </Modal>
      )}
    </>
  )
}
