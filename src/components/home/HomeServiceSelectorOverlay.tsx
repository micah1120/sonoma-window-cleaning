import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { CalendarDays, SolarPanel, X } from 'lucide-react'

import {
  bookNowSelectorStroke,
  solarLucideSelectorStroke,
} from '@/components/home/site-nav-links'
import { siteConfig, type ServiceId } from '@/config/site'
import { serviceWindowIcons } from '@/config/window-icons'
import { cn } from '@/lib/utils'

const serviceLucideClass =
  'size-14 text-[var(--oasis-navy)] transition-colors group-hover:text-white group-focus-visible:text-white'

const storefrontLucideClass =
  'size-12 text-[var(--oasis-navy)] transition-colors group-hover:text-white group-focus-visible:text-white'

const serviceSelectorCardClass =
  'group flex h-full min-h-28 w-full flex-col items-stretch rounded-2xl border border-[color-mix(in_srgb,var(--oasis-navy)_12%,transparent)] bg-white px-2 py-2 text-center text-[var(--oasis-navy)] transition-colors duration-200 hover:border-[var(--oasis-navy)] hover:bg-[var(--oasis-navy)] hover:text-white focus-visible:border-[var(--oasis-navy)] focus-visible:bg-[var(--oasis-navy)] focus-visible:text-white focus-visible:outline-none sm:px-3 sm:py-3'

const serviceSelectorLabelClass =
  'shrink-0 px-0.5 pb-0.5 pt-1 font-sans text-[11px] font-semibold tracking-wide text-[var(--oasis-navy)] uppercase transition-colors group-hover:text-white group-focus-visible:text-white sm:text-xs'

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
      ? 'size-[4.5rem]'
      : id === 'gutter-guards'
        ? 'size-[3.75rem]'
        : id === 'holiday-lights' || id === 'screens'
          ? 'size-14 sm:size-[3.5rem]'
          : 'size-full'
  return (
    <span className="relative block size-16 sm:size-20">
      <img
        src={src}
        alt=""
        className={cn(
          'absolute inset-0 m-auto object-contain mix-blend-multiply opacity-100 transition-opacity duration-200 group-hover:opacity-0 group-focus-visible:opacity-0',
          compactImg,
        )}
      />
      <img
        src={src}
        alt=""
        className={cn(
          'absolute inset-0 m-auto object-contain opacity-0 mix-blend-screen transition-opacity duration-200 [filter:invert(1)_grayscale(1)_brightness(2)] group-hover:opacity-100 group-focus-visible:opacity-100',
          compactImg,
        )}
      />
    </span>
  )
}

type HomeServiceSelectorOverlayProps = {
  open: boolean
  onClose: () => void
  onBook: () => void
}

export function HomeServiceSelectorOverlay({
  open,
  onClose,
  onBook,
}: HomeServiceSelectorOverlayProps) {
  useEffect(() => {
    if (!open) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previous
      document.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-[65] overflow-y-auto overscroll-contain lg:z-[70]"
      role="dialog"
      aria-modal
      aria-labelledby="home-service-selector-title"
    >
      <div className="relative flex min-h-full items-center justify-center p-4 pt-8 pb-[calc(75px+1.25rem)] sm:p-6 lg:pb-10">
      <button
        type="button"
        className="absolute inset-0 bg-white motion-safe:animate-in motion-safe:fade-in motion-safe:duration-200"
        aria-label="Close service selector"
        onClick={onClose}
      />
      <section className="relative z-10 w-full max-w-3xl rounded-[2rem] bg-white px-5 py-10 shadow-[0_24px_70px_rgba(34,51,79,0.1)] motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-4 motion-safe:duration-300 sm:px-12 sm:py-14">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 flex size-9 items-center justify-center rounded-full border border-black/10 bg-white text-black/50 shadow-sm transition-colors hover:text-black sm:top-6 sm:right-6"
          aria-label="Close"
        >
          <X className="size-5" strokeWidth={1.25} />
        </button>
        <img
          src={siteConfig.logo}
          alt=""
          className="mx-auto block h-auto w-[min(12rem,62vw)]"
        />
        <p
          id="home-service-selector-title"
          className="mt-6 text-center font-sans text-sm font-semibold text-[var(--oasis-navy)]"
        >
          Which service would you like?
        </p>
        <ul className="mt-4 grid grid-cols-2 items-stretch gap-2 sm:grid-cols-4 sm:gap-3">
          {siteConfig.services.map((service) => (
            <li key={service.id} className="flex min-w-0">
              <Link
                to={service.href}
                className={serviceSelectorCardClass}
                onClick={onClose}
              >
                <span className="flex min-h-16 flex-1 items-center justify-center sm:min-h-20">
                  <ServiceCardIcon id={service.id} />
                </span>
                <span className={serviceSelectorLabelClass}>{service.label}</span>
              </Link>
            </li>
          ))}
          <li className="flex min-w-0">
            <button
              type="button"
              onClick={() => {
                onClose()
                onBook()
              }}
              className={serviceSelectorCardClass}
            >
              <span className="flex min-h-16 flex-1 items-center justify-center sm:min-h-20">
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
      </div>
    </div>
  )
}