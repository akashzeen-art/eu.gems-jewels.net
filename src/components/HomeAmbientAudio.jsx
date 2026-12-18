import { useEffect, useState } from 'react'
import {
  isSoundUnlocked,
  onSoundUnlocked,
  startHomeSound,
  unlockSoundFromTap,
} from '../audio/siteSounds'
import './HomeAmbientAudio.css'

/** Plays home background after intro; shows Tap for sound if still locked. */
export default function HomeAmbientAudio({ active }) {
  const [showTap, setShowTap] = useState(false)

  useEffect(() => {
    if (!active) {
      setShowTap(false)
      return undefined
    }
    startHomeSound()
    if (isSoundUnlocked()) {
      setShowTap(false)
      return onSoundUnlocked(() => setShowTap(false))
    }
    const timer = window.setTimeout(() => {
      if (!isSoundUnlocked()) setShowTap(true)
    }, 500)
    const remove = onSoundUnlocked(() => setShowTap(false))
    return () => {
      window.clearTimeout(timer)
      remove()
    }
  }, [active])

  if (!active || !showTap) return null

  return (
    <button
      type="button"
      className="home-tap-sound"
      aria-label="Tap for sound"
      onClick={() => {
        unlockSoundFromTap()
        setShowTap(false)
      }}
      onPointerDown={() => {
        unlockSoundFromTap()
        setShowTap(false)
      }}
    >
      Tap for sound
    </button>
  )
}
