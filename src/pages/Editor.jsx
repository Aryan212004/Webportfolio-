import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowDown, ArrowLeft, ArrowUp, Eye, EyeOff, Globe, GlobeLock, Plus, Save, Trash2, Upload, X } from 'lucide-react'
import { Spinner, EmptyState } from '../components/ui.jsx'
import PublishModal from '../components/PublishModal.jsx'
import { useToast } from '../components/Toast.jsx'
import { TEMPLATES, TemplateRenderer } from '../templates/index.jsx'
import { SECTION_LABELS, uid } from '../data/sampleData'
import { getPortfolio, unpublishPortfolio, updatePortfolio } from '../services/portfolioService'

const ACCENTS = ['#c8f542', '#38bdf8', '#a78bfa', '#ff6b3d', '#f472b6', '#2563eb', '#10b981', '#f5b301']

/* ---------- small building blocks (defined outside Editor so inputs keep focus) ---------- */

function Field({ label, value, onChange, type = 'text', textarea, rows = 3, placeholder, wide }) {
  return (
    <label className="db-field" style={wide ? { gridColumn: '1 / -1' } : undefined}>
      <span>{label}</span>
      {textarea ? (
        <textarea className="db-textarea" rows={rows} value={value || ''} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input className="db-input" type={type} value={value || ''} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
      )}
    </label>
  )
}

function ListEditor({ title, items, onChange, fields, blank, itemLabel }) {
  const update = (i, key, value) => onChange(items.map((it, x) => (x === i ? { ...it, [key]: value } : it)))
  const remove = (i) => {
    if (window.confirm('Delete this entry?')) onChange(items.filter((_, x) => x !== i))
  }
  return (
    <section className="ed-group">
      <div className="ed-group-head">
        <h4>{title}</h4>
        <button type="button" className="db-btn sm" onClick={() => onChange([...items, { ...blank, id: uid() }])}>
          <Plus size={14} />Add
        </button>
      </div>
      {items.length === 0 && <p className="db-muted small">Nothing here yet. This section stays hidden on your site until you add something.</p>}
      {items.map((it, i) => (
        <div className="ed-item" key={it.id}>
          <div className="ed-item-head">
            <b>{itemLabel(it) || 'Untitled'}</b>
            <button type="button" className="db-icon-btn danger" onClick={() => remove(i)} aria-label="Delete entry"><Trash2 size={15} /></button>
          </div>
          <div className="ed-grid">
            {fields.map((f) => (
              <Field key={f.key} label={f.label} textarea={f.textarea} wide={f.wide} value={it[f.key]} onChange={(v) => update(i, f.key, v)} placeholder={f.placeholder} />
            ))}
          </div>
        </div>
      ))}
    </section>
  )
}

function SkillsEditor({ skills, onChange }) {
  const [value, setValue] = useState('')
  const add = () => {
    const s = value.trim()
    setValue('')
    if (!s || skills.some((x) => x.toLowerCase() === s.toLowerCase())) return
    onChange([...skills, s])
  }
  return (
    <section className="ed-group">
      <h4>Skills</h4>
      <div className="ed-skill-add">
        <input
          className="db-input"
          value={value}
          placeholder="Type a skill and press Enter"
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add() } }}
        />
        <button type="button" className="db-btn" onClick={add}>Add</button>
      </div>
      <div className="ed-chips">
        {skills.map((s) => (
          <span className="ed-chip" key={s}>
            {s}
            <button type="button" aria-label={`Remove ${s}`} onClick={() => onChange(skills.filter((x) => x !== s))}><X size={12} /></button>
          </span>
        ))}
      </div>
    </section>
  )
}

function fileToAvatar(file) {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) return reject(new Error('Choose an image file (JPG, PNG or WebP).'))
    if (file.size > 5 * 1024 * 1024) return reject(new Error('The image must be under 5 MB.'))
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      const size = 256
      const canvas = document.createElement('canvas')
      canvas.width = size
      canvas.height = size
      const m = Math.min(img.width, img.height)
      canvas.getContext('2d').drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, size, size)
      URL.revokeObjectURL(url)
      resolve(canvas.toDataURL('image/jpeg', 0.85))
    }
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('That image could not be read.')) }
    img.src = url
    return undefined
  })
}

/* ---------- tabs ---------- */

