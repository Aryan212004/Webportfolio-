import { Avatar, SectionBody, Socials, getSections } from './blocks.jsx'
import { SECTION_LABELS } from '../data/sampleData'

export default function CleanMinimal({ data }) {
  const p = data.personal
  const sections = getSections(data)

  return (
    <div className="tpl tpl-cm" style={{ '--accent': data.theme.accent }}>
      <div className="cm-wrap">
        <header className="cm-hero">
          <Avatar data={data} />
          <h1>{p.name}</h1>
          <h2>{p.title}</h2>
          {p.summary && <p>{p.summary}</p>}
          <Socials data={data} />
        </header>

        {sections.map((k) => (
          <section key={k} data-sec={k} className="cm-sec">
            <h3>{SECTION_LABELS[k]}</h3>
            <div><SectionBody name={k} data={data} /></div>
          </section>
        ))}

        <footer className="cm-foot">© {new Date().getFullYear()} {p.name}</footer>
      </div>
    </div>
  )
}
