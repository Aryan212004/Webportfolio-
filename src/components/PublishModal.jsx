import { useEffect, useState } from 'react'
import { Copy, ExternalLink } from 'lucide-react'
import { Modal } from './ui.jsx'
import { useToast } from './Toast.jsx'
import { IS_LOCAL, URL_HINT, publicUrl } from '../config'
import { checkUsername, publishPortfolio } from '../services/portfolioService'
import { copyText } from '../utils'

export default function PublishModal({ portfolio, onClose, onDone }) {
  const toast = useToast()
  const [username, setUsername] = useState(portfolio.username || '')
  const [status, setStatus] = useState({ ok: null, msg: '' })
  const [busy, setBusy] = useState(false)
  const [published, setPublished] = useState(null)

  useEffect(() => {
    if (!username) {
      setStatus({ ok: null, msg: '' })
      return undefined
    }
    let cancelled = false
    const t = setTimeout(async () => {
      const r = await checkUsername(username, portfolio.id)
      if (!cancelled) setStatus(r)
    }, 250)
    return () => { cancelled = true; clearTimeout(t) }
  }, [username, portfolio.id])

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    try {
      const updated = await publishPortfolio(portfolio.id, username)
      toast('Published')
      setPublished(updated)
    } catch (err) {
      setStatus({ ok: false, msg: err.message })
    } finally {
      setBusy(false)
    }
  }

  if (published) {
    const url = publicUrl(published.username)
    const copy = async () => {
      const ok = await copyText(url)
      toast(ok ? 'Link copied' : 'Could not copy the link', ok ? 'ok' : 'err')
    }
    return (
      <Modal title="Your portfolio is live" onClose={() => onDone(published)}>
        <p className="db-muted">Anyone with this link can view it:</p>
        <p className="db-url">{url}</p>
        {IS_LOCAL && (
          <p className="db-muted small">
            You are on localhost, so this link only works in this browser. Your data is stored in localStorage until the backend is connected.
          </p>
        )}
        <div className="db-modal-actions">
          <button type="button" className="db-btn" onClick={copy}><Copy size={14} />Copy link</button>
          <a className="db-btn primary" href={url} target="_blank" rel="noreferrer"><ExternalLink size={14} />Open live page</a>
          <button type="button" className="db-btn" onClick={() => onDone(published)}>Done</button>
        </div>
      </Modal>
    )
  }

  return (
    <Modal title="Publish your portfolio" onClose={onClose}>
      <form onSubmit={submit} className="db-form">
        <p className="db-muted">Choose the name for your link. You can change it later.</p>
        <label className="db-field">
          <span>Username</span>
          <div className="db-suffix">
            {IS_LOCAL && <em>{URL_HINT}</em>}
            <input
              className="db-input"
              value={username}
              onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/\s/g, ''))}
              placeholder="yourname"
              autoFocus
              maxLength={30}
            />
            {!IS_LOCAL && <em>{URL_HINT}</em>}
          </div>
        </label>
        {username && status.ok && (
          <p className="db-muted small">Your link: {publicUrl(username)}</p>
        )}
        {status.msg && <p className={`db-hint ${status.ok ? 'ok' : 'bad'}`}>{status.msg}</p>}
        <div className="db-modal-actions">
          <button type="button" className="db-btn" onClick={onClose}>Cancel</button>
          <button type="submit" className="db-btn primary" disabled={busy || !status.ok}>
            {busy ? 'Publishing…' : 'Publish'}
          </button>
        </div>
      </form>
    </Modal>
  )
}