function BasicsTab({ data, setPersonal, setData, toast }) {
  const p = data.personal
  const onAvatar = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      setPersonal('avatar', await fileToAvatar(file))
    } catch (err) {
      toast(err.message, 'err')
    }
  }
  const setSocial = (k, v) => setData((d) => ({ ...d, socialLinks: { ...d.socialLinks, [k]: v } }))

  return (
    <>
      <section className="ed-group">
        <h4>Profile picture</h4>
        <div className="ed-avatar-row">
          {p.avatar ? <img src={p.avatar} alt="" /> : <span className="ed-avatar-ph">{(p.name || '?')[0]}</span>}
          <label className="db-btn sm"><Upload size={14} />Upload<input type="file" accept="image/*" hidden onChange={onAvatar} /></label>
          {p.avatar && <button type="button" className="db-btn sm" onClick={() => setPersonal('avatar', '')}>Remove</button>}
        </div>
      </section>

      <section className="ed-group">
        <h4>Introduction</h4>
        <div className="ed-grid">
          <Field label="Full name" value={p.name} onChange={(v) => setPersonal('name', v)} />
          <Field label="Professional title" value={p.title} onChange={(v) => setPersonal('title', v)} />
          <Field wide textarea rows={2} label="One-line introduction" value={p.summary} onChange={(v) => setPersonal('summary', v)} />
          <Field wide textarea rows={6} label="About me" value={data.about} onChange={(v) => setData((d) => ({ ...d, about: v }))} />
        </div>
      </section>

      <section className="ed-group">
        <h4>Contact</h4>
        <div className="ed-grid">
          <Field label="Email" type="email" value={p.email} onChange={(v) => setPersonal('email', v)} />
          <Field label="Phone" value={p.phone} onChange={(v) => setPersonal('phone', v)} />
          <Field wide label="Location" value={p.location} onChange={(v) => setPersonal('location', v)} />
        </div>
      </section>

      <section className="ed-group">
        <h4>Social links</h4>
        <div className="ed-grid">
          <Field label="GitHub" value={data.socialLinks.github} placeholder="https://github.com/you" onChange={(v) => setSocial('github', v)} />
          <Field label="LinkedIn" value={data.socialLinks.linkedin} placeholder="https://linkedin.com/in/you" onChange={(v) => setSocial('linkedin', v)} />
          <Field label="X / Twitter" value={data.socialLinks.twitter} onChange={(v) => setSocial('twitter', v)} />
          <Field label="Website" value={data.socialLinks.website} onChange={(v) => setSocial('website', v)} />
        </div>
      </section>
    </>
  )
}

function ResumeTab({ data, setData }) {
  const set = (key) => (value) => setData((d) => ({ ...d, [key]: value }))
  return (
    <>
      <SkillsEditor skills={data.skills} onChange={set('skills')} />
      <ListEditor
        title="Experience" items={data.experience} onChange={set('experience')}
        blank={{ role: '', company: '', start: '', end: '', details: '' }}
        itemLabel={(e) => [e.role, e.company].filter(Boolean).join(' at ')}
        fields={[
          { key: 'role', label: 'Job title' }, { key: 'company', label: 'Company' },
          { key: 'start', label: 'Start', placeholder: 'Jan 2024' }, { key: 'end', label: 'End', placeholder: 'Present' },
          { key: 'details', label: 'What you did', textarea: true, wide: true },
        ]}
      />
      <ListEditor
        title="Education" items={data.education} onChange={set('education')}
        blank={{ institution: '', degree: '', year: '' }}
        itemLabel={(e) => e.degree || e.institution}
        fields={[
          { key: 'institution', label: 'Institution', wide: true }, { key: 'degree', label: 'Degree' }, { key: 'year', label: 'Graduation year' },
        ]}
      />
      <ListEditor
        title="Projects" items={data.projects} onChange={set('projects')}
        blank={{ name: '', description: '', link: '' }}
        itemLabel={(e) => e.name}
        fields={[
          { key: 'name', label: 'Project name' }, { key: 'link', label: 'Link', placeholder: 'https://…' },
          { key: 'description', label: 'Description', textarea: true, wide: true },
        ]}
      />
      <ListEditor
        title="Certifications" items={data.certifications} onChange={set('certifications')}
        blank={{ name: '', issuer: '', year: '' }}
        itemLabel={(e) => e.name}
        fields={[
          { key: 'name', label: 'Certification', wide: true }, { key: 'issuer', label: 'Issued by' }, { key: 'year', label: 'Year' },
        ]}
      />
    </>
  )
}

