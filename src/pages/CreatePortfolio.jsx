import { useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Check } from 'lucide-react'
import { Spinner, TemplateThumb, usePortfolios } from '../components/ui.jsx'
import ResumeUpload from '../components/ResumeUpload.jsx'
import { useToast } from '../components/Toast.jsx'
import { CATEGORIES, TEMPLATES, getTemplate, sampleFor } from '../templates/index.jsx'
import { createPortfolio, updatePortfolio } from '../services/portfolioService'
import { ResumeError, parseResume } from '../services/resumeParser'
import { FREE_PLAN_LIMITS } from '../config'

const NO_RESUME = { status: 'idle', fileName: '', result: null, error: '' }

export default function CreatePortfolio() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const toast = useToast()
  const { items, loading } = usePortfolios()
  const initial = TEMPLATES.some((t) => t.id === params.get('template')) ? params.get('template') : TEMPLATES[0].id
  const [title, setTitle] = useState('My Portfolio')
  const titleEdited = useRef(false)
  const [templateId, setTemplateId] = useState(initial)
  const [category, setCategory] = useState('All')
  const [busy, setBusy] = useState(false)
  const [resume, setResume] = useState(NO_RESUME)

  const counts = useMemo(() => {
    const c = { All: TEMPLATES.length }
    TEMPLATES.forEach((t) => { c[t.category] = (c[t.category] || 0) + 1 })
    return c
  }, [])

  if (loading) return <Spinner />

  const atLimit = items.length >= FREE_PLAN_LIMITS.portfolios
  const selected = getTemplate(templateId)
  const visible = category === 'All' ? TEMPLATES : TEMPLATES.filter((t) => t.category === category)
  const parsing = resume.status === 'parsing'

  const handleFile = async (file) => {
    setResume({ status: 'parsing', fileName: file.name, result: null, error: '' })
    try {
      const result = await parseResume(file, selected.defaultAccent)
      setResume({ status: 'done', fileName: file.name, result, error: '' })
      const first = result.data.personal.name.split(' ')[0]
      if (first && !titleEdited.current) setTitle(`${first}’s Portfolio`)
    } catch (err) {
      setResume({
        status: 'error', fileName: '', result: null,
        error: err instanceof ResumeError ? err.message : 'Something went wrong reading this file. Please try another one.',
      })
    }
  }

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    try {
      const p = await createPortfolio({ title, templateId })
      if (resume.result) {
        const data = { ...resume.result.data, theme: { ...resume.result.data.theme, accent: selected.defaultAccent } }
        try {
          await updatePortfolio(p.id, { data })
        } catch (err) {
          toast(`Portfolio created, but your resume details couldn’t be saved: ${err.message}`, 'err')
        }
      }
      navigate(`/dashboard/editor/${p.id}`)
    } catch (err) {
      toast(err.message, 'err')
      setBusy(false)
    }
  }

  return (
    <>
      <div className="db-ph">
        <div>
          <h1>Create portfolio</h1>
          <p>Pick a template, optionally upload your resume, then open the editor. You can switch templates any time.</p>
        </div>
      </div>

      {atLimit && (
        <p className="db-hint bad">
          You have {items.length} of {FREE_PLAN_LIMITS.portfolios} portfolios on the free plan. <Link to="/dashboard/portfolios">Delete one</Link> to create another.
        </p>
      )}

      <form onSubmit={submit} className="db-form">
        {/* Stays on screen while scrolling, so the user never has to hunt for the button. */}
        <div className="cp-bar">
          <label className="db-field">
            <span>Portfolio name</span>
            <input
              className="db-input" value={title} maxLength={60} required
              onChange={(e) => { titleEdited.current = true; setTitle(e.target.value) }}
            />
          </label>
          <div className="cp-picked">
            <span>Selected template</span>
            <b>{selected.name}</b>
          </div>
          <button className="db-btn primary" type="submit" disabled={busy || atLimit || parsing}>
            {busy ? 'Creating…' : parsing ? 'Reading resume…' : 'Create and open editor'}
          </button>
        </div>

        <ResumeUpload state={resume} onFile={handleFile} onClear={() => setResume(NO_RESUME)} />

        <div className="db-chips" role="tablist" aria-label="Template categories">
          {CATEGORIES.map((c) => (
            <button
              type="button" key={c} role="tab" aria-selected={category === c}
              className={`db-chip${category === c ? ' on' : ''}`}
              onClick={() => setCategory(c)}
            >
              {c}<small>{counts[c] || 0}</small>
            </button>
          ))}
        </div>

        <div className="db-grid" role="radiogroup" aria-label="Template">
          {visible.map((t) => (
            <button
              type="button"
              key={t.id}
              role="radio"
              aria-checked={templateId === t.id}
              className={`db-card db-pick${templateId === t.id ? ' selected' : ''}`}
              onClick={() => setTemplateId(t.id)}
            >
              <TemplateThumb templateId={t.id} data={sampleFor(t)} />
              <div className="db-pick-meta">
                <span><b>{t.name}</b><small>{t.tagline}</small></span>
                {templateId === t.id && <Check size={18} />}
              </div>
            </button>
          ))}
        </div>
      </form>
    </>
  )
}