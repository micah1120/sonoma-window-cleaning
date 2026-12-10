import { useEffect, useMemo, useState } from 'react'
import { CalendarDays, LayoutGrid, SolarPanel, Square } from 'lucide-react'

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

type QuoteMode = 'single' | 'multi'

type QuoteStep =
  | { kind: 'mode' }
  | { kind: 'tiles' }
  | { kind: 'spec'; serviceId: ServiceId }
  | { kind: 'details' }

const noServices: EstimateInput['services'] = {
  commercial: false,
  residential: false,
  screens: false,
  gutters: false,
  'gutter-guards': false,
  solar: false,
  'holiday-lights': false,
}

function clearedInput(): EstimateInput {
  return { ...resetEstimateInput(), services: { ...noServices } }
}

function withService(
  current: EstimateInput,
  serviceId: ServiceId,
  on: boolean,
): EstimateInput {
  if (!on) {
    return {
      ...current,
      services: { ...current.services, [serviceId]: false },
    }
  }
  const seeded = selectEstimateService(current, serviceId)
  return {
    ...seeded,
    services: { ...current.services, [serviceId]: true },
  }
}

function serviceReady(input: EstimateInput, serviceId: ServiceId) {
  if (serviceId !== 'screens') return true
  return Object.values(input.screenCounts).some((count) => count > 0)
}

const choiceClass =
  'rounded-2xl border border-[color-mix(in_srgb,var(--oasis-navy)_14%,transparent)] bg-white px-5 py-5 text-left transition-colors hover:border-[var(--oasis-navy)] hover:bg-[var(--oasis-navy)] hover:text-white'

const backButtonClass =
  'rounded-full border border-[var(--oasis-navy)] px-5 py-2.5 font-sans text-sm font-semibold text-[var(--oasis-navy)]'

