export const BASE_DOMAIN = import.meta.env.VITE_BASE_DOMAIN || 'webportfolio.in'

// True when running on your own machine (npm run dev).
export const IS_LOCAL =
  typeof window !== 'undefined' &&
  ['localhost', '127.0.0.1'].includes(window.location.hostname)

// Local:      http://localhost:5173/p/username
// Production: https://username.webportfolio.in
export const publicUrl = (username) =>
  IS_LOCAL
    ? `${window.location.origin}/p/${username}`
    : `https://${username}.${BASE_DOMAIN}`

// Text shown beside the username input in the publish modal.
// Local: a prefix before the input. Production: a suffix after it.
export const URL_HINT = IS_LOCAL ? `${window.location.host}/p/` : `.${BASE_DOMAIN}`

export const RESERVED_USERNAMES = [
  'www', 'app', 'api', 'admin', 'dashboard', 'login', 'register', 'signup',
  'mail', 'support', 'help', 'blog', 'static', 'assets', 'cdn', 'ftp', 'root',
  'about', 'pricing', 'templates', 'settings', 'account', 'preview', 'p',
]

export const USERNAME_RE = /^[a-z0-9][a-z0-9-]{1,28}[a-z0-9]$/

// Free plan limits (see spec section 15)
export const FREE_PLAN_LIMITS = { portfolios: 3, published: 1 }