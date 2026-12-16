import { SECTION_LABELS } from '../data/sampleData'

export const initials = (name = '') =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('') || '?'

// Only allow http(s) links so user input can never become a javascript: URL.
export function safeUrl(input) {
  const v = (input || '').trim()
  if (!v) return ''
  if (/^https?:\/\//i.test(v)) return v
  if (/^[a-z][a-z0-9+.-]*:/i.test(v)) return ''
  return 'https://' + v
}

const SOCIAL_LABELS = { github: 'GitHub', linkedin: 'LinkedIn', twitter: 'X / Twitter', website: 'Website' }

export function socialList(data) {
  return Object.entries(data.socialLinks || {})
    .map(([k, v]) => ({ label: SOCIAL_LABELS[k] || k, url: safeUrl(v) }))
    .filter((s) => s.url)
}

const filled = (a) => Array.isArray(a) && a.length > 0

export function sectionHasContent(key, data) {
  switch (key) {
    case 'about': return !!data.about?.trim()
    case 'skills': return filled(data.skills)
    case 'experience': return filled(data.experience)
    case 'education': return filled(data.education)
    case 'projects': return filled(data.projects)
    case 'certifications': return filled(data.certifications)
    case 'contact': {
      const p = data.personal
      return !!(p.email || p.phone || p.location || socialList(data).length)
    }
    default: return false
  }
}

// Sections that are visible, have content, and follow the user's chosen order.
export function getSections(data) {
  return (data.sectionOrder || []).filter((k) => data.sectionVisibility?.[k] && sectionHasContent(k, data))
}

export function Avatar({ data }) {
  const p = data.personal
  if (p.avatar) return <img className="t-avatar" src={p.avatar} alt={p.name} />
  return <div className="t-avatar" aria-hidden="true">{initials(p.name)}</div>
}

export function Socials({ data }) {
  const list = socialList(data)
  if (!list.length) return null
  return (
    <div className="t-socials">
      {list.map((s) => (
        <a key={s.label} href={s.url} target="_blank" rel="noopener noreferrer">{s.label}</a>
      ))}
    </div>
  )
}

export function SectionNav({ sections }) {
  const go = (e, key) => {
    e.preventDefault()
    e.currentTarget.closest('.tpl')?.querySelector(`[data-sec="${key}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
  return (
    <nav>
      {sections.map((k) => (
        <a key={k} href={`#${k}`} onClick={(e) => go(e, k)}>{SECTION_LABELS[k]}</a>
      ))}
    </nav>
  )
}

function Dates({ start, end }) {
  if (!start && !end) return null
  return <span className="t-meta">{[start, end].filter(Boolean).join(' – ')}</span>
}

export function SectionBody({ name, data }) {
  switch (name) {
    case 'about':
      return <p className="t-body">{data.about}</p>
    case 'skills':
      return <ul className="t-skills">{data.skills.map((s) => <li key={s}>{s}</li>)}</ul>
    case 'experience':
      return (
        <div className="t-list">
          {data.experience.map((e) => (
            <article className="t-item" key={e.id}>
              <div className="t-item-head"><h4>{e.role}</h4><Dates start={e.start} end={e.end} /></div>
              <p className="t-sub">{e.company}</p>
              {e.details && <p className="t-body">{e.details}</p>}
            </article>
          ))}
        </div>
      )
    case 'education':
      return (
        <div className="t-list">
          {data.education.map((e) => (
            <article className="t-item" key={e.id}>
              <div className="t-item-head"><h4>{e.degree}</h4>{e.year && <span className="t-meta">{e.year}</span>}</div>
              <p className="t-sub">{e.institution}</p>
            </article>
          ))}
        </div>
      )
    case 'projects':
      return (
        <div className="t-list t-projects">
          {data.projects.map((p) => {
            const url = safeUrl(p.link)
            return (
              <article className="t-item" key={p.id}>
                <div className="t-item-head">
                  <h4>{p.name}</h4>
                  {url && <a className="t-link" href={url} target="_blank" rel="noopener noreferrer">View project</a>}
                </div>
                {p.description && <p className="t-body">{p.description}</p>}
              </article>
            )
          })}
        </div>
      )
    case 'certifications':
      return (
        <div className="t-list">
          {data.certifications.map((c) => (
            <article className="t-item" key={c.id}>
              <div className="t-item-head"><h4>{c.name}</h4>{c.year && <span className="t-meta">{c.year}</span>}</div>
              {c.issuer && <p className="t-sub">{c.issuer}</p>}
            </article>
          ))}
        </div>
      )
    case 'contact': {
      const p = data.personal
      return (
        <div className="t-contact">
          {p.email && <a href={`mailto:${p.email}`}>{p.email}</a>}
          {p.phone && <span>{p.phone}</span>}
          {p.location && <span>{p.location}</span>}
          <Socials data={data} />
        </div>
      )
    }
    default:
      return null
  }
}
