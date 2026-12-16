import DeveloperDark from './DeveloperDark.jsx'
import CleanMinimal from './CleanMinimal.jsx'
import CreativeStudio from './CreativeStudio.jsx'
import Professional from './Professional.jsx'
import GenericTemplate from './layouts.jsx'
import { GENERIC_TEMPLATES } from './catalog.js'
import { cloneSample } from '../data/sampleData'

const HAND_BUILT = [
  { id: 'developer-dark', name: 'Developer Dark', tagline: 'For developers', category: 'Developer', defaultAccent: '#c8f542', Component: DeveloperDark },
  { id: 'clean-minimal', name: 'Clean Minimal', tagline: 'For everyone', category: 'Minimal', defaultAccent: '#d9480f', Component: CleanMinimal },
  { id: 'creative-studio', name: 'Creative Studio', tagline: 'For creatives', category: 'Creative', defaultAccent: '#ff6b3d', Component: CreativeStudio },
  { id: 'professional', name: 'Professional', tagline: 'For corporate roles', category: 'Professional', defaultAccent: '#2563eb', Component: Professional },
]

const DATA_DRIVEN = GENERIC_TEMPLATES.map((t) => ({
  id: t.id,
  name: t.name,
  tagline: t.tagline,
  category: t.category,
  defaultAccent: t.defaultAccent,
  Component: ({ data }) => <GenericTemplate data={data} config={t} />,
}))

export const TEMPLATES = [...HAND_BUILT, ...DATA_DRIVEN]

export const CATEGORIES = ['All', 'Developer', 'Creative', 'Minimal', 'Professional', 'Bold']

export const getTemplate = (id) => TEMPLATES.find((t) => t.id === id) || TEMPLATES[0]

// Template rendering is kept separate from data storage: a template only receives `data`.
export function TemplateRenderer({ templateId, data }) {
  const T = getTemplate(templateId).Component
  return <T data={data} />
}

export function sampleFor(template) {
  const d = cloneSample()
  d.theme.accent = template.defaultAccent
  return d
}
