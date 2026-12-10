import { useEffect, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import {
  Building,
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

const roofFadeDown: CSSProperties = {
  WebkitMaskImage:
    'linear-gradient(to bottom, #000 0%, #000 42%, transparent 100%)',
  maskImage:
    'linear-gradient(to bottom, #000 0%, #000 42%, transparent 100%)',
}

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
      <div className="relative flex min-h-full items-start justify-center p-3 pt-4 pb-[calc(75px+1.25rem)] sm:p-6 md:items-center lg:pb-8">
        <button
          type="button"
          className={cn('absolute inset-0 bg-black/65', oasisBackdropScrim)}
          aria-label="Close winter flyer"
          onClick={onClose}
        />
        <div className="relative z-10 w-full max-w-[800px]">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-2 right-2 z-20 flex size-8 items-center justify-center rounded-full bg-white text-[var(--oasis-navy)] shadow-md sm:size-9"
            aria-label="Close"
          >
            <X className="size-5" strokeWidth={1.5} />
          </button>
          <article className="relative overflow-hidden bg-white text-[var(--oasis-navy)] shadow-[0_28px_80px_rgba(20,20,24,0.28)]">
            <div className="relative h-52 sm:h-64 md:h-72">
              <img
                src="/images/winter-roof-bright.jpg"
                alt=""
                className="absolute inset-0 h-full w-full object-cover object-[center_42%]"
                style={roofFadeDown}
              />
            </div>
            <div className="relative flex flex-col px-5 pt-1 pb-5 sm:px-8 sm:pt-2 sm:pb-8">
              <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.28em] text-[var(--oasis-navy-muted)] sm:text-[11px]">
                Winter season · Interior glass
              </p>
              <h2
                id="winter-flyer-title"
                className="mt-2 font-serif text-[1.75rem] leading-[0.95] tracking-[-0.03em] sm:text-4xl md:text-[2.7rem]"
              >
                Don’t fear the rainy weather
              </h2>
              <ul className="mt-3 space-y-1.5 sm:mt-4">
                {points.map((point) => (
                  <li
                    key={point}
                    className="flex gap-2 font-sans text-sm leading-relaxed"
                  >
                    <span
                      className="mt-[0.45rem] size-1.5 shrink-0 rounded-full bg-[var(--oasis-navy)]"
                      aria-hidden
                    />
                    {point}
                  </li>
                ))}
              </ul>

              <ul className="mt-4 grid grid-cols-4 gap-2 border-y border-[var(--oasis-line)] py-3 sm:mt-5 sm:gap-3 sm:py-4">
                {places.map(({ label, Icon }) => (
                  <li key={label} className="flex min-w-0 flex-col items-center gap-1.5 text-center">
                    <span className="flex size-9 items-center justify-center rounded-full bg-[var(--oasis-fill-idle)] text-[var(--oasis-navy)] sm:size-10">
                      <Icon className="size-4 sm:size-5" strokeWidth={1.6} aria-hidden />
                    </span>
                    <span className="font-sans text-[10px] font-semibold uppercase leading-tight tracking-[0.08em] sm:text-[11px] sm:tracking-[0.12em]">
                      {label}
                    </span>
                  </li>
                ))}
              </ul>

              <ul className="mt-4 space-y-3">
                {shelter.map(({ title, body, Icon }) => (
                  <li key={title} className="flex items-start gap-2.5">
                    <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-[var(--oasis-fill-idle)] text-[var(--oasis-navy)]">
                      <Icon className="size-4" strokeWidth={1.6} aria-hidden />
                    </span>
                    <span className="min-w-0">
                      <span className="block font-sans text-sm font-semibold">
                        {title}
                      </span>
                      <span className="mt-0.5 block font-sans text-sm leading-relaxed text-[var(--oasis-navy-muted)]">
                        {body}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-4 bg-[var(--oasis-surface)] px-3 py-3 sm:px-4">
                <p className="flex items-center gap-2 font-sans text-xs font-semibold uppercase tracking-[0.16em] sm:text-[13px]">
                  <ShieldCheck className="size-4 shrink-0" strokeWidth={1.6} aria-hidden />
                  7-day rain guarantee
                </p>
                <p className="mt-1.5 font-sans text-sm leading-relaxed text-[var(--oasis-navy-muted)]">
                  If rain affects any windows we cleaned, we come back and touch them up.
                </p>
              </div>

              <div className="mt-4 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={onBook}
                  className="bg-[var(--oasis-navy)] px-4 py-2.5 font-sans text-sm font-semibold text-white sm:px-5"
                >
                  Book a cleaning
                </button>
                <button
                  type="button"
                  onClick={onEstimate}
                  className="border border-[var(--oasis-navy)] bg-white px-4 py-2.5 font-sans text-sm font-semibold text-[var(--oasis-navy)] sm:px-5"
                >
                  Get an estimate
                </button>
              </div>
            </div>
          </article>
        </div>
      </div>
    </div>,
    document.body,
  )
}
