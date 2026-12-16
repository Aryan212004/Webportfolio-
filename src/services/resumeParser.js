// Resume import: reads a PDF/DOCX in the browser and turns it into portfolio data using
// plain pattern matching (no AI). Parsing is never perfect, so the user reviews everything
// in the editor. Fields that can't be found are left empty, never invented.
import { DEFAULT_ORDER, uid } from '../data/sampleData'

export const MAX_RESUME_BYTES = 5 * 1024 * 1024

export class ResumeError extends Error {}

/* =====================  1. file -> text  ===================== */

// Rebuilds readable lines from PDF text fragments (grouped by vertical position).
export function pageLines(items) {
  const frags = items
    .filter((i) => typeof i.str === 'string')
    .map((i) => ({ s: i.str, x: i.transform[4], y: i.transform[5], w: i.width || 0 }))
  frags.sort((a, b) => b.y - a.y || a.x - b.x)
  const rows = []
  for (const f of frags) {
    const row = rows.find((r) => Math.abs(r.y - f.y) <= 3)
    if (row) row.items.push(f)
    else rows.push({ y: f.y, items: [f] })
  }
  rows.sort((a, b) => b.y - a.y)
  return rows.map((row) => {
    row.items.sort((a, b) => a.x - b.x)
    let line = ''
    let end = null
    for (const f of row.items) {
      if (!f.s.trim()) continue // whitespace items span gaps; measure from the last real text instead
      if (end !== null) {
        const gap = f.x - end
        line += gap > 40 ? '  |  ' : gap > 1 ? ' ' : ''
      }
      line += f.s.trim()
      end = f.x + f.w
    }
    return line.trim()
  })
}

async function readPdf(buffer) {
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs')
  if (typeof window !== 'undefined') {
    const { default: workerUrl } = await import('pdfjs-dist/legacy/build/pdf.worker.min.mjs?url')
    pdfjs.GlobalWorkerOptions.workerSrc = workerUrl
  }
  const task = pdfjs.getDocument({ data: new Uint8Array(buffer), useSystemFonts: true })
  const pdf = await task.promise
  const lines = []
  const links = []
  for (let n = 1; n <= pdf.numPages; n += 1) {
    const page = await pdf.getPage(n)
    const content = await page.getTextContent()
    lines.push(...pageLines(content.items), '')
    const annotations = await page.getAnnotations()
    annotations.forEach((a) => { if (a.url) links.push(a.url) })
  }
  try { await task.destroy() } catch { /* cleanup only */ }
  return { text: lines.join('\n'), links }
}

async function readDocx(buffer) {
  const mod = await import('mammoth/mammoth.browser')
  const mammoth = mod.default || mod
  const raw = await mammoth.extractRawText({ arrayBuffer: buffer })
  let links = []
  try {
    const html = await mammoth.convertToHtml({ arrayBuffer: buffer })
    links = [...html.value.matchAll(/href="([^"]+)"/g)].map((m) => m[1])
  } catch { /* links are a bonus */ }
  return { text: raw.value, links }
}

export async function readResumeFile(file) {
  if (!file) throw new ResumeError('Choose a file first.')
  const name = (file.name || '').toLowerCase()
  const isPdf = name.endsWith('.pdf')
  const isDocx = name.endsWith('.docx')
  if (!isPdf && !isDocx) throw new ResumeError('Please upload a PDF or DOCX file. Older .doc files are not supported.')
  if (file.size === 0) throw new ResumeError('This file is empty.')
  if (file.size > MAX_RESUME_BYTES) throw new ResumeError('The file is too large. Please keep it under 5 MB.')

  const buffer = await file.arrayBuffer()
  const magic = String.fromCharCode(...new Uint8Array(buffer.slice(0, 4)))
  if (isPdf && !magic.startsWith('%PDF')) throw new ResumeError('This file doesn’t look like a valid PDF.')
  if (isDocx && !magic.startsWith('PK')) throw new ResumeError('This file doesn’t look like a valid DOCX.')

  let result
  try {
    result = isPdf ? await readPdf(buffer) : await readDocx(buffer)
  } catch {
    throw new ResumeError('We couldn’t read this file. It may be corrupted or password-protected.')
  }
  if (result.text.replace(/\s/g, '').length < 80) {
    throw new ResumeError('We couldn’t find readable text. Scanned or image-only resumes aren’t supported yet. Try a PDF or DOCX exported from Word or Google Docs.')
  }
  return result
}

