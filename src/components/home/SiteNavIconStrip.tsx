import { Link, useLocation } from 'react-router-dom'

import { CalendarCheck, Calculator } from 'lucide-react'

import { navTooltipLeft } from '@/components/home/nav-tooltips'
import {
  siteNavIconStroke,
  solarLucideStroke,
  siteNavLinks,
  siteNavStripItemCount,
} from '@/components/home/site-nav-links'
import { cn } from '@/lib/utils'

type SiteNavIconStripProps = {
  open: boolean
  onNavigate: () => void
  onBook: () => void
  onQuote: () => void
}

export function SiteNavIconStrip({
  open,
  onNavigate,
  onBook,
  onQuote,
}: SiteNavIconStripProps) {
  const location = useLocation()
  const navRowStyle = {
    height: `calc((100dvh - 4.75rem) / ${siteNavStripItemCount})`,
    maxHeight: '4.75rem',
    minHeight: '2.75rem',
  } as const

  return (
    <nav
      className={cn(
        'flex w-[4.75rem] flex-col items-stretch overflow-x-visible transition-[max-height,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]',
        open
          ? 'max-h-[calc(100dvh-4.75rem)] opacity-100'
          : 'pointer-events-none max-h-0 overflow-hidden opacity-0',
      )}
      aria-label="Pages"
      aria-hidden={!open}
    >
      {siteNavLinks.map((link, index) => {
        const Icon = 'icon' in link ? link.icon : null
        const active = location.pathname === link.to
        const className = cn(
          'group/icon relative z-[1] flex min-h-11 w-full shrink-0 items-center justify-center transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
          open ? 'translate-y-0 opacity-100' : '-translate-y-2 opacity-0',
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
            <span role="tooltip" className={navTooltipLeft}>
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
          open ? 'translate-y-0 opacity-100' : '-translate-y-2 opacity-0',
        )}
      >
        <Calculator className="size-6" strokeWidth={siteNavIconStroke} />
        <span role="tooltip" className={navTooltipLeft}>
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
          open ? 'translate-y-0 opacity-100' : '-translate-y-2 opacity-0',
        )}
      >
        <CalendarCheck className="size-6" strokeWidth={siteNavIconStroke} />
        <span role="tooltip" className={navTooltipLeft}>
          Book now
        </span>
      </button>
    </nav>
  )
}
