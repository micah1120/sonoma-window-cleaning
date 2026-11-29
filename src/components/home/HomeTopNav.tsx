import { useEffect, useRef, useState } from 'react'
import {
  CloudRain,
  Grid2x2,
  Home,
  Lightbulb,
  Sparkles,
  Store,
  Sun,
} from 'lucide-react'

import { siteConfig, type ServiceId } from '@/config/site'
import { cn } from '@/lib/utils'

type HomeTopNavProps = {
  onHome: () => void
  onEstimate: () => void
  onBook: () => void
}

const iconStroke = 1.25

const serviceIcons: Record<ServiceId, typeof Home> = {
  commercial: Store,
  residential: Home,
  screens: Sparkles,
  gutters: CloudRain,
  'gutter-guards': Grid2x2,
  solar: Sun,
  'holiday-lights': Lightbulb,
}

export function HomeTopNav({
  onHome,
  onEstimate,
  onBook,
}: HomeTopNavProps) {
  const [servicesOpen, setServicesOpen] = useState(false)
  const servicesRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!servicesOpen) return

    function onPointerDown(event: MouseEvent) {
      if (
        servicesRef.current &&
        !servicesRef.current.contains(event.target as Node)
      ) {
        setServicesOpen(false)
      }
    }

    document.addEventListener('mousedown', onPointerDown)
    return () => document.removeEventListener('mousedown', onPointerDown)
  }, [servicesOpen])

  return (
    <nav
      className="pointer-events-auto fixed top-0 right-0 z-30 hidden items-center gap-8 bg-[color-mix(in_srgb,var(--oasis-main)_75%,transparent)] px-10 py-10 backdrop-blur-sm lg:flex"
      aria-label="Primary"
    >
      <button
        type="button"
        onClick={onHome}
        className="font-sans text-[11px] uppercase tracking-[0.28em] text-oasis-ink transition-opacity hover:text-oasis-accent"
      >
        Home
      </button>

      <div ref={servicesRef} className="relative">
        <button
          type="button"
          onClick={() => setServicesOpen((open) => !open)}
          className="font-sans text-[11px] uppercase tracking-[0.28em] text-oasis-ink transition-opacity hover:text-oasis-accent"
          aria-expanded={servicesOpen}
          aria-haspopup="menu"
        >
          Services
        </button>
        {servicesOpen ? (
          <div
            className="absolute right-0 top-[calc(100%+12px)] w-72 border border-[var(--oasis-line)] bg-[var(--oasis-elevated)] p-4 shadow-[var(--oasis-shadow)]"
            role="menu"
          >
            <ul className="space-y-3">
              {siteConfig.services.map((service) => {
                const Icon = serviceIcons[service.id]
                return (
                  <li key={service.id}>
                    <button
                      type="button"
                      role="menuitem"
                      className="flex w-full items-start gap-3 text-left transition-opacity hover:opacity-70"
                      onClick={() => setServicesOpen(false)}
                    >
                      <Icon
                        className="mt-0.5 size-4 shrink-0"
                        strokeWidth={iconStroke}
                      />
                      <span>
                        <span className="block font-sans text-[11px] uppercase tracking-[0.18em]">
                          {service.title}
                        </span>
                        <span className="mt-1 block font-sans text-xs leading-relaxed text-black/55">
                          {service.description}
                        </span>
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
        ) : null}
      </div>

      <button
        type="button"
        onClick={onEstimate}
        className="font-sans text-[11px] uppercase tracking-[0.28em] text-oasis-ink transition-opacity hover:text-oasis-accent"
      >
        Estimate
      </button>

      <button
        type="button"
        onClick={onBook}
        className={cn(
          'rounded-full bg-oasis-accent px-6 py-2.5 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-white',
          'shadow-[var(--oasis-shadow-sm)] transition-[transform,box-shadow,opacity] hover:opacity-90 hover:shadow-[var(--oasis-shadow)] active:scale-[0.98]',
        )}
      >
        Book now
      </button>
    </nav>
  )
}