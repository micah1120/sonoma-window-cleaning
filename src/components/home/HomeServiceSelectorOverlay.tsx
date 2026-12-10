import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarDays, SolarPanel } from 'lucide-react'

import {
  bookNowSelectorStroke,
  solarLucideSelectorStroke,
} from '@/components/home/site-nav-links'
import { siteConfig, type ServiceId } from '@/config/site'
import { serviceWindowIcons } from '@/config/window-icons'
import { cn } from '@/lib/utils'

const serviceLucideClass =
  'size-12 text-[var(--oasis-navy)] transition-colors group-hover:text-white group-focus-visible:text-white group-data-[spotlight]:text-white'

const storefrontLucideClass =
  'size-10 text-[var(--oasis-navy)] transition-colors group-hover:text-white group-focus-visible:text-white group-data-[spotlight]:text-white'

const serviceSelectorCardClass =
  'group flex h-full min-h-[7.25rem] w-full flex-col items-stretch rounded-xl border border-[color-mix(in_srgb,var(--oasis-navy)_12%,transparent)] bg-white px-1.5 py-2.5 text-center text-[var(--oasis-navy)] transition-colors duration-300 hover:border-[var(--oasis-navy)] hover:bg-[var(--oasis-navy)] hover:text-white focus-visible:border-[var(--oasis-navy)] focus-visible:bg-[var(--oasis-navy)] focus-visible:text-white focus-visible:outline-none data-[spotlight]:border-[var(--oasis-navy)] data-[spotlight]:bg-[var(--oasis-navy)] data-[spotlight]:text-white'

const serviceSelectorLabelClass =
  'shrink-0 px-0.5 pb-1 pt-1.5 font-sans text-[13px] font-semibold leading-tight tracking-wide text-[var(--oasis-navy)] uppercase transition-colors group-hover:text-white group-focus-visible:text-white group-data-[spotlight]:text-white'

function ServiceCardIcon({ id }: { id: ServiceId }) {
  if (id === 'solar') {
    return (
      <SolarPanel
        className={serviceLucideClass}
        strokeWidth={solarLucideSelectorStroke}
      />
    )
  }
  const src = serviceWindowIcons[id]
  const compactImg =
    id === 'gutters'
      ? 'size-14'
      : id === 'gutter-guards'
        ? 'size-12'
        : id === 'holiday-lights' || id === 'screens'
          ? 'size-12'
          : 'size-16'
  return (
    <span className="relative block size-16">
      <img
        src={src}
        alt=""
        className={cn(
          'absolute inset-0 m-auto object-contain mix-blend-multiply opacity-100 transition-opacity duration-300 group-hover:opacity-0 group-focus-visible:opacity-0 group-data-[spotlight]:opacity-0',
          compactImg,
        )}
      />
      <img
        src={src}
        alt=""
        className={cn(
          'absolute inset-0 m-auto object-contain opacity-0 mix-blend-screen transition-opacity duration-300 [filter:invert(1)_grayscale(1)_brightness(2)] group-hover:opacity-100 group-focus-visible:opacity-100 group-data-[spotlight]:opacity-100',
          compactImg,
        )}
      />
    </span>
  )
}

type HomeServiceSelectorProps = {
  onBook: () => void
}

/** Service choices under the home trust pill. */
export function HomeServiceSelector({ onBook }: HomeServiceSelectorProps) {
  const itemCount = siteConfig.services.length + 1
  const [lit, setLit] = useState(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = window.setInterval(() => {
      setLit((current) => (current + 1) % itemCount)
    }, 1500)
    return () => window.clearInterval(timer)
  }, [paused, itemCount])

  return (
    <aside className="mt-5 hidden w-full lg:block">
      <section
        className="w-full rounded-[1.75rem] bg-white/80 px-3 py-4 shadow-[0_24px_70px_rgba(34,51,79,0.16)] sm:px-5 sm:py-7"
        aria-labelledby="home-service-selector-title"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false)
        }}
      >
        <p
          id="home-service-selector-title"
          className="text-center font-sans text-lg font-semibold text-[var(--oasis-navy)]"
        >
          What type of service do you need?
        </p>
        <ul className="mt-4 grid grid-cols-4 items-stretch gap-2">
          {siteConfig.services.map((service, index) => (
            <li key={service.id} className="flex min-w-0">
              <Link
                to={service.href}
                className={serviceSelectorCardClass}
                data-spotlight={lit === index && !paused ? '' : undefined}
              >
                <span className="flex min-h-16 flex-1 items-center justify-center">
                  <ServiceCardIcon id={service.id} />
                </span>
                <span className={serviceSelectorLabelClass}>{service.label}</span>
              </Link>
            </li>
          ))}
          <li className="flex min-w-0">
            <button
              type="button"
              onClick={onBook}
              className={serviceSelectorCardClass}
              data-spotlight={lit === siteConfig.services.length && !paused ? '' : undefined}
            >
              <span className="flex min-h-16 flex-1 items-center justify-center">
                <CalendarDays
                  className={storefrontLucideClass}
                  strokeWidth={bookNowSelectorStroke}
                />
              </span>
              <span className={serviceSelectorLabelClass}>Book now</span>
            </button>
          </li>
        </ul>
      </section>
    </aside>
  )
}