function DesignTab({ draft, setDraft, setData }) {
  const { data } = draft
  const order = data.sectionOrder
  const move = (i, dir) => {
    const j = i + dir
    if (j < 0 || j >= order.length) return
    const next = [...order]
    ;[next[i], next[j]] = [next[j], next[i]]
    setData((d) => ({ ...d, sectionOrder: next }))
  }
  const toggle = (k) => setData((d) => ({ ...d, sectionVisibility: { ...d.sectionVisibility, [k]: !d.sectionVisibility[k] } }))
  const setAccent = (c) => setData((d) => ({ ...d, theme: { ...d.theme, accent: c } }))

  return (
    <>
      <section className="ed-group">
        <h4>Template</h4>
        <div className="ed-templates">
          {TEMPLATES.map((t) => (
            <button
              type="button" key={t.id}
              className={`ed-tpl${draft.templateId === t.id ? ' selected' : ''}`}
              onClick={() => setDraft((d) => ({ ...d, templateId: t.id }))}
            >
              <b>{t.name}</b><small>{t.tagline}</small>
            </button>
          ))}
        </div>
        <p className="db-muted small">Switching templates never changes your content.</p>
      </section>

      <section className="ed-group">
        <h4>Accent color</h4>
        <div className="ed-colors">
          {ACCENTS.map((c) => (
            <button
              type="button" key={c} aria-label={`Use ${c}`}
              className={data.theme.accent === c ? 'on' : ''} style={{ background: c }}
              onClick={() => setAccent(c)}
            />
          ))}
          <input type="color" value={data.theme.accent} onChange={(e) => setAccent(e.target.value)} aria-label="Custom color" />
        </div>
      </section>

      <section className="ed-group">
        <h4>Sections</h4>
        <p className="db-muted small">Show, hide and reorder the sections of your site.</p>
        {order.map((k, i) => (
          <div className="ed-section-row" key={k}>
            <span className={data.sectionVisibility[k] ? '' : 'off'}>{SECTION_LABELS[k]}</span>
            <span>
              <button type="button" className="db-icon-btn" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up"><ArrowUp size={15} /></button>
              <button type="button" className="db-icon-btn" onClick={() => move(i, 1)} disabled={i === order.length - 1} aria-label="Move down"><ArrowDown size={15} /></button>
              <button type="button" className="db-icon-btn" onClick={() => toggle(k)} aria-label={data.sectionVisibility[k] ? 'Hide section' : 'Show section'}>
                {data.sectionVisibility[k] ? <Eye size={15} /> : <EyeOff size={15} />}
              </button>
            </span>
          </div>
        ))}
      </section>
    </>
  )
}

/* ---------- editor ---------- */

