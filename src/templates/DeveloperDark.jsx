import { Avatar, SectionBody, SectionNav, Socials, getSections } from './blocks.jsx'
import { SECTION_LABELS } from '../data/sampleData'

export default function DeveloperDark({ data }) {
  const p = data.personal
  const sections = getSections(data)
  const first = (p.name || 'me').split(' ')[0]

  return (
    <div className="tpl tpl-dd" style={{ '--accent': data.theme.accent }}>
      <header className="dd-nav">
        <b>&lt;{first} /&gt;</b>
        <SectionNav sections={sections} />
      </header>

      <section className="dd-hero">
        <Avatar data={data} />
        <p className="dd-prompt">$ whoami</p>
        <h1>{p.name}</h1>
        <h2>{p.title}</h2>
        {p.summary && <p className="dd-sum">{p.summary}</p>}
        <Socials data={data} />
      </section>

      {sections.map((k) => (
        <section key={k} data-sec={k} className="dd-section">
          <h3>// {SECTION_LABELS[k].toLowerCase()}</h3>
          <SectionBody name={k} data={data} />
        </section>
      ))}

      <footer className="dd-foot">© {new Date().getFullYear()} {p.name}</footer>
    </div>
  )
}
