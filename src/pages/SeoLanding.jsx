import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { PAGES } from '../seo/seoConfig.mjs'

const LANDING_PAGES = PAGES.filter((p) => p.landing)

function Logo() {
  return (
    <Link className="brand" to="/">
      <span className="brand-mark">W</span>
      <span>web<span className="brand-light">portfolio</span></span>
    </Link>
  )
}

const faqRow = { borderTop: '1px solid rgba(255,255,255,.12)', padding: '20px 0' }
const faqQuestion = { cursor: 'pointer', fontWeight: 600, fontSize: '1.05rem', listStylePosition: 'outside' }
const faqAnswer = { marginTop: 10, opacity: 0.8, lineHeight: 1.65, maxWidth: '68ch' }
const chip = {
  border: '1px solid rgba(255,255,255,.18)',
  borderRadius: 999,
  padding: '8px 16px',
  fontSize: '.9rem',
  textDecoration: 'none',
  color: 'inherit',
}

export default function SeoLanding({ page }) {
  const { landing } = page
  const related = LANDING_PAGES.filter((p) => p.path !== page.path)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [page.path])

  return (
    <div id="top">
      <header className="site-header">
        <div className="container nav-wrap">
          <Logo />
          <div className="nav-actions">
            <Link className="login-link" to="/login">Log in</Link>
            <Link className="button button-primary nav-cta" to="/signup">
              Create portfolio <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>
      </header>

      <main>
        <section className="container" style={{ padding: '72px 0 24px', textAlign: 'center' }}>
          <div className="section-kicker">{landing.kicker}</div>
          <h1
            style={{
              fontSize: 'clamp(2.1rem, 5.5vw, 3.9rem)',
              lineHeight: 1.06,
              letterSpacing: '-.03em',
              margin: '14px auto 18px',
              maxWidth: 880,
            }}
          >
            {page.h1}
          </h1>
          <p className="hero-description" style={{ margin: '0 auto 28px', maxWidth: 640 }}>{page.intro}</p>
          <Link className="button button-primary button-large" to="/signup">
            Create my portfolio <ArrowRight size={17} />
          </Link>
          <p className="microcopy" style={{ marginTop: 14 }}>
            Build and preview for free. ₹49 per month to publish, with a free trial.
          </p>
        </section>

        <section className="section container">
          <div className="section-heading">
            <h2>{landing.benefitsTitle}</h2>
          </div>
          <div className="feature-grid">
            {landing.benefits.map((b) => (
              <article className="feature-card" key={b.title}>
                <h3>{b.title}</h3>
                <p>{b.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="section container" style={{ maxWidth: 820 }}>
          <div className="section-heading">
            <h2>Common questions</h2>
          </div>
          <div>
            {landing.faq.map((item) => (
              <details key={item.q} style={faqRow}>
                <summary style={faqQuestion}>{item.q}</summary>
                <p style={faqAnswer}>{item.a}</p>
              </details>
            ))}
            <div style={{ borderTop: '1px solid rgba(255,255,255,.12)' }} />
          </div>
        </section>

        <section className="container" style={{ padding: '8px 0 56px', textAlign: 'center' }}>
          <p style={{ opacity: 0.7, marginBottom: 14 }}>More ways to use Web Portfolio</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
            {related.map((p) => (
              <Link key={p.path} to={p.path} style={chip}>{p.label}</Link>
            ))}
          </div>
        </section>

        <section className="container final-cta">
          <div className="section-kicker">READY WHEN YOU ARE</div>
          <h2>Make your first impression count.</h2>
          <p>Your experience deserves more than a PDF attachment.</p>
          <Link className="button button-primary button-large" to="/signup">
            Get started <ArrowRight size={17} />
          </Link>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <Logo />
          <span>© 2026 Web Portfolio. Built to help your work get noticed.</span>
          <nav style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }} aria-label="Legal">
            <Link to="/privacy" style={{ color: 'inherit', textDecoration: 'none', opacity: 0.8 }}>Privacy Policy</Link>
            <Link to="/terms" style={{ color: 'inherit', textDecoration: 'none', opacity: 0.8 }}>Terms of Service</Link>
          </nav>
          <a href="#top">Back to top ↑</a>
        </div>
      </footer>
    </div>
  )
}