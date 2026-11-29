import { Link } from 'react-router-dom'

import { siteConfig } from '@/config/site'
import { cn } from '@/lib/utils'

const lines = siteConfig.name.toUpperCase().split(' ')

type ContentWordmarkProps = {
  className?: string
  /** Pin to top of scrolling left column on inner pages. */
  sticky?: boolean
  /** Home uses primary page title semantics. */
  asTitle?: boolean
  /** Home hero stack above intro copy. */
  variant?: 'compact' | 'hero'
}

export function ContentWordmark({
  className,
  sticky = false,
  asTitle = false,
  variant = 'compact',
}: ContentWordmarkProps) {
  const lineClass =
    variant === 'hero'
      ? 'block text-[clamp(2.5rem,12vw,4rem)] lg:text-[clamp(3.5rem,6.2vw,5.5rem)]'
      : 'block text-[clamp(2.25rem,6vw,3.65rem)] lg:text-[clamp(2.45rem,4.5vw,3.85rem)]'

  const stack = (
    <span
      className={cn(
        'flex flex-col font-sans font-black uppercase text-inherit',
        variant === 'hero'
          ? 'leading-[0.78] tracking-[-0.04em]'
          : 'leading-[0.8] tracking-[-0.04em]',
      )}
    >
      {lines.map((line) => (
        <span key={line} className={lineClass}>
          {line}
        </span>
      ))}
    </span>
  )

  return (
    <Link
      to="/"
      className={cn(
        'inline-block text-[var(--oasis-ink)] transition-opacity hover:opacity-80',
        sticky &&
          'sticky top-0 z-20 -mx-5 bg-white/95 px-5 pb-4 pt-2 backdrop-blur-sm sm:-mx-8 sm:px-8 lg:top-0 lg:mx-0 lg:bg-white lg:px-0 lg:pb-6 lg:pt-0',
        className,
      )}
      aria-label={`${siteConfig.name} — Home`}
    >
      {asTitle ? (
        <h1 className="text-inherit [text-shadow:0_4px_28px_rgba(0,0,0,0.55)] lg:text-shadow-none">
          {stack}
        </h1>
      ) : (
        <div aria-hidden>{stack}</div>
      )}
    </Link>
  )
}