/* =====================  2. text -> sections  ===================== */

const BULLET_RE = /^\s*(?:[•●▪■◦◆►➢➤✓✔·*‣⁃]|[-–—])\s+/
const isBullet = (l) => BULLET_RE.test(l)
const stripBullet = (l) => l.replace(BULLET_RE, '').trim()
const words = (s) => s.split(/\s+/).filter(Boolean).length
const looksHeader = (l) => !!l && !isBullet(l) && words(l) <= 12 && !/[.!?]$/.test(l)

const ALIASES = {
  summary: ['summary', 'professional summary', 'career summary', 'executive summary', 'profile', 'professional profile', 'about', 'about me', 'objective', 'career objective', 'objectives', 'personal statement', 'bio'],
  experience: ['experience', 'work experience', 'professional experience', 'employment', 'employment history', 'work history', 'career history', 'internship', 'internships', 'internship experience', 'relevant experience', 'industry experience', 'experience & internships', 'work experience & internships'],
  education: ['education', 'academic background', 'academics', 'academic qualifications', 'educational qualifications', 'education & training', 'qualifications', 'academic details', 'education details'],
  skills: ['skills', 'technical skills', 'key skills', 'core skills', 'core competencies', 'competencies', 'technologies', 'technical proficiencies', 'skills & tools', 'tools & technologies', 'technologies & tools', 'tech stack', 'expertise', 'areas of expertise', 'skills & expertise', 'skills summary', 'it skills', 'soft skills'],
  projects: ['projects', 'personal projects', 'academic projects', 'key projects', 'selected projects', 'notable projects', 'project experience', 'side projects', 'projects & open source', 'technical projects'],
  certifications: ['certifications', 'certification', 'certificates', 'licenses & certifications', 'licenses and certifications', 'certifications & licenses', 'courses', 'training', 'training & certifications', 'professional certifications', 'courses & certifications'],
}

// Sections we recognise (so their text doesn't leak into another section) but don't import yet.
const IGNORED = {
  languages: ['Languages', true], 'language skills': ['Languages', true],
  achievements: ['Achievements', true], awards: ['Achievements', true], honors: ['Achievements', true], honours: ['Achievements', true],
  accomplishments: ['Achievements', true], 'awards & achievements': ['Achievements', true], 'achievements & awards': ['Achievements', true],
  publications: ['Publications', true], volunteering: ['Volunteering', true], 'volunteer experience': ['Volunteering', true],
  interests: ['Interests', false], hobbies: ['Interests', false], 'hobbies & interests': ['Interests', false],
  references: ['References', false], declaration: ['Declaration', false], 'personal details': ['Personal details', false],
  'personal information': ['Personal details', false], 'extracurricular activities': ['Activities', false],
  'extra curricular activities': ['Activities', false], activities: ['Activities', false], 'positions of responsibility': ['Activities', true],
}

