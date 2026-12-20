import { ArrowDown, ArrowRight, ArrowUpRight, Check, FileText, LayoutTemplate, Globe2, Menu, Sparkles, X } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { INTERNATIONAL_ENABLED, PLAN } from '../config'
import '../pricing.css'

const templates = [
  { name: 'Developer Dark', type: 'For developers', style: 'dark', tag: 'Popular' },
  { name: 'Clean Minimal', type: 'For everyone', style: 'light', tag: 'Simple' },
  { name: 'Creative Studio', type: 'For creatives', style: 'color', tag: 'Bold' },
]

const footerLinksStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '24px',
  flexWrap: 'wrap',
}

const guideLinksStyle = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: '10px 24px',
  padding: '0 0 32px',
  fontSize: '.85rem',
}

function FooterLink({ to, children }) {
  const [hover, setHover] = useState(false)
  return (
    <Link
      to={to}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        color: hover ? '#d4f55a' : 'inherit',
        opacity: hover ? 1 : 0.8,
        textDecoration: 'none',
        whiteSpace: 'nowrap',
        transition: 'color 0.15s ease, opacity 0.15s ease',
      }}
    >
      {children}
    </Link>
  )
}

function Logo() {
  return <a className="brand" href="#top"><span className="brand-mark">W</span><span>web<span className="brand-light">portfolio</span></span></a>
}

function TemplatePreview({ style }) {
  return (
    <div className={`template-art ${style}`}>
      <div className="preview-top"><span /><span /><span /></div>
      <div className="preview-content">
        <div className="preview-copy">
          <div className="preview-kicker" />
          <div className="preview-heading" />
          <div className="preview-heading short" />
          <div className="preview-lines"><i /><i /><i /></div>
          <div className="preview-button" />
        </div>
        <div className="preview-avatar">A</div>
      </div>
    </div>
  )
}

// Visitors in India see rupees first, everyone else sees dollars. They can switch with the toggle.
function defaultRegion() {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''
    return tz === 'Asia/Kolkata' || tz === 'Asia/Calcutta' ? 'IN' : 'INTL'
  } catch {
    return 'IN'
  }
}

function PricingSection({ onStart }) {
  const [region, setRegion] = useState(defaultRegion)
  const india = region === 'IN'
  const price = india ? `₹${PLAN.priceInr}` : `$${PLAN.priceUsd.toFixed(2)}`

  return (
    <section className="section container pricing-wrap" id="pricing">
      <div className="section-heading">
        <div className="section-kicker">SIMPLE PRICING</div>
        <h2>One price. <span>No surprises.</span></h2>
        <p>Build and edit for free. Pay only for each portfolio you publish, and cancel any time.</p>
      </div>

      <div className="pricing-toggle" role="tablist" aria-label="Currency">
        <button type="button" role="tab" aria-selected={india} className={india ? 'on' : ''} onClick={() => setRegion('IN')}>₹ INR · India</button>
        <button type="button" role="tab" aria-selected={!india} className={!india ? 'on' : ''} onClick={() => setRegion('INTL')}>$ USD · International</button>
      </div>

      <div className="pricing-card">
        <span className="pricing-badge">{PLAN.trialDays}-DAY FREE TRIAL</span>
        <div className="pricing-price"><b>{price}</b><span>/ month per portfolio</span></div>
        <p className="pricing-sub">Try your first portfolio free for {PLAN.trialDays} days.</p>

        {!india && !INTERNATIONAL_ENABLED && (
          <p className="pricing-notice">
            International card payments are being enabled. Subscribers in India can start today with UPI AutoPay or a card.
          </p>
        )}

        <ul className="pricing-list">
          <li><Check size={16} />Your own public portfolio link</li>
          <li><Check size={16} />Import your resume from PDF or DOCX</li>
          <li><Check size={16} />Every template, switch any time</li>
          <li><Check size={16} />Edit and update whenever you like</li>
          <li><Check size={16} />Drafts and previews are free</li>
          <li><Check size={16} />Cancel from your dashboard, no questions</li>
        </ul>

        <button className="button button-primary button-large" onClick={onStart}>
          Start free trial <ArrowRight size={17} />
        </button>

        <p className="pricing-fine">
          {india
            ? `You approve UPI AutoPay or a card when you publish. A ₹5 verification payment is refunded automatically, and your first ₹${PLAN.priceInr} is charged only after the trial. Cancel before it ends and you pay nothing.`
            : 'Pay by international credit or debit card. Cancel before the trial ends and you pay nothing.'}
        </p>
      </div>
    </section>
  )
}

