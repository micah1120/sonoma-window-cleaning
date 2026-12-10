import { useEffect, useState, type CSSProperties } from 'react'
import { useOutletContext } from 'react-router-dom'
import { Calendar, DollarSign, Van } from 'lucide-react'

import { HomeIntro } from '@/components/home/HomeIntro'
import { HomeServiceSelector } from '@/components/home/HomeServiceSelectorOverlay'
import { WinterCleaningFlyer } from '@/components/home/WinterCleaningFlyer'
import type { SiteOutletContext } from '@/components/layout/site-outlet-context'
import { siteConfig } from '@/config/site'
import { cn } from '@/lib/utils'

const winterFlyerKey = 'sonoma-winter-flyer'

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

const heroTitleLines = ['SONOMA', 'WINDOW', 'CLEANING'] as const

const heroTrustPoints = [
  { label: 'On time', Icon: Van },
  { label: 'Affordable', Icon: DollarSign },
  { label: 'Easy to book', Icon: Calendar },
] as const

export function HomePage() {
  const { openBook, openEstimate } = useOutletContext<SiteOutletContext>()
  const [revealed, setRevealed] = useState(prefersReducedMotion)
  const [flyerOpen, setFlyerOpen] = useState(false)

  useEffect(() => {
    if (!revealed) return
    if (sessionStorage.getItem(winterFlyerKey) === 'dismissed') return
    setFlyerOpen(true)
  }, [revealed])

  function closeFlyer() {
    sessionStorage.setItem(winterFlyerKey, 'dismissed')
    setFlyerOpen(false)
  }

  return (
    <div className="relative h-full min-h-0 overflow-hidden bg-white">
      {revealed ? null : <HomeIntro onDone={() => setRevealed(true)} />}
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
          'lg:px-12 lg:pb-14',
          revealed ? null : 'opacity-0',
        )}
      >
        <h1
          className={cn(
            revealed && 'oasis-fade-up',
            'font-sans font-black uppercase leading-[0.88] tracking-[-0.02em] text-white drop-shadow-[0_4px_32px_rgba(0,0,0,0.45)]',
          )}
        >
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
          className={revealed ? 'oasis-fade-up' : undefined}
          style={
            revealed
              ? ({ '--oasis-stagger-base': '280ms' } as CSSProperties)
              : undefined
          }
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
        <HomeServiceSelector onBook={openBook} />
        </div>
      </div>
      <WinterCleaningFlyer
        open={flyerOpen}
        onClose={closeFlyer}
        onBook={() => {
          closeFlyer()
          openBook()
        }}
        onEstimate={() => {
          closeFlyer()
          openEstimate('residential')
        }}
      />
    </div>
  )
}