export function ServiceQuoteApp({
  id = 'service-quote-app',
  className,
  initialService,
  onBook,
}: ServiceQuoteAppProps) {
  const [input, setInput] = useState<EstimateInput>(() =>
    initialService
      ? selectEstimateService(defaultEstimateInput, initialService)
      : clearedInput(),
  )
  const [mode, setMode] = useState<QuoteMode | null>(initialService ? 'single' : null)
  const [step, setStep] = useState<QuoteStep>(
    initialService ? { kind: 'spec', serviceId: initialService } : { kind: 'mode' },
  )

  useEffect(() => {
    const dialog = document.getElementById(id)?.closest('[role="dialog"]')
    if (dialog instanceof HTMLElement) dialog.scrollTop = 0
  }, [id, step])
  const [order, setOrder] = useState<ServiceId[]>(initialService ? [initialService] : [])
  const result = useMemo(() => computeEstimate(input), [input])
  const hasService = order.length > 0
  const screensOnly =
    input.services.screens &&
    !input.services.commercial &&
    !input.services.residential
  const screenHasQty = Object.values(input.screenCounts).some((count) => count > 0)
  const showTotal = hasService && (!screensOnly || screenHasQty)

  function chooseMode(next: QuoteMode) {
    setMode(next)
    setOrder([])
    setInput(clearedInput())
    setStep({ kind: 'tiles' })
  }

  function chooseSingle(serviceId: ServiceId) {
    setInput(selectEstimateService(clearedInput(), serviceId))
    setOrder([serviceId])
    setStep({ kind: 'spec', serviceId })
  }

  function toggleService(serviceId: ServiceId) {
    const turningOn = !input.services[serviceId]
    setInput(withService(input, serviceId, turningOn))
    setOrder((current) =>
      turningOn ? [...current, serviceId] : current.filter((id) => id !== serviceId),
    )
  }

  function resetQuote() {
    setMode(null)
    setOrder([])
    setInput(clearedInput())
    setStep({ kind: 'mode' })
  }

  function goBack() {
    if (step.kind === 'tiles') {
      setStep({ kind: 'mode' })
      return
    }
    if (step.kind === 'spec') {
      const index = order.indexOf(step.serviceId)
      if (index > 0) {
        setStep({ kind: 'spec', serviceId: order[index - 1] })
        return
      }
      setStep({ kind: 'tiles' })
      return
    }
    if (step.kind === 'details') {
      const last = order[order.length - 1]
      if (last) setStep({ kind: 'spec', serviceId: last })
    }
  }

  function goForward() {
    if (step.kind === 'tiles' && mode === 'multi' && order.length > 0) {
      setStep({ kind: 'spec', serviceId: order[0] })
      return
    }
    if (step.kind !== 'spec') return
    if (!serviceReady(input, step.serviceId)) return
    const index = order.indexOf(step.serviceId)
    const next = order[index + 1]
    setStep(next ? { kind: 'spec', serviceId: next } : { kind: 'details' })
  }

  const activeService = step.kind === 'spec'
    ? siteConfig.services.find((service) => service.id === step.serviceId)
    : undefined
  const specIndex = step.kind === 'spec' ? order.indexOf(step.serviceId) : -1
  const specIsReady = step.kind === 'spec' ? serviceReady(input, step.serviceId) : false
  const canContinue =
    (step.kind === 'tiles' && mode === 'multi' && order.length > 0) ||
    (step.kind === 'spec' && specIsReady)
  const continueLabel =
    step.kind === 'spec' && specIndex < order.length - 1 ? 'Next' : 'Continue'

  let instructions = 'Is this quote for one service, or more than one?'
  if (step.kind === 'tiles' && mode === 'single') instructions = 'Choose a service.'
  if (step.kind === 'tiles' && mode === 'multi') {
    instructions = 'Choose each service, then continue. Setup follows the order you pick them.'
  }
  if (step.kind === 'spec' && activeService) {
    instructions = mode === 'multi'
      ? `${activeService.label} · ${specIndex + 1} of ${order.length}`
      : activeService.title
  }
  if (step.kind === 'details') {
    instructions = 'Add your details, then download or send the work order.'
  }

  return (
    <section
      id={id}
      className={cn(
        'job-estimator w-full max-w-[min(100%,32rem)] rounded-2xl bg-white p-6 shadow-[0_28px_72px_rgba(28,28,26,0.14),0_12px_32px_rgba(28,28,26,0.08)] sm:p-8 lg:max-w-[min(100%,56rem)]',
        className,
      )}
      aria-labelledby={`${id}-title`}
    >
      <div
        className={cn(
          'flex items-center justify-between gap-3',
          step.kind !== 'mode' && 'mb-[35px]',
        )}
      >
        {step.kind === 'mode' ? (
          <p className="font-sans text-[11px] uppercase tracking-[0.28em] text-[var(--oasis-navy-muted)]">
            Service estimate
          </p>
        ) : (
          <button type="button" onClick={goBack} className={backButtonClass}>
            Back
          </button>
        )}
        {step.kind !== 'mode' ? (
          <button
            type="button"
            onClick={resetQuote}
            className="font-sans text-xs text-[var(--oasis-navy-muted)] transition-colors hover:text-[var(--oasis-navy)]"
          >
            Reset quote
          </button>
        ) : null}
      </div>
      <h2
        id={`${id}-title`}
        className={cn(
          'font-serif text-3xl tracking-[-0.03em] text-[var(--oasis-ink)]',
          step.kind === 'mode' ? 'mt-2' : 'mt-0',
        )}
      >
        Build Your Quote
      </h2>
      <p className="mt-2 font-sans text-sm leading-relaxed text-[var(--oasis-navy-muted)]">
        {instructions}
      </p>

      {step.kind === 'mode' ? (
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <button type="button" className={choiceClass} onClick={() => chooseMode('single')}>
            <Square className="size-7" strokeWidth={1.5} aria-hidden />
            <span className="mt-3 block font-sans text-base font-semibold">One service</span>
            <span className="mt-1 block font-sans text-sm text-current/70">
              Pick a service and set its details.
            </span>
          </button>
          <button type="button" className={choiceClass} onClick={() => chooseMode('multi')}>
            <LayoutGrid className="size-7" strokeWidth={1.5} aria-hidden />
            <span className="mt-3 block font-sans text-base font-semibold">More than one</span>
            <span className="mt-1 block font-sans text-sm text-current/70">
              Choose several, then set each one in turn.
            </span>
          </button>
        </div>
      ) : null}

      {step.kind === 'tiles' ? (
        <>
          <div className="mt-6 grid grid-cols-4 items-stretch gap-1.5 sm:gap-3">
            {siteConfig.services.map((service) => {
              const active = input.services[service.id]
              return (
                <button
                  key={service.id}
                  type="button"
                  aria-label={service.label}
                  aria-pressed={active}
                  onClick={() =>
                    mode === 'multi' ? toggleService(service.id) : chooseSingle(service.id)
                  }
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
                        className="size-8 shrink-0 sm:size-12"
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
                              : service.id === 'holiday-lights' || service.id === 'screens'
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
                    className="size-7 shrink-0 sm:size-10"
                    strokeWidth={bookNowSelectorStroke}
                  />
                </span>
                <span className="hidden shrink-0 px-0.5 pb-0.5 pt-1 font-sans text-[11px] uppercase tracking-[0.14em] lg:block">
                  Book now
                </span>
              </button>
            ) : null}
          </div>
          {mode === 'multi' && order.length > 0 ? (
            <p className="mt-3 font-sans text-sm text-[var(--oasis-navy-muted)]">
              In this order:{' '}
              {order
                .map((id) => siteConfig.services.find((service) => service.id === id)?.label)
                .filter(Boolean)
                .join(', ')}
            </p>
          ) : null}
        </>
      ) : null}

      {step.kind === 'spec' ? (
        <EstimateQuoteFields
          input={input}
          onChange={setInput}
          variant="overlay"
          serviceId={step.serviceId}
        />
      ) : null}

      {step.kind === 'details' && showTotal ? (
        <QuoteCustomerStep input={input} result={result} onBack={goBack} />
      ) : null}

      {step.kind === 'tiles' || step.kind === 'spec' ? (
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
              {formatEstimateTotal(result, true)}
            </p>
            <div className="flex items-center gap-2">
              <button type="button" onClick={goBack} className={backButtonClass}>
                Back
              </button>
              {canContinue ? (
                <button
                  type="button"
                  onClick={goForward}
                  className="rounded-full bg-[var(--oasis-navy)] px-5 py-2.5 font-sans text-sm font-semibold text-white"
                >
                  {continueLabel}
                </button>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </section>
  )
}
