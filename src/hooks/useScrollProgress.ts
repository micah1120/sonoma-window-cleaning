import { useEffect, useRef, useState } from 'react'

type Options = {
  /** Extra viewport height multiplier for the scroll track (sticky feel). */
  travel?: number
}

export function useScrollProgress<T extends HTMLElement>({ travel = 1.15 }: Options = {}) {
  const ref = useRef<T | null>(null)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const node = ref.current
    if (!node) return

    let frame = 0

    function update() {
      const el = ref.current
      if (!el) return

      const rect = el.getBoundingClientRect()
      const viewport = window.innerHeight
      const track = viewport * travel
      const raw = (viewport - rect.top) / track
      setProgress(Math.min(1, Math.max(0, raw)))
    }

    function onScroll() {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [travel])

  return { ref, progress }
}