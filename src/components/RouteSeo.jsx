import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { SITE_NAME, SITE_URL, findPage, isPrivatePath, normalizePath, pageUrl } from '../seo/seoConfig.mjs'

function setMeta(attr, name, content) {
  let el = document.head.querySelector(`meta[${attr}="${name}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, name)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

function setCanonical(href) {
  let el = document.head.querySelector('link[rel="canonical"]')
  if (!el) {
    el = document.createElement('link')
    el.setAttribute('rel', 'canonical')
    document.head.appendChild(el)
  }
  el.setAttribute('href', href)
}

// Keeps the title, description, canonical URL and robots tag right as people move between pages.
export default function RouteSeo() {
  const { pathname } = useLocation()

  useEffect(() => {
    const page = findPage(pathname)

    if (page) {
      const url = pageUrl(page.path)
      document.title = page.title
      setMeta('name', 'description', page.description)
      setMeta('name', 'robots', page.index ? 'index, follow' : 'noindex, follow')
      setMeta('property', 'og:title', page.title)
      setMeta('property', 'og:description', page.description)
      setMeta('property', 'og:url', url)
      setMeta('name', 'twitter:title', page.title)
      setMeta('name', 'twitter:description', page.description)
      setCanonical(url)
      return
    }

    // Any other route (dashboard, preview, public portfolios at /p/name ...).
    const n = normalizePath(pathname)
    const url = `${SITE_URL}${n === '/' ? '/' : n}`
    setCanonical(url)
    setMeta('property', 'og:url', url)
    if (isPrivatePath(pathname)) {
      document.title = SITE_NAME
      setMeta('name', 'robots', 'noindex, nofollow')
    } else {
      setMeta('name', 'robots', 'index, follow')
    }
  }, [pathname])

  return null
}