function headingOf(line) {
  const t = line.replace(/[:：]\s*$/, '').replace(/^[#*_\s]+|[#*_\s]+$/g, '').toLowerCase().replace(/\s*&\s*/g, ' & ').replace(/\s+/g, ' ').trim()
  if (!t || t.length > 40) return null
  for (const [key, list] of Object.entries(ALIASES)) if (list.includes(t)) return { key }
  if (IGNORED[t]) return { key: 'ignored', label: IGNORED[t][0], report: IGNORED[t][1] }
  return null
}

export function normalizeLines(text) {
  return text
    .split(/\r?\n/)
    .map((l) => l.replace(/\u00a0/g, ' ').replace(/\t/g, '  ').replace(/[ ]{2,}/g, '  ').trim())
    .filter((l) => l && !/^\d{1,2}$/.test(l) && !/^page \d+( of \d+)?$/i.test(l))
}

function splitSections(lines) {
  const header = []
  const sections = {}
  const skipped = []
  let current = null
  for (const line of lines) {
    const h = headingOf(line)
    if (h) {
      if (h.key === 'ignored') {
        current = null
        if (h.report && !skipped.includes(h.label)) skipped.push(h.label)
      } else {
        current = h.key
        sections[current] = sections[current] || []
      }
      continue
    }
    if (current) sections[current].push(line)
    else if (!Object.keys(sections).length && !skipped.length) header.push(line)
  }
  return { header, sections, skipped }
}

/* =====================  3. field helpers  ===================== */

const MONTH = '(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)'
const YEAR = '(?:19|20)\\d{2}'
const DATE = `(?:${MONTH}\\.?,?\\s+${YEAR}|\\d{1,2}\\s*[/.-]\\s*${YEAR}|${YEAR})`
const PRESENT = '(?:present|current|now|till date|to date|ongoing|today)'
const RANGE_RE = new RegExp(`\\b(${DATE})\\s*(?:-|–|—|to|until)\\s*(${DATE}|${PRESENT})\\b`, 'i')
const MONTH_YEAR_RE = new RegExp(`\\b${MONTH}\\.?,?\\s+${YEAR}\\b`, 'i')
const YEAR_RE = new RegExp(`\\b${YEAR}\\b`, 'g')

function findRange(line) {
  const m = RANGE_RE.exec(line)
  if (m) {
    const end = /^(present|current|now|till date|to date|ongoing|today)$/i.test(m[2].trim()) ? 'Present' : m[2].trim()
    return { start: m[1].trim(), end, text: m[0] }
  }
  const single = MONTH_YEAR_RE.exec(line)
  if (single) return { start: single[0].trim(), end: '', text: single[0] }
  return null
}

const cleanEdges = (s) => s.replace(/^[\s|,;:–—\-•·()]+|[\s|,;:–—\-•·(]+$/g, '').replace(/\s{2,}/g, ' ').trim()

const TITLE_RE = /\b(developer|engineer|intern|internship|manager|analyst|designer|lead|consultant|associate|assistant|executive|officer|scientist|architect|specialist|trainee|head|director|administrator|technician|researcher|coordinator|programmer|tester|qa|founder|co-founder|freelancer|freelance|teacher|professor|writer|editor|sde|swe|student)\b/i
const COMPANY_RE = /\b(inc|ltd|llc|pvt|limited|technologies|technology|solutions|services|systems|labs|corp|corporation|company|studio|studios|software|group|consulting|bank|university|institute|agency|enterprises|ventures)\b/i
const LOCATION_RE = /^[A-Z][\p{L} .'-]+,\s*[A-Z][\p{L} .'-]+(?:,\s*[A-Z][\p{L} .'-]+)?$/u
const EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/
const URL_RE = /(?:https?:\/\/|www\.)[^\s|)>\]]+|(?:github\.com|gitlab\.com|bitbucket\.org)\/[^\s|)>\]]+|[a-z0-9-]+\.(?:vercel\.app|netlify\.app|herokuapp\.com|web\.app|onrender\.com|github\.io)[^\s|)>\]]*/i

function findPhone(text) {
  const re = /(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{2,5}\)?[\s.-]?)?\d{3,5}[\s.-]?\d{4,6}/g
  for (const m of text.matchAll(re)) {
    const digits = m[0].replace(/\D/g, '')
    if (digits.length >= 10 && digits.length <= 13 && !/^(?:19|20)\d{2}(?:19|20)\d{2}$/.test(digits)) return m[0].trim()
  }
  return ''
}

