import { useRef, useState } from 'react'
import { AlertCircle, Check, FileText, Minus, Upload, X } from 'lucide-react'
import './resume-upload.css'

const FIELDS = [
  ['name', 'Name'], ['title', 'Job title'], ['email', 'Email'], ['phone', 'Phone'], ['location', 'Location'],
  ['summary', 'About / summary'], ['links', 'Social links'], ['skills', 'Skills'], ['experience', 'Experience'],
  ['education', 'Education'], ['projects', 'Projects'], ['certifications', 'Certifications'],
]

function FoundList({ found }) {
  return (
    <ul className="rs-found">
      {FIELDS.map(([key, label]) => {
        const v = found[key]
        const ok = !!v
        return (
          <li key={key} className={ok ? 'ok' : 'miss'}>
            {ok ? <Check size={15} /> : <Minus size={15} />}
            <span>{label}{typeof v === 'number' && v > 0 ? <em> ({v})</em> : null}{!ok ? <em> not found</em> : null}</span>
          </li>
        )
      })}
    </ul>
  )
}

export default function ResumeUpload({ state, onFile, onClear }) {
  const inputRef = useRef(null)
  const [drag, setDrag] = useState(false)

  const pick = (file) => { if (file) onFile(file) }
  const onDrop = (e) => {
    e.preventDefault()
    setDrag(false)
    pick(e.dataTransfer.files?.[0])
  }

  if (state.status === 'parsing') {
    return (
      <div className="rs-card solid" role="status">
        <div className="rs-head">
          <span className="rs-icon"><FileText size={20} /></span>
          <div><h3>{state.fileName}</h3><p>Reading your resume…</p></div>
        </div>
        <div className="rs-progress"><span /></div>
      </div>
    )
  }

  if (state.status === 'done') {
    const { found, skipped } = state.result
    const barelyFound = !found.name && !found.email && !found.experience && !found.education && !found.skills
    return (
      <div className="rs-card solid">
        <div className="rs-head">
          <span className="rs-icon"><FileText size={20} /></span>
          <div>
            <h3>{state.fileName}</h3>
            <p>{barelyFound ? 'We found very little in this file.' : 'Here’s what we found. It will be filled in for you in the editor.'}</p>
          </div>
          <button type="button" className="db-btn sm" onClick={onClear}><X size={14} />Remove</button>
        </div>
        <FoundList found={found} />
        {skipped.length > 0 && <p className="rs-note">Not imported yet: {skipped.join(', ')}.</p>}
        <p className="rs-note">Reading resumes is never perfect, so check every field in the editor. Anything we couldn’t find is left empty.</p>
        {barelyFound && <p className="db-hint bad rs-error">Try a PDF or DOCX exported from Word or Google Docs, or continue and fill in your details by hand.</p>}
      </div>
    )
  }

  return (
    <div
      className={`rs-card${drag ? ' drag' : ''}`}
      onDragOver={(e) => { e.preventDefault(); setDrag(true) }}
      onDragLeave={() => setDrag(false)}
      onDrop={onDrop}
    >
      <div className="rs-head">
        <span className="rs-icon"><Upload size={20} /></span>
        <div>
          <h3>Upload your resume (optional)</h3>
          <p>Drag a PDF or DOCX here, up to 5 MB. We’ll fill in your portfolio from it.</p>
        </div>
        <button type="button" className="db-btn sm" onClick={() => inputRef.current?.click()}>Browse files</button>
        <input
          ref={inputRef} type="file" hidden
          accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          onChange={(e) => { pick(e.target.files?.[0]); e.target.value = '' }}
        />
      </div>
      {state.status === 'error' && (
        <p className="db-hint bad rs-error" role="alert"><AlertCircle size={14} style={{ verticalAlign: '-2px' }} /> {state.error}</p>
      )}
    </div>
  )
}