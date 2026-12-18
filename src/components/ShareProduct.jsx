import { useEffect, useId, useRef, useState } from 'react'

function productUrl(slug) {
  const path = String(slug || '').replace(/^\/+/, '')
  if (typeof window === 'undefined') return `/${path}`
  return `${window.location.origin}/${path}`
}

function waShareUrl(url, title) {
  const text = `${title}\n${url}`
  return `https://wa.me/?text=${encodeURIComponent(text)}`
}

export default function ShareProduct({ slug, title, className = '', variant = 'link' }) {
  const menuId = useId()
  const rootRef = useRef(null)
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const url = productUrl(slug)
  const label = title || 'Rudra Centre'

  useEffect(() => {
    if (!open) return
    const onDoc = (e) => {
      if (!rootRef.current?.contains(e.target)) setOpen(false)
    }
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', onDoc)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDoc)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  useEffect(() => {
    if (!copied) return
    const t = window.setTimeout(() => setCopied(false), 1800)
    return () => window.clearTimeout(t)
  }, [copied])

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
    } catch {
      try {
        const ta = document.createElement('textarea')
        ta.value = url
        ta.setAttribute('readonly', '')
        ta.style.position = 'fixed'
        ta.style.left = '-9999px'
        document.body.appendChild(ta)
        ta.select()
        document.execCommand('copy')
        document.body.removeChild(ta)
        setCopied(true)
      } catch {
        /* ignore */
      }
    }
  }

  const nativeShare = async () => {
    if (!navigator.share) {
      setOpen(true)
      return
    }
    try {
      await navigator.share({ title: label, text: label, url })
      setOpen(false)
    } catch (err) {
      if (err?.name === 'AbortError') return
      setOpen(true)
    }
  }

  const onShareClick = () => {
    setOpen((v) => !v)
  }

  const isIcon = variant === 'icon'

  return (
    <div ref={rootRef} className={`pd-share${isIcon ? ' pd-share--icon' : ''} ${className}`.trim()}>
      <button
        type="button"
        className={isIcon ? 'pd-wish pd-share-icon-btn' : 'pd-link-btn pd-share-trigger'}
        aria-label="Share product"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={onShareClick}
      >
        {isIcon ? <i className="fa-solid fa-share-nodes" aria-hidden="true" /> : 'Share'}
      </button>

      {open ? (
        <div id={menuId} className="pd-share-menu" role="menu" aria-label="Share product">
          <button type="button" role="menuitem" className="pd-share-item" onClick={() => { void copyLink() }}>
            {copied ? 'Link copied' : 'Copy link'}
          </button>
          {navigator.share ? (
            <button
              type="button"
              role="menuitem"
              className="pd-share-item"
              onClick={() => { void nativeShare() }}
            >
              Share via apps…
            </button>
          ) : null}
          <a
            role="menuitem"
            className="pd-share-item"
            href={waShareUrl(url, label)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setOpen(false)}
          >
            WhatsApp
          </a>
          <a
            role="menuitem"
            className="pd-share-item"
            href={`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(label)}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setOpen(false)}
          >
            Telegram
          </a>
          <a
            role="menuitem"
            className="pd-share-item"
            href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setOpen(false)}
          >
            Facebook
          </a>
          <a
            role="menuitem"
            className="pd-share-item"
            href={`mailto:?subject=${encodeURIComponent(label)}&body=${encodeURIComponent(`${label}\n${url}`)}`}
            onClick={() => setOpen(false)}
          >
            Email
          </a>
        </div>
      ) : null}
    </div>
  )
}
