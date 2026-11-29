import type { ReactNode } from 'react'

import { cn } from '@/lib/utils'
import { useInView } from '@/hooks/useInView'

type ScrollRevealProps = {
  children: ReactNode
  className?: string
  delayMs?: number
}

export function ScrollReveal({
  children,
  className,
  delayMs = 0,
}: ScrollRevealProps) {
  const { ref, inView } = useInView<HTMLDivElement>({ threshold: 0.15 })

  return (
    <div
      ref={ref}
      className={cn(
        'oasis-reveal transition-[transform,opacity] duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)]',
        inView
          ? 'translate-y-0 opacity-100'
          : 'translate-y-16 opacity-0',
        className,
      )}
      style={{ transitionDelay: inView ? `${delayMs}ms` : '0ms' }}
    >
      {children}
    </div>
  )
}