// Data-driven templates. Each entry = a layout (see layouts.jsx) + a colour/font theme.
// To add another template, append one object here. No other file needs to change.
const LIGHT = { bg: '#ffffff', fg: '#111827', muted: '#6b7280', card: '#f9fafb', line: '#e5e7eb' }
const DARK = { bg: '#0a0a0b', fg: '#f1f1f3', muted: '#8e8e97', card: '#121214', line: '#26262a' }

export const GENERIC_TEMPLATES = [
  { id: 'midnight-split', name: 'Midnight Split', tagline: 'Sticky sidebar, deep navy', category: 'Developer', layout: 'split', defaultAccent: '#7c9cff',
    theme: { bg: '#0b1020', fg: '#e8ecff', muted: '#8f9ac0', card: '#101733', line: '#222c4d', font: 'sans', radius: 14 } },
  { id: 'paper-split', name: 'Paper Split', tagline: 'Warm paper, serif type', category: 'Minimal', layout: 'split', defaultAccent: '#b45309',
    theme: { bg: '#fbf7f0', fg: '#2a2118', muted: '#7a6c5b', card: '#f3ece0', line: '#e3d9c8', font: 'serif', radius: 6 } },
  { id: 'forest-split', name: 'Forest Split', tagline: 'Calm green sidebar', category: 'Professional', layout: 'split', defaultAccent: '#86efac',
    theme: { bg: '#0b1f17', fg: '#e6f4ec', muted: '#8fb3a0', card: '#0f2a20', line: '#1d4033', font: 'sans', radius: 12 } },

  { id: 'mono-terminal', name: 'Mono Terminal', tagline: 'Green on black', category: 'Developer', layout: 'terminal', defaultAccent: '#4ade80',
    theme: { bg: '#050505', bg2: '#0b0b0b', fg: '#d4f5dc', muted: '#6b8f77', card: '#0f0f0f', line: '#1c2b21', font: 'mono', radius: 10 } },
  { id: 'retro-console', name: 'Retro Console', tagline: 'Amber CRT glow', category: 'Developer', layout: 'terminal', defaultAccent: '#fbbf24',
    theme: { bg: '#1a1208', bg2: '#120c05', fg: '#fde9b8', muted: '#a88a4a', card: '#241a0b', line: '#3d2d12', font: 'mono', radius: 6 } },

  { id: 'glass-aurora', name: 'Glass Aurora', tagline: 'Frosted glass, violet glow', category: 'Creative', layout: 'glass', defaultAccent: '#a78bfa',
    theme: { bg: '#0b0720', bgImage: 'radial-gradient(900px 520px at 12% 0%, rgba(124,58,237,.55), transparent 60%), radial-gradient(800px 520px at 92% 8%, rgba(14,165,233,.40), transparent 60%)',
      fg: '#f4f2ff', muted: '#b4aedb', card: 'rgba(255,255,255,.07)', line: 'rgba(255,255,255,.14)', font: 'sans', radius: 14 } },
  { id: 'sunset-glass', name: 'Sunset Glass', tagline: 'Warm frosted glass', category: 'Creative', layout: 'glass', defaultAccent: '#fb7185',
    theme: { bg: '#1a0b14', bgImage: 'radial-gradient(900px 520px at 10% 0%, rgba(251,113,133,.45), transparent 60%), radial-gradient(800px 520px at 95% 15%, rgba(251,146,60,.35), transparent 60%)',
      fg: '#fff1f2', muted: '#e2aab4', card: 'rgba(255,255,255,.07)', line: 'rgba(255,255,255,.14)', font: 'sans', radius: 14 } },

  { id: 'bento-dark', name: 'Bento Dark', tagline: 'Tile grid, lime accent', category: 'Bold', layout: 'bento', defaultAccent: '#c8f542',
    theme: { ...DARK, font: 'sans', radius: 14 } },
  { id: 'bento-light', name: 'Bento Light', tagline: 'Clean tile grid', category: 'Minimal', layout: 'bento', defaultAccent: '#2563eb',
    theme: { bg: '#f4f4f5', fg: '#18181b', muted: '#71717a', card: '#ffffff', line: '#e4e4e7', font: 'sans', radius: 14 } },
  { id: 'bento-pastel', name: 'Bento Pastel', tagline: 'Soft rounded tiles', category: 'Creative', layout: 'bento', defaultAccent: '#db2777',
    theme: { bg: '#fdf2f8', fg: '#3b0a24', muted: '#9d5b7d', card: '#ffffff', line: '#fbcfe8', font: 'rounded', radius: 18 } },

  { id: 'timeline-classic', name: 'Timeline Classic', tagline: 'Career as a timeline', category: 'Professional', layout: 'timeline', defaultAccent: '#0ea5e9',
    theme: { ...LIGHT, font: 'sans', radius: 10 } },
  { id: 'timeline-night', name: 'Timeline Night', tagline: 'Dark career timeline', category: 'Professional', layout: 'timeline', defaultAccent: '#22d3ee',
    theme: { bg: '#0f172a', fg: '#e2e8f0', muted: '#94a3b8', card: '#111c33', line: '#1e2b47', font: 'sans', radius: 10 } },

  { id: 'magazine-editorial', name: 'Magazine Editorial', tagline: 'Big serif headline', category: 'Creative', layout: 'magazine', defaultAccent: '#be123c',
    theme: { bg: '#faf7f2', fg: '#1c1917', muted: '#78716c', card: '#f1ece3', line: '#d6cfc2', font: 'serif', radius: 0 } },
  { id: 'magazine-noir', name: 'Magazine Noir', tagline: 'Dark editorial', category: 'Creative', layout: 'magazine', defaultAccent: '#fcd34d',
    theme: { bg: '#111111', fg: '#f5f5f4', muted: '#a8a29e', card: '#1a1a1a', line: '#2e2e2e', font: 'serif', radius: 0 } },

  { id: 'neo-brutalist', name: 'Neo Brutalist', tagline: 'Thick borders, bold yellow', category: 'Bold', layout: 'brutal', defaultAccent: '#facc15',
    theme: { bg: '#fffbeb', fg: '#111111', muted: '#444444', card: '#ffffff', line: '#111111', font: 'grotesk', radius: 0 } },
  { id: 'brutal-pop', name: 'Brutal Pop', tagline: 'Loud and playful', category: 'Bold', layout: 'brutal', defaultAccent: '#f43f5e',
    theme: { bg: '#e0f2fe', fg: '#0c0a1d', muted: '#334155', card: '#ffffff', line: '#0c0a1d', font: 'grotesk', radius: 0 } },

  { id: 'studio-topnav', name: 'Studio', tagline: 'Top navigation, violet', category: 'Professional', layout: 'topnav', defaultAccent: '#7c3aed',
    theme: { ...LIGHT, font: 'sans', radius: 12 } },
  { id: 'charcoal-topnav', name: 'Charcoal', tagline: 'Top navigation, mint', category: 'Developer', layout: 'topnav', defaultAccent: '#34d399',
    theme: { bg: '#18181b', fg: '#fafafa', muted: '#a1a1aa', card: '#202024', line: '#2f2f35', font: 'sans', radius: 12 } },

  { id: 'ocean-cards', name: 'Ocean Cards', tagline: 'Card layout, teal', category: 'Professional', layout: 'cards', defaultAccent: '#0891b2',
    theme: { bg: '#ecfeff', fg: '#083344', muted: '#4b7a88', card: '#ffffff', line: '#bae6f4', font: 'sans', radius: 16 } },
  { id: 'slate-cards', name: 'Slate Cards', tagline: 'Dark cards, orange', category: 'Developer', layout: 'cards', defaultAccent: '#f97316',
    theme: { bg: '#0f172a', fg: '#f1f5f9', muted: '#94a3b8', card: '#16213a', line: '#25314f', font: 'sans', radius: 14 } },
  { id: 'rose-cards', name: 'Rose Cards', tagline: 'Soft rose cards', category: 'Creative', layout: 'cards', defaultAccent: '#e11d48',
    theme: { bg: '#fff1f2', fg: '#4c0519', muted: '#9f5a6b', card: '#ffffff', line: '#fecdd3', font: 'rounded', radius: 18 } },

  { id: 'soft-minimal', name: 'Soft Minimal', tagline: 'Airy and centered', category: 'Minimal', layout: 'centered', defaultAccent: '#6366f1',
    theme: { ...LIGHT, font: 'sans', radius: 12 } },
  { id: 'serif-centered', name: 'Serif Centered', tagline: 'Cream paper, classic', category: 'Minimal', layout: 'centered', defaultAccent: '#9a3412',
    theme: { bg: '#fdf8ee', fg: '#26200f', muted: '#7d7358', card: '#f5eedb', line: '#e6dcc0', font: 'serif', radius: 8 } },
  { id: 'night-centered', name: 'Night Centered', tagline: 'Dark and focused', category: 'Minimal', layout: 'centered', defaultAccent: '#f472b6',
    theme: { bg: '#0c0a14', fg: '#f3effa', muted: '#9b94b3', card: '#15111f', line: '#262036', font: 'sans', radius: 12 } },
]