function Landing() {
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)

  const goToLogin = () => navigate('/login')
  const goToSignup = () => navigate('/signup')

  return (
    <div id="top">
      <header className="site-header">
        <div className="container nav-wrap">
          <Logo />
          <button className="mobile-menu" aria-label="Toggle navigation" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
          <nav className={menuOpen ? 'nav-links open' : 'nav-links'}>
            <a href="#templates" onClick={() => setMenuOpen(false)}>Templates</a>
            <a href="#how-it-works" onClick={() => setMenuOpen(false)}>How it works</a>
            <a href="#features" onClick={() => setMenuOpen(false)}>Features</a>
            <a href="#pricing" onClick={() => setMenuOpen(false)}>Pricing</a>
          </nav>
          <div className="nav-actions">
            <button className="login-link" onClick={goToLogin}>Log in</button>
            <button className="button button-primary nav-cta" onClick={goToSignup}>Create portfolio <ArrowUpRight size={16} /></button>
          </div>
        </div>
      </header>

      <main>
        <section className="hero container">
          <div className="hero-glow" />
          <div className="eyebrow"><span className="status-dot" /> YOUR PROFESSIONAL STORY, ONLINE</div>
          <h1>Turn your resume into a<br /><span>beautiful</span> portfolio website.</h1>
          <p className="hero-description">Upload your resume, choose a template, edit your details and publish your own portfolio link in minutes. No coding or design skills needed.</p>
          <div className="hero-actions">
            <button className="button button-primary button-large" onClick={() => document.querySelector('#templates')?.scrollIntoView({ behavior: 'smooth' })}>Explore templates <ArrowRight size={17} /></button>
            <a className="button button-secondary button-large" href="#how-it-works">See how it works <ArrowDown size={16} /></a>
          </div>
          <p className="microcopy">No coding. No design skills. Just you and your work. Try it free for {PLAN.trialDays} days.</p>

          <div className="browser-frame">
            <div className="browser-bar">
              <div className="browser-dots"><i /><i /><i /></div>
              <div className="browser-address"><Globe2 size={11} /> webportfolio.website/p/logan</div>
              <div className="browser-menu">•••</div>
            </div>
            <div className="portfolio-demo">
              <div className="demo-nav"><b>LG.</b><span>ABOUT&nbsp;&nbsp;&nbsp; WORK&nbsp;&nbsp;&nbsp; CONTACT</span></div>
              <div className="demo-main">
                <div className="demo-text">
                  <div className="demo-label">HELLO, I'M LOGAN</div>
                  <h2>Building digital<br /><em>experiences</em> that matter.</h2>
                  <p>Full-stack developer crafting thoughtful, useful and user-friendly digital products.</p>
                  <span className="demo-link">EXPLORE MY WORK <ArrowUpRight size={12} /></span>
                </div>
                <div className="demo-visual"><div className="demo-orbit orbit-one" /><div className="demo-orbit orbit-two" /><div className="demo-initials">LG</div><span className="demo-chip">AVAILABLE FOR WORK ↗</span></div>
              </div>
              <div className="demo-bottom"><span>SELECTED WORK — 2026</span><span>SCROLL TO EXPLORE ↓</span></div>
            </div>
          </div>
        </section>

        <section className="section container" id="features">
          <div className="section-heading">
            <div className="section-kicker">MADE FOR YOUR NEXT OPPORTUNITY</div>
            <h2>Everything you need<br />to <span>stand out.</span></h2>
            <p>A simple way to turn your experience, skills and projects into a website you're proud to share.</p>
          </div>
          <div className="feature-grid">
            <article className="feature-card"><div className="feature-icon"><FileText /></div><h3>Start with your resume</h3><p>Upload your resume and add your professional details without starting from a blank page.</p><span className="card-number">01</span></article>
            <article className="feature-card"><div className="feature-icon"><LayoutTemplate /></div><h3>Choose your style</h3><p>Pick from thoughtfully designed templates made for developers, students and professionals.</p><span className="card-number">02</span></article>
            <article className="feature-card"><div className="feature-icon"><Globe2 /></div><h3>Publish and share</h3><p>Get a personal Web Portfolio link that you can add to your resume, LinkedIn and applications.</p><span className="card-number">03</span></article>
          </div>
        </section>

        <section className="section templates-section" id="templates">
          <div className="container">
            <div className="section-heading">
              <div className="section-kicker">FIND YOUR LOOK</div>
              <h2>Good design. <span>Your personality.</span></h2>
              <p>Start with a template that fits your work. Choose one to preview your direction.</p>
            </div>
            <div className="template-grid">
              {templates.map((template) => (
                <button className="template-card" key={template.name} onClick={() => navigate('/dashboard/templates')}>
                  <div className="template-image-wrap"><TemplatePreview style={template.style} /><span className="template-tag">{template.tag}</span></div>
                  <div className="template-meta"><span><b>{template.name}</b><small>{template.type}</small></span><span className="template-arrow"><ArrowUpRight size={18} /></span></div>
                </button>
              ))}
            </div>
            <p className="template-note"><Sparkles size={14} /> More templates will be added as the platform grows.</p>
          </div>
        </section>

        <section className="section container" id="how-it-works">
          <div className="section-heading">
            <div className="section-kicker">THREE SIMPLE STEPS</div>
            <h2>From resume<br />to <span>website.</span></h2>
            <p>Skip the setup and spend your time showing what you can do.</p>
          </div>
          <div className="steps-grid">
            <article className="step"><span className="step-index">01 / UPLOAD</span><div className="step-line" /><h3>Add your details</h3><p>Upload your resume or enter your experience, skills, education and projects.</p></article>
            <article className="step"><span className="step-index">02 / PERSONALIZE</span><div className="step-line" /><h3>Choose a template</h3><p>Preview designs and make simple edits to your content and appearance.</p></article>
            <article className="step"><span className="step-index">03 / PUBLISH</span><div className="step-line" /><h3>Share your portfolio</h3><p>Publish your website and share your personal link with the world.</p></article>
          </div>
        </section>

        <PricingSection onStart={goToSignup} />

        <section className="container final-cta">
          <div className="cta-spark"><Sparkles size={18} /></div>
          <div className="section-kicker">YOUR NEXT CHAPTER STARTS HERE</div>
          <h2>Make your first impression count.</h2>
          <p>Your experience deserves more than a PDF attachment.</p>
          <button className="button button-primary button-large" onClick={goToSignup}>Get started <ArrowRight size={17} /></button>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <Logo />
          <span>© 2026 Web Portfolio. Built to help your work get noticed.</span>
          <nav style={footerLinksStyle} aria-label="Legal">
            <FooterLink to="/privacy">Privacy Policy</FooterLink>
            <FooterLink to="/terms">Terms of Service</FooterLink>
          </nav>
          <a href="#top">Back to top ↑</a>
        </div>
        <nav className="container" style={guideLinksStyle} aria-label="Guides">
          <FooterLink to="/resume-to-portfolio">Resume to portfolio</FooterLink>
          <FooterLink to="/portfolio-website-builder">Portfolio website builder</FooterLink>
          <FooterLink to="/portfolio-for-students">Portfolio for students</FooterLink>
          <FooterLink to="/portfolio-for-developers">Portfolio for developers</FooterLink>
        </nav>
      </footer>
    </div>
  )
}

export default Landing