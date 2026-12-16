import { Avatar, SectionBody, SectionNav, Socials, getSections } from './blocks.jsx'
import { SECTION_LABELS } from '../data/sampleData'

export default function CreativeStudio({ data }) {
  const p = data.personal
  const sections = getSections(data)

  return (
    <div className="tpl tpl-cs" style={{ '--accent': data.theme.accent }}>
      <section className="cs-hero">
        <div className="cs-top">
          <b>{p.name}</b>
          <SectionNav sections={sections} />
        </div>
        <h1>{p.name}</h1>
        <h2>{p.title}</h2>
        {p.summary && <p className="cs-sum">{p.summary}</p>}
        <Avatar data={data} />
      </section>

      <div className="cs-body">
        <Socials data={data} />
        {sections.map((k) => (
          <section key={k} data-sec={k} className="cs-sec">
            <h3>{SECTION_LABELS[k]}</h3>
            <SectionBody name={k} data={data} />
          </section>
        ))}
        <footer className="cs-foot">© {new Date().getFullYear()} {p.name}</footer>
      </div>
    </div>
  )
}
