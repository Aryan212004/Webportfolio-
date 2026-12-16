import { Avatar, SectionBody, getSections } from './blocks.jsx'
import { SECTION_LABELS } from '../data/sampleData'

const SIDE = ['skills', 'contact']

export default function Professional({ data }) {
  const p = data.personal
  const sections = getSections(data)
  const side = sections.filter((k) => SIDE.includes(k))
  const main = sections.filter((k) => !SIDE.includes(k))

  return (
    <div className="tpl tpl-pro" style={{ '--accent': data.theme.accent }}>
      <div className="pro-layout">
        <aside className="pro-side">
          <Avatar data={data} />
          {side.map((k) => (
            <section key={k} data-sec={k}>
              <h3>{SECTION_LABELS[k]}</h3>
              <SectionBody name={k} data={data} />
            </section>
          ))}
        </aside>

        <main className="pro-main">
          <header className="pro-head">
            <h1>{p.name}</h1>
            <h2>{p.title}</h2>
            {p.summary && <p>{p.summary}</p>}
          </header>
          {main.map((k) => (
            <section key={k} data-sec={k}>
              <h3>{SECTION_LABELS[k]}</h3>
              <SectionBody name={k} data={data} />
            </section>
          ))}
        </main>
      </div>
    </div>
  )
}
