import './layouts.css'
import { Avatar, SectionBody, SectionNav, Socials, getSections } from './blocks.jsx'
import { SECTION_LABELS } from '../data/sampleData'

const FONTS = {
  sans: "Inter, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
  serif: "Georgia, 'Times New Roman', serif",
  mono: "ui-monospace, 'SF Mono', Menlo, Consolas, monospace",
  rounded: "ui-rounded, 'SF Pro Rounded', Nunito, system-ui, sans-serif",
  grotesk: "'Helvetica Neue', Helvetica, Arial, sans-serif",
}

// Picks dark or white text for whatever accent colour the user chose.
function onColor(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec((hex || '').trim())
  if (!m) return '#0a0a0b'
  const n = parseInt(m[1], 16)
  const lum = (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255
  return lum > 0.6 ? '#0a0a0b' : '#ffffff'
}

function themeVars(config, data) {
  const t = config.theme
  const accent = data.theme.accent
  return {
    '--bg': t.bg,
    '--bg2': t.bg2 || t.bg,
    '--fg': t.fg,
    '--muted': t.muted,
    '--card': t.card,
    '--line': t.line,
    '--accent': accent,
    '--on-accent': onColor(accent),
    '--radius': `${t.radius ?? 12}px`,
    '--font': FONTS[t.font || 'sans'],
    '--bg-image': t.bgImage || 'none',
  }
}

/* ---------- small shared pieces ---------- */
const Head = ({ k }) => <h3 className="gt-h">{SECTION_LABELS[k]}</h3>
const Foot = ({ p }) => <footer className="gt-foot">© {new Date().getFullYear()} {p.name}</footer>
const Sum = ({ p }) => (p.summary ? <p className="gt-sum">{p.summary}</p> : null)

function Sec({ k, data }) {
  return (
    <section data-sec={k} className="gt-sec">
      <Head k={k} />
      <SectionBody name={k} data={data} />
    </section>
  )
}

/* ---------- layouts ---------- */
function Centered({ data }) {
  const p = data.personal
  const s = getSections(data)
  return (
    <div className="gt-wrap narrow">
      <header className="gt-hero center">
        <Avatar data={data} />
        <h1>{p.name}</h1>
        <h2>{p.title}</h2>
        <Sum p={p} />
        <Socials data={data} />
      </header>
      {s.map((k) => <Sec key={k} k={k} data={data} />)}
      <Foot p={p} />
    </div>
  )
}

function Split({ data }) {
  const p = data.personal
  const s = getSections(data)
  return (
    <>
      <aside className="gt-side">
        <div className="gt-side-in">
          <Avatar data={data} />
          <h1>{p.name}</h1>
          <h2>{p.title}</h2>
          <Sum p={p} />
          <SectionNav sections={s} />
          <Socials data={data} />
        </div>
      </aside>
      <main className="gt-main">
        {s.map((k) => <Sec key={k} k={k} data={data} />)}
        <Foot p={p} />
      </main>
    </>
  )
}

const WIDE = ['experience', 'projects']

function Cards({ data }) {
  const p = data.personal
  const s = getSections(data)
  return (
    <>
      <header className="gt-hero-band">
        <div className="gt-wrap gt-hero-flex">
          <Avatar data={data} />
          <div className="gt-hero-text">
            <h1>{p.name}</h1>
            <h2>{p.title}</h2>
            <Sum p={p} />
            <Socials data={data} />
          </div>
        </div>
      </header>
      <div className="gt-wrap">
        <div className="gt-grid">
          {s.map((k) => (
            <section key={k} data-sec={k} className={`gt-card${WIDE.includes(k) ? ' gt-span-2' : ''}`}>
              <Head k={k} />
              <SectionBody name={k} data={data} />
            </section>
          ))}
        </div>
        <Foot p={p} />
      </div>
    </>
  )
}

function Timeline({ data }) {
  const p = data.personal
  const s = getSections(data)
  return (
    <div className="gt-wrap">
      <header className="gt-hero row">
        <div className="gt-hero-text">
          <h1>{p.name}</h1>
          <h2>{p.title}</h2>
          <Sum p={p} />
          <Socials data={data} />
        </div>
        <Avatar data={data} />
      </header>
      {s.map((k) => <Sec key={k} k={k} data={data} />)}
      <Foot p={p} />
    </div>
  )
}

const LEFT = ['about', 'skills', 'contact']

function Magazine({ data }) {
  const p = data.personal
  const s = getSections(data)
  return (
    <div className="gt-wrap wide">
      <header className="gt-mast">
        <div className="gt-kicker">{p.title}</div>
        <h1>{p.name}</h1>
        <Sum p={p} />
        <div className="gt-mast-foot">
          <Socials data={data} />
          <Avatar data={data} />
        </div>
      </header>
      <div className="gt-cols">
        <div>{s.filter((k) => LEFT.includes(k)).map((k) => <Sec key={k} k={k} data={data} />)}</div>
        <div>{s.filter((k) => !LEFT.includes(k)).map((k) => <Sec key={k} k={k} data={data} />)}</div>
      </div>
      <Foot p={p} />
    </div>
  )
}

function Terminal({ data }) {
  const p = data.personal
  const s = getSections(data)
  const slug = (p.name || 'me').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'me'
  return (
    <div className="gt-wrap wide">
      <div className="gt-window">
        <div className="gt-window-bar"><i /><i /><i /><span>~/{slug}</span></div>
        <div className="gt-window-body">
          <p className="gt-prompt">$ whoami</p>
          <h1>{p.name}</h1>
          <h2>{p.title}</h2>
          <Sum p={p} />
          <Socials data={data} />
          {s.map((k) => (
            <section key={k} data-sec={k} className="gt-sec">
              <h3 className="gt-h">$ cat {k}.md</h3>
              <SectionBody name={k} data={data} />
            </section>
          ))}
          <p className="gt-prompt">$ <span className="gt-cursor" /></p>
        </div>
      </div>
    </div>
  )
}

const SPAN = { about: 2, skills: 2, experience: 4, projects: 4, education: 2, certifications: 2, contact: 2 }

function Bento({ data }) {
  const p = data.personal
  const s = getSections(data)
  return (
    <div className="gt-wrap wide">
      <div className="gt-bento">
        <header className="gt-tile gt-hero-tile">
          <Avatar data={data} />
          <h1>{p.name}</h1>
          <h2>{p.title}</h2>
          <Sum p={p} />
          <Socials data={data} />
        </header>
        {s.map((k) => (
          <section key={k} data-sec={k} className="gt-tile" style={{ gridColumn: `span ${SPAN[k] || 2}` }}>
            <Head k={k} />
            <SectionBody name={k} data={data} />
          </section>
        ))}
      </div>
      <Foot p={p} />
    </div>
  )
}

function TopNav({ data }) {
  const p = data.personal
  const s = getSections(data)
  return (
    <>
      <header className="gt-topbar">
        <b>{p.name}</b>
        <SectionNav sections={s} />
      </header>
      <section className="gt-top-hero">
        <div className="gt-wrap wide gt-top-hero-in">
          <div className="gt-hero-text">
            <div className="gt-kicker">{p.title}</div>
            <h1>{p.name}</h1>
            <Sum p={p} />
            <Socials data={data} />
          </div>
          <Avatar data={data} />
        </div>
      </section>
      {s.map((k, i) => (
        <div key={k} className={`gt-band${i % 2 ? ' alt' : ''}`}>
          <div className="gt-wrap"><Sec k={k} data={data} /></div>
        </div>
      ))}
      <div className="gt-wrap"><Foot p={p} /></div>
    </>
  )
}

function Glass({ data }) {
  const p = data.personal
  const s = getSections(data)
  return (
    <div className="gt-wrap">
      <header className="gt-glass-card gt-hero center">
        <Avatar data={data} />
        <h1>{p.name}</h1>
        <h2>{p.title}</h2>
        <Sum p={p} />
        <Socials data={data} />
      </header>
      {s.map((k) => (
        <section key={k} data-sec={k} className="gt-glass-card">
          <Head k={k} />
          <SectionBody name={k} data={data} />
        </section>
      ))}
      <Foot p={p} />
    </div>
  )
}

function Brutal({ data }) {
  const p = data.personal
  const s = getSections(data)
  return (
    <div className="gt-wrap wide">
      <header className="gt-brut-hero">
        <h2>{p.title}</h2>
        <h1>{p.name}</h1>
        <Sum p={p} />
        <Socials data={data} />
        <Avatar data={data} />
      </header>
      <div className="gt-brut-grid">
        {s.map((k) => (
          <section key={k} data-sec={k} className={`gt-brut-box${WIDE.includes(k) ? ' span' : ''}`}>
            <Head k={k} />
            <SectionBody name={k} data={data} />
          </section>
        ))}
      </div>
      <Foot p={p} />
    </div>
  )
}

// Giant "Hi, I'm <first name>" headline with a portrait overlapping it.
// Works best with a transparent-background (cut-out) profile photo.
function Statement({ data }) {
  const p = data.personal
  const s = getSections(data)
  const first = (p.name || '').trim().split(/\s+/)[0] || 'there'
  return (
    <>
      <section className="gt-st-hero">
        <header className="gt-st-nav"><SectionNav sections={s} /></header>
        <h1 className="gt-st-title">Hi, I’m {first}</h1>
        <Avatar data={data} />
        <p className="gt-st-tag">{p.summary || p.title}</p>
        <div className="gt-st-cta"><Socials data={data} /></div>
      </section>
      {s.map((k, i) => (
        <div key={k} className={`gt-band${i % 2 ? ' alt' : ''}`}>
          <div className="gt-wrap"><Sec k={k} data={data} /></div>
        </div>
      ))}
      <div className="gt-wrap"><Foot p={p} /></div>
    </>
  )
}

const LAYOUTS = {
  centered: Centered, split: Split, cards: Cards, timeline: Timeline, magazine: Magazine,
  terminal: Terminal, bento: Bento, topnav: TopNav, glass: Glass, brutal: Brutal,
  statement: Statement,
}

export default function GenericTemplate({ data, config }) {
  const Layout = LAYOUTS[config.layout] || Centered
  return (
    <div className={`tpl gt gt-${config.layout}`} style={themeVars(config, data)}>
      <Layout data={data} />
    </div>
  )
}