import { type CSSProperties } from 'react'
import { useOutletContext } from 'react-router-dom'
import { Calendar, DollarSign, Van } from 'lucide-react'

import { HomeServiceSelector } from '@/components/home/HomeServiceSelectorOverlay'
import type { SiteOutletContext } from '@/components/layout/site-outlet-context'
import { siteConfig } from '@/config/site'
import { cn } from '@/lib/utils'

const heroTitleLines = ['SONOMA', 'WINDOW', 'CLEANING'] as const

const heroTrustPoints = [
  { label: 'On time', Icon: Van },
  { label: 'Affordable', Icon: DollarSign },
  { label: 'Easy to book', Icon: Calendar },
] as const

export function HomePage() {
  const { openBook } = useOutletContext<SiteOutletContext>()

  return (
    <div className="relative h-full min-h-0 overflow-hidden bg-white">
      <img
        src={siteConfig.heroImage}
        alt={siteConfig.heroImageAlt}
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[32%_68%]"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/72 via-black/28 to-black/10"
        aria-hidden
      />
      <div
        className={cn(
          'absolute inset-x-0 bottom-0 z-10 max-w-3xl px-5 pb-[calc(75px+1.75rem-50px)] sm:px-8 sm:pb-[calc(75px+2.25rem-50px)]',
          'lg:right-auto lg:max-w-[calc(100%-min(44rem,52%)-2.5rem)] lg:px-12 lg:pb-14',
        )}
      >
        <h1 className="oasis-fade-up font-sans font-black uppercase leading-[0.88] tracking-[-0.02em] text-white drop-shadow-[0_4px_32px_rgba(0,0,0,0.45)]">
          {heroTitleLines.map((line) => (
            <span
              key={line}
              className="block text-[clamp(2.65rem,13.5vw,5.75rem)]"
            >
              {line}
            </span>
          ))}
        </h1>
        <div
          className="oasis-fade-up"
          style={{ '--oasis-stagger-base': '280ms' } as CSSProperties}
        >
        <p className="mt-4 max-w-md font-sans text-[clamp(0.95rem,3.5vw,1.125rem)] leading-relaxed text-white/90 drop-shadow-md">
          Locally owned with over 15 years of experience. Spotless glass, screens,
          gutters, and solar for homes and businesses across Sonoma.
        </p>
        <div className="mt-5 w-fit max-w-full rounded-[1.75rem] border border-white/30 bg-white/40 px-5 py-3.5 shadow-[0_8px_32px_rgba(0,0,0,0.12)] backdrop-blur-md sm:rounded-[2rem] sm:px-6 sm:py-4">
          <ul className="flex flex-row flex-nowrap items-center gap-x-3.5 text-white sm:gap-x-8">
            {heroTrustPoints.map(({ label, Icon }) => (
              <li key={label} className="flex items-center gap-2.5">
                <Icon
                  className="size-5 shrink-0 sm:size-6"
                  strokeWidth={1.65}
                  aria-hidden
                />
                <span className="font-sans text-xs font-medium tracking-wide whitespace-nowrap sm:text-base">
                  {label}
                </span>
              </li>
            ))}
          </ul>
        </div>
        </div>
      </div>

      <HomeServiceSelector onBook={openBook} />
    </div>
  )
}