export default function Editor() {
  const { id } = useParams()
  const navigate = useNavigate()
  const toast = useToast()

  const [portfolio, setPortfolio] = useState(null)
  const [draft, setDraft] = useState(null)
  const [savedStr, setSavedStr] = useState('')
  const [loading, setLoading] = useState(true)
  const [missing, setMissing] = useState(false)
  const [tab, setTab] = useState('basics')
  const [view, setView] = useState('edit')
  const [full, setFull] = useState(false)
  const [saving, setSaving] = useState(false)
  const [publishing, setPublishing] = useState(false)

  useEffect(() => {
    getPortfolio(id)
      .then((p) => {
        if (!p) { setMissing(true); return }
        const d = { title: p.title, templateId: p.templateId, data: p.data }
        setPortfolio(p)
        setDraft(d)
        setSavedStr(JSON.stringify(d))
      })
      .finally(() => setLoading(false))
  }, [id])

  const dirty = !!draft && JSON.stringify(draft) !== savedStr

  // Warn before closing the tab with unsaved work.
  useEffect(() => {
    if (!dirty) return undefined
    const onBeforeUnload = (e) => { e.preventDefault(); e.returnValue = '' }
    window.addEventListener('beforeunload', onBeforeUnload)
    return () => window.removeEventListener('beforeunload', onBeforeUnload)
  }, [dirty])

  const setData = (fn) => setDraft((d) => ({ ...d, data: fn(d.data) }))
  const setPersonal = (k, v) => setData((d) => ({ ...d, personal: { ...d.personal, [k]: v } }))

  const save = async () => {
    setSaving(true)
    try {
      const p = await updatePortfolio(id, draft)
      setPortfolio(p)
      setSavedStr(JSON.stringify(draft))
      toast('Changes saved')
      return true
    } catch (e) {
      toast(e.message, 'err')
      return false
    } finally {
      setSaving(false)
    }
  }

  // Cmd/Ctrl + S saves.
  const saveRef = useRef(save)
  saveRef.current = save
  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
        e.preventDefault()
        saveRef.current()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const goBack = () => {
    if (dirty && !window.confirm('You have unsaved changes. Leave without saving?')) return
    navigate('/dashboard/portfolios')
  }

  const startPublish = async () => {
    if (dirty && !(await save())) return
    setPublishing(true)
  }

  const unpublish = async () => {
    try {
      setPortfolio(await unpublishPortfolio(id))
      toast('Unpublished')
    } catch (e) {
      toast(e.message, 'err')
    }
  }

  if (loading) return <div className="db db-editor"><Spinner /></div>
  if (missing) {
    return (
      <div className="db db-editor">
        <EmptyState title="Portfolio not found" text="It may have been deleted.">
          <Link to="/dashboard/portfolios" className="db-btn primary">Back to my portfolios</Link>
        </EmptyState>
      </div>
    )
  }

  const tabs = [['basics', 'Basics'], ['resume', 'Resume'], ['design', 'Design']]

  return (
    <div className="db db-editor">
      <header className="ed-bar">
        <button className="db-btn sm" onClick={goBack}><ArrowLeft size={14} />Back</button>
        <input
          className="db-input ed-title" value={draft.title} maxLength={60} aria-label="Portfolio name"
          onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value }))}
        />
        <span className={`ed-status${dirty ? ' dirty' : ''}`}>{dirty ? 'Unsaved changes' : 'All changes saved'}</span>
        <div className="ed-bar-actions">
          <button className="db-btn sm" onClick={() => setFull(true)}><Eye size={14} />Preview</button>
          <button className="db-btn sm" onClick={save} disabled={!dirty || saving}><Save size={14} />{saving ? 'Saving…' : 'Save changes'}</button>
          {portfolio.isPublished ? (
            <button className="db-btn sm" onClick={unpublish}><GlobeLock size={14} />Unpublish</button>
          ) : (
            <button className="db-btn sm primary" onClick={startPublish}><Globe size={14} />Publish</button>
          )}
        </div>
      </header>

      <div className="ed-mobile-tabs">
        <button className={view === 'edit' ? 'on' : ''} onClick={() => setView('edit')}>Edit</button>
        <button className={view === 'preview' ? 'on' : ''} onClick={() => setView('preview')}>Live preview</button>
      </div>

      <div className="ed-body" data-view={view}>
        <div className="ed-panel">
          <div className="ed-tabs">
            {tabs.map(([key, label]) => (
              <button key={key} className={tab === key ? 'on' : ''} onClick={() => setTab(key)}>{label}</button>
            ))}
          </div>
          <div className="ed-scroll">
            {tab === 'basics' && <BasicsTab data={draft.data} setPersonal={setPersonal} setData={setData} toast={toast} />}
            {tab === 'resume' && <ResumeTab data={draft.data} setData={setData} />}
            {tab === 'design' && <DesignTab draft={draft} setDraft={setDraft} setData={setData} />}
          </div>
        </div>
        <div className="ed-preview">
          <div className="ed-preview-frame">
            <TemplateRenderer templateId={draft.templateId} data={draft.data} />
          </div>
        </div>
      </div>

      {full && (
        <div className="ed-full">
          <div className="ed-full-bar">
            <span>Preview, not public yet{dirty ? ' (includes unsaved changes)' : ''}</span>
            <button className="db-btn sm" onClick={() => setFull(false)}><X size={14} />Close preview</button>
          </div>
          <div className="ed-full-scroll"><TemplateRenderer templateId={draft.templateId} data={draft.data} /></div>
        </div>
      )}

      {publishing && (
        <PublishModal
          portfolio={portfolio}
          onClose={() => setPublishing(false)}
          onDone={(p) => { setPortfolio(p); setPublishing(false) }}
        />
      )}
    </div>
  )
}
