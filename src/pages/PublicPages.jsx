import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { Spinner } from '../components/ui.jsx'
import { TemplateRenderer } from '../templates/index.jsx'
import { getPortfolio, getPublishedByUsername, recordVisit } from '../services/portfolioService'

export function NotFound() {
  return (
    <div className="db db-notfound">
      <h1>404</h1>
      <p>This page doesn’t exist, or the portfolio is no longer published.</p>
      <Link to="/" className="db-btn primary">Go to Web Portfolio</Link>
    </div>
  )
}

function setMeta(attr, key, content) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

// Owner-only preview of the saved version (works for drafts).
export function PreviewPage() {
  const { id } = useParams()
  const [state, setState] = useState({ loading: true, p: null })

  useEffect(() => {
    getPortfolio(id).then((p) => setState({ loading: false, p }))
  }, [id])

  if (state.loading) return <div className="db db-notfound"><Spinner /></div>
  if (!state.p) return <NotFound />

  return (
    <div className="pv-wrap">
      <div className="pv-bar db">
        <Link to={`/dashboard/editor/${state.p.id}`} className="db-btn sm"><ArrowLeft size={14} />Back to editor</Link>
        <span>Preview of the saved version{state.p.isPublished ? '' : ', not public yet'}</span>
      </div>
      <TemplateRenderer templateId={state.p.templateId} data={state.p.data} />
    </div>
  )
}

// Public page for a published portfolio: /p/:username
// In production the same component is served from username.webportfolio.in (Phase 7).
export function PublicPortfolio() {
  const { username } = useParams()
  const [state, setState] = useState({ loading: true, p: null })

  useEffect(() => {
    getPublishedByUsername(username).then((p) => {
      setState({ loading: false, p })
      if (p) recordVisit(p.id)
    })
  }, [username])

  useEffect(() => {
    const p = state.p
    if (!p) return undefined
    const { name, title, summary, avatar } = p.data.personal
    const heading = [name, title].filter(Boolean).join(' · ')
    const description = summary || p.data.about?.slice(0, 160) || `${name}'s portfolio`
    const previous = document.title
    document.title = heading || 'Portfolio'
    setMeta('name', 'description', description)
    setMeta('property', 'og:title', heading)
    setMeta('property', 'og:description', description)
    setMeta('property', 'og:type', 'website')
    if (avatar) setMeta('property', 'og:image', avatar)
    return () => { document.title = previous }
  }, [state.p])

  if (state.loading) return <div className="db db-notfound"><Spinner /></div>
  if (!state.p) return <NotFound />

  return (
    <>
      <TemplateRenderer templateId={state.p.templateId} data={state.p.data} />
      <a className="pv-badge" href="/">Made with Web Portfolio</a>
    </>
  )
}
