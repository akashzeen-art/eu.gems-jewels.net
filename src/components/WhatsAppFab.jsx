import { useEffect, useState } from 'react'

export const WHATSAPP_NUMBER = '918929730856'

const TOPICS = [
  { id: 'rudraksha', label: 'Rudraksha', line: 'I am looking for Rudraksha.' },
  { id: 'gemstones', label: 'Gemstones', line: 'I am looking for gemstones.' },
  { id: 'yantras', label: 'Yantras', line: 'I am looking for Yantras.' },
  { id: 'idols', label: 'Idols', line: 'I am looking for idols.' },
  { id: 'order', label: 'Order or delivery', line: 'I need help with my order or delivery.' },
  { id: 'other', label: 'Something else', line: 'I have a question.' },
]

export function whatsAppHref(topicLine = '') {
  const text = [
    'Hello, welcome to Gems & Jewels.',
    'I would like to know more about your products.',
    topicLine,
  ].filter(Boolean).join('\n')
  return `https://api.whatsapp.com/send?phone=${WHATSAPP_NUMBER}&text=${encodeURIComponent(text)}`
}

export default function WhatsAppFab() {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <div className="wa-dock">
      {open ? (
        <div className="wa-panel" role="dialog" aria-labelledby="wa-panel-title">
          <div className="wa-panel-head">
            <p id="wa-panel-title">Gems &amp; Jewels</p>
            <button type="button" className="wa-panel-close" aria-label="Close" onClick={() => setOpen(false)}>
              <i className="fa-solid fa-xmark" />
            </button>
          </div>
          <p className="wa-panel-hello">Hello, welcome to Gems &amp; Jewels. How can we help you?</p>
          <div className="wa-panel-options">
            {TOPICS.map((topic) => (
              <a
                key={topic.id}
                className="wa-panel-option"
                href={whatsAppHref(topic.line)}
                target="_blank"
                rel="noreferrer"
                onClick={() => setOpen(false)}
              >
                {topic.label}
              </a>
            ))}
          </div>
        </div>
      ) : null}

      <button
        type="button"
        className="wa-fab"
        aria-expanded={open}
        aria-label={open ? 'Close WhatsApp menu' : 'Chat on WhatsApp'}
        onClick={() => setOpen((v) => !v)}
      >
        <i className={`fa-${open ? 'solid fa-xmark' : 'brands fa-whatsapp'}`} aria-hidden="true" />
        <span>{open ? 'Close' : 'WhatsApp'}</span>
      </button>
    </div>
  )
}
