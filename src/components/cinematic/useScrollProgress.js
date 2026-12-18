import { useCallback, useRef } from 'react'

/** Stable progress ref for ScrollTrigger → R3F without React re-renders. */
export function useScrollProgress() {
  const progressRef = useRef(0)
  const onProgress = useCallback((value) => {
    progressRef.current = Number.isFinite(value) ? value : 0
  }, [])
  return { progressRef, onProgress }
}
