import { useCallback, useEffect, useState, type RefObject } from 'react'
import { ChevronDown } from 'lucide-react'

import { cn } from '@/lib/utils'

const SCROLL_EDGE_PX = 24
const SCROLL_STEP_RATIO = 0.72

type InnerPageScrollCueProps = {
  scrollRef: RefObject<HTMLElement | null>
}

/** Floating chevron on scrollable inner pages — down at top, flips up after scroll. */
export function InnerPageScrollCue({ scrollRef }: InnerPageScrollCueProps) {
  const [visible, setVisible] = useState(false)
  const [pointsUp, setPointsUp] = useState(false)

  const sync = useCallback(() => {
    const el = scrollRef.current
    if (!el) return

    const { scrollTop, scrollHeight, clientHeight } = el
    const overflow = scrollHeight - clientHeight > SCROLL_EDGE_PX
    if (!overflow) {
      setVisible(false)
      return
    }

    const canScrollUp = scrollTop > SCROLL_EDGE_PX
    const canScrollDown =
      scrollTop + clientHeight < scrollHeight - SCROLL_EDGE_PX
    const up = canScrollUp

    setPointsUp(up)
    setVisible(up ? canScrollUp : canScrollDown)
  }, [scrollRef])

  useEffect(() => {
    const el = scrollRef.current
    if (!el) return

    sync()
    el.addEventListener('scroll', sync, { passive: true })
    const observer = new ResizeObserver(sync)
    observer.observe(el)

    return () => {
      el.removeEventListener('scroll', sync)
      observer.disconnect()
    }
  }, [scrollRef, sync])

  function handleClick() {
    const el = scrollRef.current
    if (!el) return
    const distance = el.clientHeight * SCROLL_STEP_RATIO
    el.scrollBy({ top: pointsUp ? -distance : distance, behavior: 'smooth' })
  }

  if (!visible) return null

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={pointsUp ? 'Scroll up' : 'Scroll down'}
      className={cn(
        'pointer-events-auto absolute z-20 flex size-10 items-center justify-center rounded-full border border-white/25 bg-[var(--oasis-navy)] text-white shadow-[0_10px_32px_rgba(34,51,79,0.35)] transition-transform hover:scale-105 active:scale-95',
        'right-4 bottom-5 sm:right-6 sm:bottom-6 lg:right-10 lg:bottom-8',
      )}
    >
      <ChevronDown
        className={cn(
          'size-[1.35rem] transition-transform duration-300 ease-out',
          pointsUp && 'rotate-180',
          !pointsUp && 'motion-safe:animate-oasis-scroll-cue-bob',
        )}
        strokeWidth={2.25}
        aria-hidden
      />
    </button>
  )
}