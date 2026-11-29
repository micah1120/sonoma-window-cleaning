import { useMemo, useState } from 'react'
import { CalendarDays, SolarPanel } from 'lucide-react'

import { EstimateQuoteFields } from '@/components/home/EstimateQuoteFields'
import { QuoteCustomerStep } from '@/components/home/QuoteCustomerStep'
import {
  bookNowSelectorStroke,
  solarLucideSelectorStroke,
} from '@/components/home/site-nav-links'
import { siteConfig } from '@/config/site'
import { serviceWindowIcons } from '@/config/window-icons'
import {
  computeEstimate,
  defaultEstimateInput,
  formatEstimateTotal,
  resetEstimateInput,
  selectEstimateService,
  type EstimateInput,
  type ServiceId,
} from '@/lib/estimatePricing'
import { oasisChipActive, oasisChipIdle } from '@/components/home/oasis-ui'
import { cn } from '@/lib/utils'

type ServiceQuoteAppProps = {
  id?: string
  className?: string
  initialService?: ServiceId
  onBook?: () => void
}

export function ServiceQuoteApp({
  id = 'service-quote-app',
  className,
  initialService,
  onBook,
}: ServiceQuoteAppProps) {
  const [input, setInput] = useState<EstimateInput>(() =>
    initialService
      ? selectEstimateService(defaultEstimateInput, initialService)
      : defaultEstimateInput,
  )
  const [step, setStep] = useState<'build' | 'details'>('build')
  const result = useMemo(() => computeEstimate(input), [input])
  const hasService = Object.values(input.services).some(Boolean)
  const screensOnly =
    input.services.screens &&
    !input.services.commercial &&
    !input.services.residential
  const screenHasQty = Object.values(input.screenCounts).some((count) => count > 0)
  const showTotal = hasService && (!screensOnly || screenHasQty)

  function selectService(serviceId: ServiceId) {
    setInput((prev) => selectEstimateService(prev, serviceId))
    setStep('build')
  }

  function resetQuote() {
    setInput(resetEstimateInput())
    setStep('build')
  }

  return (
    <section
      className={cn(
        'job-estimator w-full max-w-[min(100%,32rem)] rounded-2xl bg-white p-6 shadow-[0_28px_72px_rgba(28,28,26,0.14),0_12px_32px_rgba(28,28,26,0.08)] sm:p-8 lg:max-w-[min(100%,56rem)]',
        className,
      )}
      aria-labelledby={`${id}-title`}
    >
      <p className="font-sans text-[11px] uppercase tracking-[0.28em] text-[var(--oasis-navy-muted)]">
        Service estimate
      </p>
      <h2
        id={`${id}-title`}
        className="mt-2 font-serif text-3xl tracking-[-0.03em] text-[var(--oasis-ink)]"
      >
        Build Your Quote
      </h2>
      <p className="mt-2 font-sans text-sm leading-relaxed text-[var(--oasis-navy-muted)]">
        Choose one service for this quote. The total updates as you go.
      </p>

      {step === 'build' ? (
      <>
      <div className="mt-6 flex items-center justify-between gap-3">
        <p className="font-sans text-[11px] uppercase tracking-[0.22em] text-[var(--oasis-navy-muted)]">
          Service
        </p>
        <button
          type="button"
          onClick={resetQuote}
          className="font-sans text-xs text-[var(--oasis-navy-muted)] transition-colors hover:text-[var(--oasis-navy)]"
        >
          Reset quote
        </button>
      </div>

      <div className="mt-3 grid grid-cols-4 items-stretch gap-1.5 sm:gap-3">
        {siteConfig.services.map((service) => {
          const active = input.services[service.id]
          return (
            <button
              key={service.id}
              type="button"
              aria-label={service.label}
              aria-pressed={active}
              onClick={() => selectService(service.id)}
              className={cn(
                'group flex h-full w-full min-h-[4.25rem] flex-col items-stretch px-1 py-1.5 text-center transition-colors sm:min-h-28 sm:px-2 sm:py-2 lg:min-h-[7.25rem] lg:py-3',
                'hover:border-[var(--oasis-navy)] hover:bg-[var(--oasis-navy)] hover:text-white',
                'active:border-[var(--oasis-navy)] active:bg-[var(--oasis-navy)] active:text-white',
                active ? oasisChipActive : oasisChipIdle,
              )}
            >
              <span className="flex min-h-12 flex-1 items-center justify-center sm:min-h-16">
              {service.id === 'solar' ? (
                <SolarPanel
                  className="size-9 shrink-0 sm:size-14"
                  strokeWidth={solarLucideSelectorStroke}
                />
              ) : (
                <img
                  src={serviceWindowIcons[service.id]}
                  alt=""
                  className={cn(
                    'object-contain',
                    service.id === 'gutters'
                      ? 'size-11 sm:size-[4.5rem]'
                      : service.id === 'gutter-guards'
                        ? 'size-10 sm:size-[3.75rem]'
                        : service.id === 'holiday-lights' ||
                            service.id === 'screens'
                          ? 'size-9 sm:size-14'
                          : 'size-10 sm:size-16',
                    active
                      ? 'mix-blend-screen [filter:invert(1)_grayscale(1)_brightness(2)]'
                      : 'mix-blend-multiply group-hover:mix-blend-screen group-hover:[filter:invert(1)_grayscale(1)_brightness(2)] group-active:mix-blend-screen group-active:[filter:invert(1)_grayscale(1)_brightness(2)]',
                  )}
                />
              )}
              </span>
              <span className="hidden shrink-0 px-0.5 pb-0.5 pt-1 font-sans text-[11px] uppercase tracking-[0.14em] lg:block">
                {service.label}
              </span>
            </button>
          )
        })}
        {onBook ? (
          <button
            type="button"
            aria-label="Book now"
            onClick={onBook}
            className={cn(
              'group flex h-full w-full min-h-[4.25rem] flex-col items-stretch px-1 py-1.5 text-center transition-colors sm:min-h-28 sm:px-2 sm:py-2 lg:min-h-[7.25rem] lg:py-3',
              'hover:border-[var(--oasis-navy)] hover:bg-[var(--oasis-navy)] hover:text-white',
              'active:border-[var(--oasis-navy)] active:bg-[var(--oasis-navy)] active:text-white',
              oasisChipIdle,
            )}
          >
            <span className="flex min-h-12 flex-1 items-center justify-center sm:min-h-16">
              <CalendarDays
                className="size-8 shrink-0 sm:size-12"
                strokeWidth={bookNowSelectorStroke}
              />
            </span>
            <span className="hidden shrink-0 px-0.5 pb-0.5 pt-1 font-sans text-[11px] uppercase tracking-[0.14em] lg:block">
              Book now
            </span>
          </button>
        ) : null}
      </div>
      </>
      ) : null}

      {step === 'build' && hasService ? (
        <EstimateQuoteFields
          input={input}
          onChange={setInput}
          variant="overlay"
        />
      ) : null}

      {step === 'details' && showTotal ? (
        <QuoteCustomerStep
          input={input}
          result={result}
          onBack={() => setStep('build')}
        />
      ) : (
      <div className="mt-6 flex items-end justify-between gap-4">
        <div>
          <p className="font-sans text-[11px] uppercase tracking-[0.22em] text-[var(--oasis-navy-muted)]">
            Estimated total
          </p>
          <p className="mt-1 font-sans text-xs text-[var(--oasis-muted-soft)]">
            Final price confirmed on site.
          </p>
        </div>
        <div className="flex flex-col items-end gap-3">
          <p className="max-w-[12rem] text-right font-serif text-3xl leading-tight tracking-[-0.03em] text-[var(--oasis-navy)] sm:max-w-none sm:text-4xl">
            {showTotal ? formatEstimateTotal(result, true) : '—'}
          </p>
          {showTotal ? (
            <button
              type="button"
              onClick={() => setStep('details')}
              className="rounded-full bg-[var(--oasis-navy)] px-5 py-2.5 font-sans text-sm font-semibold text-white"
            >
              Continue
            </button>
          ) : null}
        </div>
      </div>
      )}
    </section>
  )
}