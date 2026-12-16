import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Eye } from 'lucide-react'
import { Modal, TemplateThumb } from '../components/ui.jsx'
import { CATEGORIES, TEMPLATES, TemplateRenderer, sampleFor } from '../templates/index.jsx'

export default function TemplatesPage() {
  const [preview, setPreview] = useState(null)
  const [category, setCategory] = useState('All')

  const counts = useMemo(() => {
    const c = { All: TEMPLATES.length }
    TEMPLATES.forEach((t) => { c[t.category] = (c[t.category] || 0) + 1 })
    return c
  }, [])
  const visible = category === 'All' ? TEMPLATES : TEMPLATES.filter((t) => t.category === category)

  return (
    <>
      <div className="db-ph">
        <div>
          <h1>Templates</h1>
          <p>{TEMPLATES.length} designs. Every template uses the same portfolio data, so you can switch without losing anything.</p>
        </div>
      </div>

      <div className="db-chips" role="tablist" aria-label="Template categories">
        {CATEGORIES.map((c) => (
          <button
            key={c} role="tab" aria-selected={category === c}
            className={`db-chip${category === c ? ' on' : ''}`}
            onClick={() => setCategory(c)}
          >
            {c}<small>{counts[c] || 0}</small>
          </button>
        ))}
      </div>

      <div className="db-grid">
        {visible.map((t) => (
          <article className="db-card db-pcard" key={t.id}>
            <TemplateThumb templateId={t.id} data={sampleFor(t)} />
            <div className="db-pcard-body">
              <div className="db-pcard-head"><h3>{t.name}</h3><span className="db-badge draft">Free</span></div>
              <p className="db-muted">{t.tagline} · {t.category}</p>
            </div>
            <div className="db-actions">
              <button className="db-btn sm" onClick={() => setPreview(t)}><Eye size={14} />Preview</button>
              <Link className="db-btn sm primary" to={`/dashboard/create?template=${t.id}`}>Use this template</Link>
            </div>
          </article>
        ))}
      </div>

      {preview && (
        <Modal title={`${preview.name} (sample content)`} onClose={() => setPreview(null)} wide>
          <div className="db-modal-scroll">
            <TemplateRenderer templateId={preview.id} data={sampleFor(preview)} />
          </div>
          <div className="db-modal-actions">
            <button className="db-btn" onClick={() => setPreview(null)}>Close</button>
            <Link className="db-btn primary" to={`/dashboard/create?template=${preview.id}`}>Use this template</Link>
          </div>
        </Modal>
      )}
    </>
  )
}