const withProtocol = (u) => (/^https?:\/\//i.test(u) ? u : `https://${u}`)

function splitTop(str, separators = /[,;|•·●▪]/) {
  const out = []
  let depth = 0
  let buf = ''
  for (const ch of str) {
    if (ch === '(' || ch === '[') depth += 1
    if (ch === ')' || ch === ']') depth = Math.max(0, depth - 1)
    if (depth === 0 && separators.test(ch)) { out.push(buf); buf = '' } else buf += ch
  }
  out.push(buf)
  return out
}

/* =====================  4. section parsers  ===================== */

function parseHeader(header, allText, extraLinks) {
  const out = { name: '', title: '', email: '', phone: '', location: '', website: '' }
  const region = header.length ? header : []
  const tokens = region.flatMap((l) => l.split(/\s*[|•·●]\s*|\s{2,}/)).map((t) => t.trim()).filter(Boolean)
  const headerText = region.join('\n')

  out.email = (EMAIL_RE.exec(headerText) || EMAIL_RE.exec(allText) || [''])[0]
  if (!out.email) {
    const mailto = extraLinks.find((u) => /^mailto:/i.test(u))
    if (mailto) out.email = mailto.replace(/^mailto:/i, '').split('?')[0]
  }
  out.phone = findPhone(headerText) || findPhone(allText.split('\n').slice(0, 15).join('\n'))

  const isContact = (l) => EMAIL_RE.test(l) || URL_RE.test(l) || /linkedin|github/i.test(l) || findPhone(l) || /\d/.test(l)
  const nameRe = /^[\p{L}][\p{L}.'’-]*(?:\s+[\p{L}][\p{L}.'’-]*){0,3}$/u

  let nameIdx = -1
  for (let i = 0; i < Math.min(region.length, 6); i += 1) {
    const l = region[i]
    if (l.length <= 45 && !isContact(l) && !headingOf(l) && nameRe.test(l) && words(l) <= 4 && !TITLE_RE.test(l)) {
      out.name = l.replace(/\b([A-Z])([A-Z]+)\b/g, (_, a, b) => a + b.toLowerCase())
      nameIdx = i
      break
    }
  }

  for (let i = nameIdx + 1; i < Math.min(region.length, nameIdx + 4); i += 1) {
    const l = region[i]
    if (!l || isContact(l) || words(l) > 10 || /[.!?]$/.test(l)) continue
    const loc = LOCATION_RE.test(l.replace(/\s+\d{4,6}$/, '')) && !TITLE_RE.test(l)
    if (loc) continue
    if (TITLE_RE.test(l) || i === nameIdx + 1) { out.title = cleanEdges(l); break }
  }

  for (const t of tokens) {
    const cleaned = t.replace(/^(location|address|city)\s*:\s*/i, '').replace(/\s+\d{4,6}$/, '').trim()
    if (!cleaned.includes('@') && !/\d/.test(cleaned) && LOCATION_RE.test(cleaned) && !TITLE_RE.test(cleaned) && cleaned !== out.name) {
      out.location = cleaned
      break
    }
  }

  if (!out.location) {
    // A lone city name on the contact line, e.g. "Delhi | name@mail.com | 98100…"
    const contactLine = region.find((l) => (EMAIL_RE.test(l) || findPhone(l)) && /[|•·●]/.test(l))
    const cityTokens = contactLine ? contactLine.split(/\s*[|•·●]\s*/) : []
    const city = cityTokens.map((t) => t.trim()).find((t) => /^[A-Z][\p{L}.'-]+(?:\s[A-Z][\p{L}.'-]+)?$/u.test(t) && !TITLE_RE.test(t) && t !== out.name)
    if (city) out.location = city
  }

  const site = tokens.find((t) => /^(?:https?:\/\/)?(?:www\.)?[a-z0-9-]+(?:\.[a-z0-9-]+)+(?:\/\S*)?$/i.test(t)
    && !EMAIL_RE.test(t) && !/(linkedin|github|twitter|x)\.com/i.test(t) && !/^\d/.test(t))
  if (site) out.website = withProtocol(site)

  return out
}

function parseLinks(allText, extraLinks, headerWebsite) {
  const text = `${allText}\n${extraLinks.join('\n')}`
  const links = { github: '', linkedin: '', twitter: '', website: headerWebsite || '' }

  const li = /(?:https?:\/\/)?(?:[a-z]{2,3}\.)?linkedin\.com\/(?:in|pub)\/[\w\-%.]+/i.exec(text)
  if (li) links.linkedin = withProtocol(li[0].replace(/[.,]$/, ''))

  for (const m of text.matchAll(/github\.com\/([A-Za-z0-9-]+)(\/[^\s|)]*)?/gi)) {
    if (!m[2] || m[2] === '/') { links.github = `https://github.com/${m[1]}`; break }
  }
  const tw = /(?:twitter|x)\.com\/([A-Za-z0-9_]{1,15})(?![\w/])/i.exec(text)
  if (tw && !/^(intent|share|home)$/i.test(tw[1])) links.twitter = `https://x.com/${tw[1]}`
  return links
}

