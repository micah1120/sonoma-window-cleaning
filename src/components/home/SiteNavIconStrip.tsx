import { Link, useLocation } from 'react-router-dom'

import { CalendarCheck, Calculator } from 'lucide-react'

import { navTooltipBelow, navTooltipLeft } from '@/components/home/nav-tooltips'
import {
  siteNavIconStroke,
  solarLucideStroke,
  siteNavLinks,
  siteNavStripItemCount,
} from '@/components/home/site-nav-links'
import { cn } from '@/lib/utils'

type SiteNavIconStripProps = {
  open: boolean
  /** Home opens a horizontal row to the left of the button. Other pages drop down. */
  expand?: 'down' | 'left'
  onNavigate: () => void
  onBook: () => void
  onQuote: () => void
}

export function SiteNavIconStrip({
  open,
  expand = 'down',
  onNavigate,
  onBook,
  onQuote,
}: SiteNavIconStripProps) {
  const location = useLocation()
  const opensLeft = expand === 'left'
  const navRowStyle = opensLeft
    ? ({ width: '4.75rem', height: '4.75rem' } as const)
    : ({
        height: `calc((100dvh - 4.75rem) / ${siteNavStripItemCount})`,
        maxHeight: '4.75rem',
        minHeight: '2.75rem',
      } as const)
  const tooltipClass = opensLeft ? navTooltipBelow : navTooltipLeft

  return (
    <nav
      className={cn(
        'flex items-stretch overflow-visible transition-[max-height,max-width,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]',
        opensLeft ? 'h-[4.75rem] flex-row' : 'w-[4.75rem] flex-col',
        open
          ? opensLeft
            ? 'max-w-[calc(4.75rem*9)] opacity-100'
            : 'max-h-[calc(100dvh-4.75rem)] opacity-100'
          : 'pointer-events-none overflow-hidden opacity-0',
        !open && (opensLeft ? 'max-w-0' : 'max-h-0'),
      )}
      aria-label="Pages"
      aria-hidden={!open}
    >
      {siteNavLinks.map((link, index) => {
        const Icon = 'icon' in link ? link.icon : null
        const active = location.pathname === link.to
        const className = cn(
          'group/icon relative z-[1] flex min-h-11 w-full shrink-0 items-center justify-center transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
          open ? 'translate-y-0 opacity-100' : opensLeft ? 'translate-x-2 opacity-0' : '-translate-y-2 opacity-0',
          active
            ? 'bg-[var(--oasis-fill-active)] text-[var(--oasis-navy)]'
            : 'text-[var(--oasis-navy-muted)] hover:bg-[var(--oasis-fill-idle)] hover:text-[var(--oasis-navy)]',
        )
        const style = {
          ...navRowStyle,
          transitionDelay: open ? `${60 + index * 35}ms` : '0ms',
        }

        return (
          <Link
            key={link.id}
            to={link.to}
            aria-label={link.label}
            aria-current={active ? 'page' : undefined}
            onClick={onNavigate}
            tabIndex={open ? 0 : -1}
            style={style}
            className={className}
          >
            {'imageSrc' in link ? (
              <img
                src={link.imageSrc}
                alt=""
                className={cn(
                  'w-auto object-contain mix-blend-multiply',
                  link.id === 'screens'
                    ? 'size-9 max-h-[2.35rem]'
                    : 'size-11 max-h-[3rem]',
                )}
              />
            ) : Icon ? (
              <Icon
                className={link.id === 'solar' ? 'size-8' : 'size-6'}
                strokeWidth={
                  link.id === 'solar' ? solarLucideStroke : siteNavIconStroke
                }
              />
            ) : null}
            <span role="tooltip" className={tooltipClass}>
              {link.label}
            </span>
          </Link>
        )
      })}
      <button
        type="button"
        aria-label="Quote"
        tabIndex={open ? 0 : -1}
        onClick={() => {
          onNavigate()
          onQuote()
        }}
        style={{
          ...navRowStyle,
          transitionDelay: open ? `${60 + siteNavLinks.length * 35}ms` : '0ms',
        }}
        className={cn(
          'group/icon relative z-[1] flex min-h-11 w-full shrink-0 items-center justify-center text-[var(--oasis-navy)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[var(--oasis-fill-idle)]',
          open ? 'translate-y-0 opacity-100' : opensLeft ? 'translate-x-2 opacity-0' : '-translate-y-2 opacity-0',
        )}
      >
        <Calculator className="size-6" strokeWidth={siteNavIconStroke} />
        <span role="tooltip" className={tooltipClass}>
          Quote
        </span>
      </button>
      <button
        type="button"
        aria-label="Book now"
        tabIndex={open ? 0 : -1}
        onClick={() => {
          onNavigate()
          onBook()
        }}
        style={{
          ...navRowStyle,
          transitionDelay: open ? `${60 + (siteNavLinks.length + 1) * 35}ms` : '0ms',
        }}
        className={cn(
          'group/icon relative z-[1] flex min-h-11 w-full shrink-0 items-center justify-center text-[var(--oasis-navy)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[var(--oasis-fill-idle)]',
          open ? 'translate-y-0 opacity-100' : opensLeft ? 'translate-x-2 opacity-0' : '-translate-y-2 opacity-0',
        )}
      >
        <CalendarCheck className="size-6" strokeWidth={siteNavIconStroke} />
        <span role="tooltip" className={tooltipClass}>
          Book now
        </span>
      </button>
    </nav>
  )
}
