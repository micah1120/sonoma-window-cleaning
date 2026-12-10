import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import {
  Building,
  CloudRain,
  House,
  PanelTop,
  ShieldCheck,
  Store,
  Umbrella,
  Warehouse,
  X,
} from 'lucide-react'

import { oasisBackdropScrim } from '@/components/home/oasis-ui'
import { cn } from '@/lib/utils'

const places = [
  { label: 'Stores', Icon: Store },
  { label: 'Homes', Icon: House },
  { label: 'Offices', Icon: Building },
  { label: 'And more', Icon: Warehouse },
] as const

const shelter = [
  {
    title: 'Overhangs',
    body: 'Most homes sit back under the roof, so the glass stays out of the weather.',
    Icon: PanelTop,
  },
  {
    title: 'Awnings',
    body: 'Storefronts are usually covered over the sidewalk, even when the street is wet.',
    Icon: Umbrella,
  },
] as const

const points = [
  'Winter is a good time to have the interior glass cleaned.',
  'Rain outside does not have to wait on a clear view inside.',
  'Stores, homes, offices, and more can all be done in a rainy week.',
] as const

type WinterCleaningFlyerProps = {
  open: boolean
  onClose: () => void
  onBook: () => void
  onEstimate: () => void
}

export function WinterCleaningFlyer({
  open,
  onClose,
  onBook,
  onEstimate,
}: WinterCleaningFlyerProps) {
  useEffect(() => {
    if (!open) return
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  return createPortal(
    <div
      className="fixed inset-0 z-[100] overflow-y-auto overscroll-contain"
      role="dialog"
      aria-modal
      aria-labelledby="winter-flyer-title"
    >
      <div className="relative flex min-h-full items-center justify-center p-4 pt-8 pb-[calc(75px+1.25rem)] sm:p-6 lg:pb-8">
        <button
          type="button"
          className={cn('absolute inset-0 bg-black/60', oasisBackdropScrim)}
          aria-label="Close winter flyer"
          onClick={onClose}
        />
        <article className="relative z-10 w-full max-w-lg overflow-hidden rounded-[1.75rem] bg-white text-[var(--oasis-navy)] shadow-[0_28px_80px_rgba(33,34,44,0.28)]">
          <div className="relative h-52 sm:h-60">
            <img
              src="/images/oasis-residential-hero-4k.jpg"
              alt="A home with clean glass under a covered porch."
              className="absolute inset-0 h-full w-full object-cover object-[center_40%]"
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-[#21222c] via-[#21222c]/55 to-[#21222c]/10"
              aria-hidden
            />
            <button
              type="button"
              onClick={onClose}
              className="absolute top-3 right-3 flex size-9 items-center justify-center rounded-full bg-white/90 text-[var(--oasis-navy)] shadow-sm"
              aria-label="Close"
            >
              <X className="size-5" strokeWidth={1.5} />
            </button>
            <div className="absolute inset-x-0 bottom-0 px-5 pb-5 text-white sm:px-6">
              <p className="flex items-center gap-2 font-sans text-[11px] font-semibold uppercase tracking-[0.28em] text-white/80">
                <CloudRain className="size-4" strokeWidth={1.75} aria-hidden />
                Winter season
              </p>
              <h2
                id="winter-flyer-title"
                className="mt-2 font-serif text-[1.85rem] leading-[1.05] tracking-[-0.02em] sm:text-4xl"
              >
                Don’t fear the rainy weather
              </h2>
            </div>
          </div>

          <div className="px-5 py-5 sm:px-6 sm:py-6">
            <p className="font-sans text-sm leading-relaxed text-[var(--oasis-navy-muted)] sm:text-base">
              It is a good time to have the interior glass cleaned. The rain can stay outside while stores, homes, offices, and more get a clear view.
            </p>

            <ul className="mt-5 grid grid-cols-4 gap-2">
              {places.map(({ label, Icon }) => (
                <li
                  key={label}
                  className="flex flex-col items-center gap-2 rounded-2xl bg-[var(--oasis-surface)] px-1 py-3 text-center"
                >
                  <Icon className="size-6" strokeWidth={1.5} aria-hidden />
                  <span className="font-sans text-[10px] font-semibold uppercase tracking-wide sm:text-[11px]">
                    {label}
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-6">
              <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--oasis-navy-muted)]">
                Already under cover
              </p>
              <ul className="mt-3 space-y-3">
                {shelter.map(({ title, body, Icon }) => (
                  <li key={title} className="flex items-start gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[var(--oasis-navy)] text-white">
                      <Icon className="size-5" strokeWidth={1.6} aria-hidden />
                    </span>
                    <span>
                      <span className="block font-sans text-sm font-semibold">{title}</span>
                      <span className="mt-0.5 block font-sans text-sm leading-relaxed text-[var(--oasis-navy-muted)]">
                        {body}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <ul className="mt-5 space-y-2">
              {points.map((point) => (
                <li key={point} className="flex gap-2.5 font-sans text-sm leading-relaxed">
                  <span
                    className="mt-2 size-1.5 shrink-0 rounded-full bg-[var(--oasis-navy)]"
                    aria-hidden
                  />
                  {point}
                </li>
              ))}
            </ul>

            <div className="mt-5 rounded-2xl bg-[var(--oasis-navy)] px-4 py-4 text-white">
              <p className="flex items-center gap-2 font-sans text-sm font-semibold">
                <ShieldCheck className="size-5 shrink-0" strokeWidth={1.6} aria-hidden />
                7-day rain guarantee
              </p>
              <p className="mt-2 font-sans text-sm leading-relaxed text-white/80">
                If rain affects any windows we cleaned, we come back and touch them up.
              </p>
            </div>

            <div className="mt-5 flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                onClick={onBook}
                className="rounded-full bg-[var(--oasis-navy)] px-5 py-3 font-sans text-sm font-semibold text-white"
              >
                Book a cleaning
              </button>
              <button
                type="button"
                onClick={onEstimate}
                className="rounded-full border border-[var(--oasis-navy)] px-5 py-3 font-sans text-sm font-semibold text-[var(--oasis-navy)]"
              >
                Get an estimate
              </button>
            </div>
          </div>
        </article>
      </div>
    </div>,
    document.body,
  )
}