function parseSummary(sectionLines, header) {
  let lines = sectionLines || []
  if (!lines.length) {
    lines = header.filter((l) => words(l) >= 15 && !EMAIL_RE.test(l) && !/[|•]/.test(l))
  }
  const text = lines.map(stripBullet).join(' ').replace(/\s+/g, ' ').trim()
  if (!text) return { about: '', summary: '' }
  const first = (text.match(/^.*?[.!?](?=\s|$)/) || [text])[0]
  const summary = first.length <= 180 ? first : `${text.slice(0, 177).trim()}…`
  return { about: text.slice(0, 1500), summary }
}

function splitRoleCompany(head) {
  let parts = head.flatMap((h) => h.split(/\s+\|\s+|\s+[–—]\s+|\s+@\s+|\s+at\s+|\s+-\s+/)).map(cleanEdges).filter(Boolean)
  if (parts.length === 1) {
    const c = splitTop(parts[0], /,/).map(cleanEdges).filter(Boolean)
    if (c.length === 2 && (TITLE_RE.test(c[0]) || TITLE_RE.test(c[1]))) parts = c
  }
  if (parts.length > 2) {
    const nonLoc = parts.filter((p) => !LOCATION_RE.test(p) || TITLE_RE.test(p) || COMPANY_RE.test(p))
    if (nonLoc.length >= 1) parts = nonLoc
  }
  const role = parts.find((p) => TITLE_RE.test(p)) || parts[0] || ''
  const rest = parts.filter((p) => p !== role)
  const company = rest.find((p) => COMPANY_RE.test(p)) || rest[0] || ''
  return { role, company }
}

function parseBlocks(lines) {
  const out = []
  let cur = null
  for (const line of lines) {
    if (isBullet(line)) {
      if (cur) cur.details.push(stripBullet(line))
      continue
    }
    if (looksHeader(line) && (!cur || cur.details.length > 0)) {
      cur = { head: line, details: [] }
      out.push(cur)
    } else if (cur) cur.details.push(line)
  }
  return out
}

function parseExperience(lines) {
  const entries = []
  let cur = null
  let pending = []
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i]
    if (isBullet(line)) {
      if (cur) cur.details.push(stripBullet(line))
      continue
    }
    const range = findRange(line)
    if (range) {
      const rest = cleanEdges(line.replace(range.text, ''))
      cur = { head: [...pending, rest].filter(Boolean), start: range.start, end: range.end, details: [] }
      entries.push(cur)
      pending = []
      continue
    }
    const next1 = lines[i + 1]
    const next2 = lines[i + 2]
    const startsHeader = looksHeader(line) && ((next1 && !isBullet(next1) && findRange(next1)) || (looksHeader(next1) && next2 && !isBullet(next2) && findRange(next2)))
    if (startsHeader) pending.push(line)
    else if (cur && cur.details.length === 0 && cur.head.length < 2 && looksHeader(line)) cur.head.push(line)
    else if (cur) cur.details.push(line)
  }

  const parsed = entries.map((e) => {
    const { role, company } = splitRoleCompany(e.head)
    return { id: uid(), role, company, start: e.start, end: e.end, details: e.details.join('\n').slice(0, 1200) }
  }).filter((e) => e.role || e.company)

  if (parsed.length) return parsed
  return parseBlocks(lines).map((b) => {
    const { role, company } = splitRoleCompany([b.head])
    return { id: uid(), role, company, start: '', end: '', details: b.details.join('\n').slice(0, 1200) }
  }).filter((e) => e.role || e.company)
}

