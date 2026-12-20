export const BASE_DOMAIN = import.meta.env.VITE_BASE_DOMAIN || 'webportfolio.website'

const host = typeof window !== 'undefined' ? window.location.hostname : ''

// True when running on your own machine (npm run dev).
export const IS_LOCAL = ['localhost', '127.0.0.1'].includes(host)

// Per-user subdomains (aryan.webportfolio.website) only when VITE_USE_SUBDOMAINS=true.
// Until then every environment uses <site>/p/username links.
export const USE_SUBDOMAINS = import.meta.env.VITE_USE_SUBDOMAINS === 'true' && !IS_LOCAL
export const PATH_MODE = !USE_SUBDOMAINS

// '/' in dev and on your own domain, '/Webportfolio-/' on the github.io address.
const BASE_PATH = import.meta.env.BASE_URL

// Path mode:  https://<site>/<base>p/username
// Subdomains: https://username.webportfolio.website
export const publicUrl = (username) =>
  PATH_MODE
    ? `${window.location.origin}${BASE_PATH}p/${username}`
    : `https://${username}.${BASE_DOMAIN}`

// Shown beside the username input: a prefix in path mode, a suffix for subdomains.
export const URL_HINT = PATH_MODE ? `${window.location.host}${BASE_PATH}p/` : `.${BASE_DOMAIN}`

export const RESERVED_USERNAMES = [
  'www', 'app', 'api', 'admin', 'dashboard', 'login', 'register', 'signup',
  'mail', 'support', 'help', 'blog', 'static', 'assets', 'cdn', 'ftp', 'root',
  'about', 'pricing', 'templates', 'settings', 'account', 'preview', 'p',
]

export const USERNAME_RE = /^[a-z0-9][a-z0-9-]{1,28}[a-z0-9]$/

// Limits on how many portfolios one account can create.
export const FREE_PLAN_LIMITS = { portfolios: 3, published: 1 }

// Display only. The real prices live in your Razorpay plans, the real trial length in the
// TRIAL_DAYS secret. Keep these in sync with them.
export const PLAN = { priceInr: 49, priceUsd: 2.5, trialDays: 3 }

// Flip to true only after Razorpay approves international payments AND your checkout can
// charge a USD plan. Until then the USD price is shown with a "being enabled" note.
export const INTERNATIONAL_ENABLED = false