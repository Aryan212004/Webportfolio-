// Single source of truth for SEO. Used by the React app (RouteSeo, SeoLanding) AND by
// scripts/generate-seo-pages.mjs at build time. Keep this file plain JavaScript (no JSX).
export const SITE_URL = 'https://webportfolio.website'
export const SITE_NAME = 'Web Portfolio'
export const OG_IMAGE = `${SITE_URL}/og-image.png`

// Pages that need a login. They are never indexed.
export const PRIVATE_PREFIXES = ['/dashboard', '/preview', '/welcome', '/reset-password']

const PRICING_FAQ = {
  q: 'How much does it cost?',
  a: 'Building and previewing your portfolio is free. Publishing costs ₹49 per month for each published portfolio, with a free trial to start. You can cancel any time from My Portfolios.',
}

export const PAGES = [
  {
    path: '/',
    label: 'Home',
    title: 'Web Portfolio – Build Your Professional Portfolio Website',
    description:
      'Create your professional portfolio website in minutes. Turn your resume into a beautiful online portfolio, pick a template and share your link.',
    h1: 'Turn your resume into a professional portfolio website',
    intro:
      'Upload your resume, choose a template, edit your details and publish your own portfolio link in minutes. No coding or design skills needed.',
    index: true,
  },
  {
    path: '/resume-to-portfolio',
    label: 'Resume to portfolio',
    title: 'Resume to Portfolio Website Converter | Web Portfolio',
    description:
      'Upload your PDF or Word resume and get an editable portfolio website. Pick a template, adjust your details and publish your own link.',
    h1: 'Turn your resume into a portfolio website',
    intro:
      'Upload your resume and Web Portfolio pulls out your experience, skills, education and projects, then places them in a template you can edit. No coding and no blank page to stare at.',
    index: true,
    landing: {
      kicker: 'RESUME TO PORTFOLIO',
      benefitsTitle: 'From a PDF to a website in a few steps',
      benefits: [
        { title: 'Start from your resume', text: 'Upload a PDF or Word (.docx) file and your details are filled in for you. Review and correct anything before you publish.' },
        { title: 'Pick a template', text: 'Choose from 100+ designs, from dark developer layouts to clean minimal ones, and switch any time without retyping.' },
        { title: 'Edit and preview', text: 'Change your text and details in the editor, choose your accent colour and preview the result before it goes live.' },
        { title: 'Share one link', text: 'Publish when you are ready and add your link to your resume, LinkedIn and job applications.' },
      ],
      faq: [
        { q: 'Which resume formats work?', a: 'PDF and Word (.docx) files. Resumes with real text work best. A scanned picture of a resume may not be read correctly.' },
        { q: 'Will every detail be read perfectly?', a: 'Resume layouts vary a lot, so check the filled-in details and fix anything that looks off before you publish.' },
        { q: 'Can I change the template later?', a: 'Yes. Your details stay saved, so you can try other templates without typing everything again.' },
        PRICING_FAQ,
      ],
    },
  },
  {
    path: '/portfolio-website-builder',
    label: 'Portfolio website builder',
    title: 'Portfolio Website Builder – No Coding Needed | Web Portfolio',
    description:
      'Build a professional portfolio website without code. Add your details, choose a template, preview it and publish your own link in minutes.',
    h1: 'A portfolio website builder that does the heavy lifting',
    intro:
      'Add your experience, skills and projects, pick a design and publish. Web Portfolio handles the layout, so you can focus on what you want people to see.',
    index: true,
    landing: {
      kicker: 'PORTFOLIO WEBSITE BUILDER',
      benefitsTitle: 'Everything you need to look professional online',
      benefits: [
        { title: 'No code, no design skills', text: 'Fill in your details and the template takes care of layout, spacing and mobile screens.' },
        { title: '100+ templates', text: 'Dark, light, minimal, bold and editorial designs, so there is a look that matches your work.' },
        { title: 'Built for job hunting', text: 'Sections for about, skills, experience, projects, education, certifications and contact.' },
        { title: 'Your own link', text: 'Publish and share one link in applications, on LinkedIn and in your email signature.' },
      ],
      faq: [
        { q: 'Do I need to know how to code?', a: 'No. You edit your content in a form and pick a template. There is nothing to install or host.' },
        { q: 'Can I preview before I pay?', a: 'Yes. Building and previewing is free. Payment is only needed when you publish.' },
        { q: 'What happens if I cancel?', a: 'Your subscription stops and the published page goes offline. Your saved details stay in your account.' },
        PRICING_FAQ,
      ],
    },
  },
  {
    path: '/portfolio-for-students',
    label: 'Portfolio for students',
    title: 'Portfolio Website for Students and Freshers | Web Portfolio',
    description:
      'No work experience yet? Show projects, skills, education and certifications on a clean portfolio website you can add to your resume and applications.',
    h1: 'A portfolio website for students and freshers',
    intro:
      'Recruiters like to see proof of what you can do. Put your projects, skills, education and certifications on one page, and share a link instead of a long attachment.',
    index: true,
    landing: {
      kicker: 'FOR STUDENTS AND FRESHERS',
      benefitsTitle: 'Show what you can do, even without a job history',
      benefits: [
        { title: 'Lead with projects', text: 'Class projects, internships and side projects get the space they deserve, with links to code or live demos.' },
        { title: 'Education and certifications', text: 'Courses, degrees and certificates sit in their own sections, so they are easy to find.' },
        { title: 'A link recruiters can open', text: 'A short link is easier to open and forward than a PDF, and you can update it any time.' },
        { title: 'Affordable', text: 'Publish when you start applying and cancel when you are done. It is ₹49 per month for each published portfolio.' },
      ],
      faq: [
        { q: 'I have no work experience. Is that a problem?', a: 'No. Focus on projects, skills, education and certifications, and add experience when you have it.' },
        { q: 'Which template should I choose?', a: 'Minimal and professional templates suit most applications. Developers often prefer the dark and terminal styles. You can switch without losing your content.' },
        { q: 'Can I start from my resume?', a: 'Yes. Upload a PDF or Word resume and your details are filled in for you to review.' },
        PRICING_FAQ,
      ],
    },
  },
  {
    path: '/portfolio-for-developers',
    label: 'Portfolio for developers',
    title: 'Developer Portfolio Website Builder | Web Portfolio',
    description:
      'Create a developer portfolio with projects, skills and links to GitHub and LinkedIn. Pick a dark, terminal or minimal template and publish.',
    h1: 'A developer portfolio that shows your work',
    intro:
      'Put your projects, stack and profile links on one fast page. Choose a template made for developers and skip the hours of building a site from scratch.',
    index: true,
    landing: {
      kicker: 'FOR DEVELOPERS',
      benefitsTitle: 'A portfolio that looks like you wrote it, without writing it',
      benefits: [
        { title: 'Templates for developers', text: 'Dark layouts, terminal-style pages and clean minimal designs, all included.' },
        { title: 'Projects front and centre', text: 'Describe what you built and link to the repository or live demo.' },
        { title: 'Your profiles in one place', text: 'Add GitHub, LinkedIn and other links so people can find the rest of your work.' },
        { title: 'Start from your resume', text: 'Upload your resume to fill in the basics, then spend your time on the projects.' },
      ],
      faq: [
        { q: 'Can I link to GitHub and live demos?', a: 'Yes. Add links to each project and add your GitHub, LinkedIn and other profiles.' },
        { q: 'Do I need to host anything?', a: 'No. Web Portfolio hosts the published page for you at your own link.' },
        { q: 'Can I change how it looks later?', a: 'Yes. Switch templates and accent colours at any time. Your content stays the same.' },
        PRICING_FAQ,
      ],
    },
  },
  {
    path: '/privacy',
    label: 'Privacy Policy',
    title: 'Privacy Policy | Web Portfolio',
    description: 'How Web Portfolio collects, uses and protects your information.',
    h1: 'Privacy Policy',
    intro: 'How Web Portfolio collects, uses and protects your information.',
    index: true,
  },
  {
    path: '/terms',
    label: 'Terms of Service',
    title: 'Terms of Service | Web Portfolio',
    description: 'The terms that apply when you use Web Portfolio to build and publish your portfolio.',
    h1: 'Terms of Service',
    intro: 'The terms that apply when you use Web Portfolio to build and publish your portfolio.',
    index: true,
  },
  { path: '/login', label: 'Log in', title: 'Log in | Web Portfolio', description: 'Log in to manage your portfolios.', h1: 'Log in', intro: 'Log in to manage your portfolios.', index: false },
  { path: '/signup', label: 'Sign up', title: 'Create your account | Web Portfolio', description: 'Create a Web Portfolio account and start building your portfolio.', h1: 'Create your account', intro: 'Start building your portfolio in minutes.', index: false },
  { path: '/forgot-password', label: 'Forgot password', title: 'Reset your password | Web Portfolio', description: 'Reset your Web Portfolio password.', h1: 'Forgot your password?', intro: 'Enter your email and we will send you a reset link.', index: false },
]

export const normalizePath = (p = '/') => {
  const clean = p.split('?')[0].split('#')[0]
  return clean.length > 1 ? clean.replace(/\/+$/, '') : '/'
}

// GitHub Pages serves folders with a trailing slash, so canonical URLs use one.
export const pageUrl = (path) => {
  const n = normalizePath(path)
  return n === '/' ? `${SITE_URL}/` : `${SITE_URL}${n}/`
}

export const findPage = (path) => PAGES.find((p) => p.path === normalizePath(path))

export const isPrivatePath = (path) => {
  const n = normalizePath(path)
  return PRIVATE_PREFIXES.some((prefix) => n === prefix || n.startsWith(`${prefix}/`))
}