const DEGREE_RE = /\b(b\.?\s?tech|b\.e\.?|b\.?\s?sc|b\.a\.?|b\.?\s?com|bca|bba|b\.?\s?des|m\.?\s?tech|m\.e\.?|m\.?\s?sc|m\.a\.?|m\.?\s?com|mca|mba|ph\.?\s?d|bachelors?|masters?|diploma|associate degree|higher secondary|senior secondary|secondary|intermediate|high school|class\s?(?:x|xii|10|12)|xii|hsc|ssc|cbse|icse|12th|10th|a-levels|gcse)\b/i
const INST_RE = /\b(university|college|institute|school|academy|polytechnic|iit|nit|iiit|vidyalaya|campus)\b/i
const SCORE_RE = /\b(cgpa|gpa|percentage|percent|marks|score|grade)\b|\d+(?:\.\d+)?\s*%/i

function parseEducation(lines) {
  const entries = []
  let cur = null
  const start = () => { cur = { institution: '', degree: '', year: '', score: '' }; entries.push(cur) }
  const apply = (field, value) => {
    if (!value) return
    if (!cur || cur[field]) start()
    cur[field] = value
  }

  for (const raw of lines) {
    const line = stripBullet(raw)
    const range = findRange(line)
    const years = [...line.matchAll(YEAR_RE)].map((m) => m[0])
    const year = range ? (range.end && range.end !== 'Present' ? (range.end.match(YEAR_RE) || [])[0] : (range.start.match(YEAR_RE) || [])[0]) || '' : years[years.length - 1] || ''
    const text = cleanEdges(line.replace(RANGE_RE, '').replace(YEAR_RE, '').replace(/\b(expected|graduating|class of|batch)\b/gi, '').replace(/\(\s*\)/g, ''))

    if (!text) {
      if (year && cur && !cur.year) cur.year = year
      continue
    }
    const hasInst = INST_RE.test(text)
    const hasDeg = DEGREE_RE.test(text)
    if (SCORE_RE.test(text) && !hasInst && !hasDeg) {
      if (cur) cur.score = text.replace(/^(cgpa|gpa|percentage|score|grade)\s*[:\-]?\s*/i, '$1 ')
      continue
    }
    if (hasInst && hasDeg) {
      let parts = text.split(/\s+\|\s+|\s+[–—]\s+/).map(cleanEdges).filter(Boolean)
      if (parts.length === 1) parts = splitTop(text, /,/).map(cleanEdges).filter(Boolean)
      // Parts after the institution (usually a city) stay with the institution, not the degree.
      const idx = parts.findIndex((p) => INST_RE.test(p))
      const degreeParts = parts.filter((p, i) => !INST_RE.test(p) && (i < idx || DEGREE_RE.test(p)))
      const instParts = parts.filter((p, i) => INST_RE.test(p) || (i > idx && !DEGREE_RE.test(p)))
      apply('degree', degreeParts.join(', '))
      apply('institution', instParts.join(', '))
    } else if (hasInst) {
      apply('institution', text)
    } else if (hasDeg) {
      apply('degree', text)
    } else if (cur && !cur.degree) {
      cur.degree = text
    } else continue
    if (year && cur && !cur.year) cur.year = year
  }

  return entries
    .filter((e) => e.institution || e.degree)
    .map((e) => ({
      id: uid(),
      institution: e.institution,
      degree: `${e.degree}${e.score ? ` (${e.score})` : ''}`.trim(),
      year: e.year,
    }))
}

