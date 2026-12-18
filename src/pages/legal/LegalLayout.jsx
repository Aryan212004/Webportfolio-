import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import './legal.css'
import { APP_NAME, SUPPORT_EMAIL, LAST_UPDATED } from './legalConfig'

export default function LegalLayout({ title, children }) {
  useEffect(() => {
    window.scrollTo(0, 0)
    document.title = `${title} | ${APP_NAME}`
  }, [title])

  return (
    <div className="legal-page">
      <header className="legal-header">
        <Link to="/" className="legal-brand">
          <span className="legal-logo">W</span>
          <span>
            <strong>web</strong> portfolio
          </span>
        </Link>
        <Link to="/" className="legal-back">
          &larr; Back to site
        </Link>
      </header>

      <main className="legal-main">
        <h1>{title}</h1>
        <p className="legal-updated">Last updated: {LAST_UPDATED}</p>
        {children}
      </main>

      <footer className="legal-footer">
        <span>
          &copy; {new Date().getFullYear()} {APP_NAME}
        </span>
        <nav>
          <Link to="/privacy">Privacy Policy</Link>
          <Link to="/terms">Terms of Service</Link>
          <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>
        </nav>
      </footer>
    </div>
  )
}