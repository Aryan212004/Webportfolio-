import { useCallback, useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import './gallery.css'
import { TemplateRenderer } from '../templates/index.jsx'
import { listPortfolios } from '../services/portfolioService'

export function Modal({ title, onClose, children, wide }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="db-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`db-modal${wide ? ' wide' : ''}`} role="dialog" aria-modal="true" aria-label={title}>
        <div className="db-modal-head">
          <h3>{title}</h3>
          <button className="db-icon-btn" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </div>
        {children}
      </div>
    </div>
  )
}

export function Spinner({ label = 'Loading' }) {
  return <div className="db-spinner-wrap" role="status"><span className="db-spinner" />{label}…</div>
}

export function EmptyState({ icon: Icon, title, text, children }) {
  return (
    <div className="db-empty">
      {Icon && <Icon size={28} />}
      <h3>{title}</h3>
      {text && <p>{text}</p>}
      {children}
    </div>
  )
}

export function StatusBadge({ published }) {
  return <span className={`db-badge ${published ? 'pub' : 'draft'}`}>{published ? 'Published' : 'Draft'}</span>
}

// Scaled-down live preview of a template. It only renders once it scrolls near the
// screen, so a gallery of 28 templates stays fast.
export function TemplateThumb({ templateId, data }) {
  const ref = useRef(null)
  const [scale, setScale] = useState(0.3)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return undefined
    const update = () => setScale(el.clientWidth / 1200)
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    const el = ref.current
    if (!el) return undefined
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true)
      return undefined
    }
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        setVisible(true)
        io.disconnect()
      }
    }, { rootMargin: '300px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <div className="db-thumb" ref={ref} aria-hidden="true">
      {visible ? (
        <div className="db-thumb-inner" style={{ transform: `scale(${scale})` }}>
          <TemplateRenderer templateId={templateId} data={data} />
        </div>
      ) : (
        <div className="db-thumb-empty" />
      )}
    </div>
  )
}

export function usePortfolios() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const reload = useCallback(async () => {
    try {
      setItems(await listPortfolios())
      setError('')
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [])
  useEffect(() => { reload() }, [reload])
  return { items, loading, error, reload }
}