function parseSkills(lines) {
  const seen = new Set()
  const skills = []
  for (const raw of lines) {
    let line = stripBullet(raw)
    const label = /^([A-Za-z &/+#.-]{2,35}):\s*(.+)$/.exec(line)
    if (label && words(label[1]) <= 4) line = label[2]
    if (words(line) > 14 && !/[,;|•]/.test(line)) continue
    for (const part of splitTop(line, /[,;|•·●▪]/)) {
      const item = cleanEdges(part).replace(/\.$/, '')
      const key = item.toLowerCase()
      if (!item || item.length > 40 || words(item) > 5 || /^(and|etc|more)$/i.test(item) || seen.has(key)) continue
      seen.add(key)
      skills.push(item)
    }
  }
  return skills.slice(0, 40)
}

function parseProjects(lines) {
  return parseBlocks(lines).map((b) => {
    const range = findRange(b.head)
    const head = cleanEdges(range ? b.head.replace(range.text, '') : b.head)
    const [name, ...restParts] = head.split(/\s+\|\s+|\s+[–—]\s+|\s+-\s+|:\s+/).map(cleanEdges).filter(Boolean)
    const rest = restParts.join(' · ')

    let link = ''
    const details = []
    for (const d of b.details) {
      const m = URL_RE.exec(d)
      if (m) {
        if (!link) link = withProtocol(m[0].replace(/[.,;]$/, ''))
        const cleaned = cleanEdges(d.replace(m[0], '').replace(/\b(live|demo|link|github|code|source|repo|url)\s*[:\-]?\s*$/i, ''))
        if (cleaned && !/^(live|demo|link|github|code|source|repo|url)$/i.test(cleaned)) details.push(cleaned)
      } else details.push(d)
    }
    const description = [
      rest ? (rest.includes(',') && words(rest) <= 15 && !/[.]$/.test(rest) ? `Tech: ${rest}` : rest) : '',
      ...details,
    ].filter(Boolean).join('\n').slice(0, 800)
    return { id: uid(), name: name || '', description, link }
  }).filter((p) => p.name).slice(0, 12)
}

function parseCertifications(lines) {
  return lines.map(stripBullet).filter((l) => l && words(l) <= 20).map((line) => {
    const year = (line.match(YEAR_RE) || []).slice(-1)[0] || ''
    const text = cleanEdges(line.replace(/\(\s*(?:19|20)\d{2}\s*\)/g, '').replace(YEAR_RE, '').replace(/\bissued by\b/gi, '|'))
    let parts = text.split(/\s+\|\s+|\s+[–—]\s+|\s+-\s+|\|/).map(cleanEdges).filter(Boolean)
    if (parts.length === 1) {
      const c = splitTop(text, /,/).map(cleanEdges).filter(Boolean)
      if (c.length >= 2) parts = [c.slice(0, -1).join(', '), c[c.length - 1]]
    }
    return { id: uid(), name: parts[0] || '', issuer: parts[1] || '', year }
  }).filter((c) => c.name).slice(0, 20)
}

/* =====================  5. assemble  ===================== */

export function blankData(accent = '#c8f542') {
  return {
    personal: { name: '', title: '', email: '', phone: '', location: '', summary: '', avatar: '' },
    about: '',
    skills: [],
    experience: [],
    education: [],
    projects: [],
    certifications: [],
    socialLinks: { github: '', linkedin: '', twitter: '', website: '' },
    sectionVisibility: { about: true, skills: true, experience: true, projects: true, education: true, certifications: true, contact: true },
    sectionOrder: [...DEFAULT_ORDER],
    theme: { accent },
  }
}

export function parseResumeText(text, extraLinks = [], accent = '#c8f542') {
  const lines = normalizeLines(text)
  const { header, sections, skipped } = splitSections(lines)
  const headerLines = header.length ? header : lines.slice(0, 8)
  const allText = lines.join('\n')

  const head = parseHeader(headerLines, allText, extraLinks)
  const { about, summary } = parseSummary(sections.summary, headerLines)
  const data = blankData(accent)

  data.personal = { ...data.personal, name: head.name, title: head.title, email: head.email, phone: head.phone, location: head.location, summary }
  data.about = about
  data.skills = parseSkills(sections.skills || [])
  data.experience = parseExperience(sections.experience || [])
  data.education = parseEducation(sections.education || [])
  data.projects = parseProjects(sections.projects || [])
  data.certifications = parseCertifications(sections.certifications || [])
  data.socialLinks = parseLinks(allText, extraLinks, head.website)

  const found = {
    name: !!head.name, title: !!head.title, email: !!head.email, phone: !!head.phone, location: !!head.location,
    summary: !!about, links: Object.values(data.socialLinks).filter(Boolean).length,
    skills: data.skills.length, experience: data.experience.length, education: data.education.length,
    projects: data.projects.length, certifications: data.certifications.length,
  }
  return { data, found, skipped }
}

export async function parseResume(file, accent) {
  const { text, links } = await readResumeFile(file)
  return parseResumeText(text, links, accent)
}