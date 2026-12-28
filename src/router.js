import { useEffect, useState } from 'react'

// Clean section URLs (/projects, /contact …) for a single-page site.
// Each path maps to a section id; '/' is the top of the page.
export const sections = {
  projects: 's-projects',
  experience: 's-experience',
  skills: 's-skills',
  github: 's-github',
  contact: 's-contact',
}

const slugFromPath = (path) => path.replace(/^\/+|\/+$/g, '')

let lockUntil = 0 // ignore scroll-spy while a programmatic scroll runs

// The section the URL points at ('' for the top), shared with the nav so it can mark the active link.
const activeListeners = new Set()
const currentSlug = () => {
  const slug = slugFromPath(window.location.pathname)
  return sections[slug] ? slug : ''
}
const announce = () => activeListeners.forEach((fn) => fn(currentSlug()))

function scrollToSlug(slug, smooth) {
  const id = sections[slug]
  const behavior = smooth ? 'smooth' : 'auto'
  lockUntil = Date.now() + 900
  if (!id) {
    window.scrollTo({ top: 0, behavior })
    return
  }
  document.getElementById(id)?.scrollIntoView({ behavior, block: 'start' })
}

// Click handler for in-page links: pushes /slug instead of #id.
export function goTo(event, slug) {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.button === 1) return
  event.preventDefault()
  const path = slug ? `/${slug}` : '/'
  if (window.location.pathname !== path) window.history.pushState(null, '', path)
  announce()
  scrollToSlug(slug, true)
}

// The same jump without smooth scrolling, for transitions that hide the move (v6 turns a page over it).
export function jumpTo(slug) {
  const path = slug ? `/${slug}` : '/'
  if (window.location.pathname !== path) window.history.pushState(null, '', path)
  announce()
  scrollToSlug(slug, false)
}

// Returns the active section slug and keeps the URL in step with scrolling.
export function useSectionRoutes() {
  const [active, setActive] = useState(currentSlug)

  useEffect(() => {
    activeListeners.add(setActive)
    return () => activeListeners.delete(setActive)
  }, [])

  useEffect(() => {
    const cleanups = []
    // Initial load: honour the path, fall back to '/' for unknown ones.
    const slug = slugFromPath(window.location.pathname)
    if (slug && !sections[slug]) {
      window.history.replaceState(null, '', '/')
      announce()
    } else if (slug) {
      lockUntil = Date.now() + 1500
      // Wait for layout (fonts, sticky bar) before jumping to the section.
      const t = setTimeout(() => scrollToSlug(slug, false), 60)
      cleanups.push(() => clearTimeout(t))
    }

    const onPop = () => {
      announce()
      scrollToSlug(slugFromPath(window.location.pathname), false)
    }
    window.addEventListener('popstate', onPop)

    // Scroll-spy: keep the URL in step with the section in view.
    const ids = Object.entries(sections)
    const visible = new Map()
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => visible.set(e.target.id, e.isIntersecting))
        if (Date.now() < lockUntil) return
        const current = ids.filter(([, id]) => visible.get(id)).pop()
        const path = current ? `/${current[0]}` : '/'
        if (window.location.pathname !== path) {
          window.history.replaceState(null, '', path)
          announce()
        }
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    ids.forEach(([, id]) => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })

    return () => {
      window.removeEventListener('popstate', onPop)
      observer.disconnect()
      cleanups.forEach((fn) => fn())
    }
  }, [])

  return active
}
