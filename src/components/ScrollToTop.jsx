import { useLayoutEffect, useEffect } from 'react'
import { useLocation } from 'react-router-dom'

function jumpToTop() {
  const top = 0
  const left = 0
  try {
    window.scrollTo({ top, left, behavior: 'instant' })
  } catch {
    window.scrollTo(left, top)
  }
  if (document.documentElement) document.documentElement.scrollTop = top
  if (document.body) document.body.scrollTop = top
}

/**
 * Always land at the top on navigation and refresh.
 * Hash anchors on the same visit still scroll to the target when present.
 */
export default function ScrollToTop() {
  const { pathname, search, hash } = useLocation()

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual'
    }
  }, [])

  useLayoutEffect(() => {
    if (hash) {
      const id = decodeURIComponent(hash.slice(1))
      const el = id ? document.getElementById(id) : null
      if (el) {
        el.scrollIntoView()
        return
      }
    }

    jumpToTop()
    // Late layout (images / async catalogue) can push scroll — re-assert top.
    const raf = requestAnimationFrame(jumpToTop)
    const t = window.setTimeout(jumpToTop, 0)
    return () => {
      cancelAnimationFrame(raf)
      window.clearTimeout(t)
    }
  }, [pathname, search, hash])

  return null
}
