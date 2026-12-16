export const uid = () => Math.random().toString(36).slice(2, 10)

export const DEFAULT_ORDER = [
  'about', 'skills', 'experience', 'projects', 'education', 'certifications', 'contact',
]

export const SECTION_LABELS = {
  about: 'About',
  skills: 'Skills',
  experience: 'Experience',
  projects: 'Projects',
  education: 'Education',
  certifications: 'Certifications',
  contact: 'Contact',
}

// Sample content used for template previews and as the starting point of a new portfolio.
export const SAMPLE_DATA = {
  personal: {
    name: 'Alex Morgan',
    title: 'Full-Stack Developer',
    email: 'alex@example.com',
    phone: '+00 000 000 0000',
    location: 'Your City, Country',
    summary: 'I build fast, reliable web products, from the database to the last pixel.',
    avatar: '',
  },
  about:
    'I am a developer who enjoys turning messy problems into simple, useful software. I work across the stack, care about clean interfaces, and like shipping things people actually use.',
  skills: ['React', 'Node.js', 'Express', 'MongoDB', 'JavaScript', 'REST APIs', 'Git', 'Tailwind CSS'],
  experience: [
    {
      id: 'e1',
      role: 'Software Developer',
      company: 'Example Tech Ltd.',
      start: 'Jan 2026',
      end: 'Present',
      details: 'Build and maintain web features used by thousands of people.\nWork with designers and product to ship weekly.',
    },
    {
      id: 'e2',
      role: 'Web Development Intern',
      company: 'Sample Studio',
      start: 'Jun 2025',
      end: 'Aug 2025',
      details: 'Built responsive pages and connected them to REST APIs.',
    },
  ],
  education: [
    {
      id: 'd1',
      institution: 'Example University',
      degree: 'B.Tech, Computer Science Engineering',
      year: '2027',
    },
  ],
  projects: [
    {
      id: 'p1',
      name: 'Fitness Dashboard',
      description: 'An admin dashboard for managing members, plans and payments.',
      link: 'https://example.com',
    },
    {
      id: 'p2',
      name: 'Event Manager',
      description: 'A campus event platform with registrations and QR check-in.',
      link: 'https://example.com',
    },
  ],
  certifications: [{ id: 'c1', name: 'Front-End Developer Certificate', issuer: 'Example Academy', year: '2025' }],
  socialLinks: { github: 'https://github.com/example', linkedin: 'https://linkedin.com/in/example', twitter: '', website: '' },
  sectionVisibility: {
    about: true, skills: true, experience: true, projects: true,
    education: true, certifications: true, contact: true,
  },
  sectionOrder: [...DEFAULT_ORDER],
  theme: { accent: '#c8f542' },
}

export const cloneSample = () => JSON.parse(JSON.stringify(SAMPLE_DATA))
