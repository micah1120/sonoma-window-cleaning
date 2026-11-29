import type { ReactNode } from 'react'
import { ArrowUpRight, Check } from 'lucide-react'
import { Link } from 'react-router-dom'

import {
  splitBody,
  splitEyebrow,
  splitMuted,
  splitPanel,
  splitPanelInset,
} from '@/components/home/split-content-styles'
import { cn } from '@/lib/utils'

const iconStroke = 1.5

type SplitHeroHeaderProps = {
  kicker: string
  title: ReactNode
  children: ReactNode
  actions?: ReactNode
  /** Title sits on the mobile image band; hide duplicate headline in scroll content. */
  hideHeadlineBelowLg?: boolean
}

export function SplitHeroHeader({
  kicker,
  title,
  children,
  actions,
  hideHeadlineBelowLg = false,
}: SplitHeroHeaderProps) {
  return (
    <header className="relative">
      <div
        className={cn(
          'pointer-events-none absolute -left-3 top-0 h-16 w-px bg-gradient-to-b from-black/25 to-transparent lg:-left-4',
          hideHeadlineBelowLg && 'hidden lg:block',
        )}
        aria-hidden
      />
      <div className={cn(hideHeadlineBelowLg && 'hidden lg:block')}>
        <p className={splitEyebrow}>{kicker}</p>
        <h1 className="mt-4 max-w-xl font-serif text-[clamp(2.4rem,7vw,4.2rem)] leading-[1.05] tracking-[-0.03em] text-[var(--oasis-ink)]">
          {title}
        </h1>
        <div className="mt-5 h-px w-12 bg-[var(--oasis-navy)]/25" aria-hidden />
      </div>
      <div className={cn('mt-6 max-w-lg space-y-4', splitBody)}>{children}</div>
      {actions ? (
        <div className="mt-8 flex flex-wrap items-center gap-6">{actions}</div>
      ) : null}
    </header>
  )
}

export function SplitFeatureGrid({
  items,
}: {
  items: readonly { title: string; body: string }[]
}) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {items.map((item, index) => (
        <li
          key={item.title}
          className={cn(
            splitPanel,
            'group transition-colors duration-300 lg:hover:border-[color-mix(in_srgb,var(--oasis-navy)_14%,transparent)] lg:hover:bg-[var(--oasis-fill-idle)]',
          )}
        >
          <p
            className="font-serif text-[2.5rem] leading-none text-[color-mix(in_srgb,var(--oasis-navy)_42%,white)]"
            aria-hidden
          >
            {String(index + 1).padStart(2, '0')}
          </p>
          <h3 className="mt-3 font-serif text-xl tracking-[-0.02em] text-[var(--oasis-ink)]">
            {item.title}
          </h3>
          <p className={cn('mt-3', splitMuted)}>{item.body}</p>
        </li>
      ))}
    </ul>
  )
}

export function SplitIncludesList({ items }: { items: readonly string[] }) {
  return (
    <ul className={cn(splitPanel, 'space-y-0 divide-y divide-black/8')}>
      {items.map((item) => (
        <li key={item} className="flex gap-4 py-4 first:pt-0 last:pb-0">
          <span
            className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full border border-black/12 bg-white text-[var(--oasis-ink)]"
            aria-hidden
          >
            <Check className="size-4" strokeWidth={iconStroke} />
          </span>
          <span className={cn('pt-1', splitMuted)}>{item}</span>
        </li>
      ))}
    </ul>
  )
}

export function SplitIdealPills({ items }: { items: readonly string[] }) {
  return (
    <ul className="flex flex-wrap gap-2.5">
      {items.map((item) => (
        <li
          key={item}
          className="rounded-full border border-black/10 bg-[var(--oasis-fill-hover)] px-4 py-2 font-sans text-[13px] leading-snug text-[var(--oasis-ink)]"
        >
          {item}
        </li>
      ))}
    </ul>
  )
}

export function SplitProcessGrid({
  steps,
}: {
  steps: readonly { step: string; title: string; body: string }[]
}) {
  return (
    <ol className="grid gap-4 sm:grid-cols-2">
      {steps.map((step) => (
        <li key={step.step} className={cn(splitPanel, 'relative overflow-hidden')}>
          <span
            className="pointer-events-none absolute -right-1 -top-4 font-serif text-[5.5rem] leading-none text-[color-mix(in_srgb,var(--oasis-navy)_18%,white)]"
            aria-hidden
          >
            {step.step}
          </span>
          <p className={cn(splitEyebrow, 'relative')}>Step {step.step}</p>
          <h3 className="relative mt-2 font-serif text-xl tracking-[-0.02em] text-[var(--oasis-ink)]">
            {step.title}
          </h3>
          <p className={cn('relative mt-3', splitMuted)}>{step.body}</p>
        </li>
      ))}
    </ol>
  )
}

export function SplitFaqList({
  items,
}: {
  items: readonly { question: string; answer: string }[]
}) {
  return (
    <dl className="space-y-3">
      {items.map((faq) => (
        <div key={faq.question} className={cn(splitPanelInset)}>
          <dt className="font-sans text-[15px] text-[var(--oasis-ink)]">
            {faq.question}
          </dt>
          <dd className={cn('mt-2', splitMuted)}>{faq.answer}</dd>
        </div>
      ))}
    </dl>
  )
}

export function SplitStoryTimeline({
  chapters,
}: {
  chapters: readonly { year: string; title: string; body: string }[]
}) {
  return (
    <ol className="relative space-y-8 border-l border-black/12 pl-10">
      {chapters.map((chapter) => (
        <li key={chapter.year} className="relative">
          <span
            className="absolute -left-10 top-1.5 size-2.5 -translate-x-1/2 rounded-full bg-[var(--oasis-navy)] ring-4 ring-white"
            aria-hidden
          />
          <p className="font-serif text-4xl tracking-[-0.03em] text-[var(--oasis-ink)]">
            {chapter.year}
          </p>
          <h3 className="mt-3 font-serif text-xl text-[var(--oasis-ink)]">
            {chapter.title}
          </h3>
          <p className={cn('mt-3 max-w-md', splitMuted)}>{chapter.body}</p>
        </li>
      ))}
    </ol>
  )
}

export function SplitTestimonials({
  items,
}: {
  items: readonly { quote: string; attribution: string }[]
}) {
  return (
    <ul className="space-y-4">
      {items.map((item) => (
        <li key={item.attribution} className={cn(splitPanel)}>
          <span
            className="font-serif text-5xl leading-none text-black/12"
            aria-hidden
          >
            &ldquo;
          </span>
          <blockquote className="-mt-3 max-w-xl font-serif text-[clamp(1.15rem,2.5vw,1.35rem)] leading-snug tracking-[-0.02em] text-[var(--oasis-ink)]">
            {item.quote}
          </blockquote>
          <p
            className={cn(
              'mt-4 border-t border-black/10 pt-4 font-sans text-[11px] uppercase tracking-[0.2em] text-black/45',
            )}
          >
            {item.attribution}
          </p>
        </li>
      ))}
    </ul>
  )
}

export function SplitServiceNav({
  services,
  companyHref = '/company',
  companyLabel = 'Company overview',
}: {
  services: readonly { id: string; title: string; href: string }[]
  companyHref?: string
  companyLabel?: string
}) {
  return (
    <ul className="space-y-2">
      {services.map((item) => (
        <li key={item.id}>
          <Link
            to={item.href}
            className={cn(
              splitPanelInset,
              'group flex items-center justify-between gap-4 py-3.5 pl-4 pr-3 transition-colors lg:hover:border-[color-mix(in_srgb,var(--oasis-navy)_12%,transparent)] lg:hover:bg-[var(--oasis-fill-idle)]',
            )}
          >
            <span className="font-sans text-sm text-[var(--oasis-ink)]">
              {item.title}
            </span>
            <ArrowUpRight
              className="size-4 shrink-0 text-black/35 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              strokeWidth={iconStroke}
            />
          </Link>
        </li>
      ))}
      <li>
        <Link
          to={companyHref}
          className={cn(
            splitPanelInset,
            'group flex items-center justify-between gap-4 py-3.5 pl-4 pr-3 transition-colors lg:hover:border-[color-mix(in_srgb,var(--oasis-navy)_12%,transparent)] lg:hover:bg-[var(--oasis-fill-idle)]',
          )}
        >
          <span className="font-sans text-sm text-[var(--oasis-ink)]">{companyLabel}</span>
          <ArrowUpRight
            className="size-4 shrink-0 text-white/45 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 lg:text-black/35"
            strokeWidth={iconStroke}
          />
        </Link>
      </li>
    </ul>
  )
}

export function SplitContactStrip({
  phone,
  email,
  hours,
  serviceArea,
  compact,
}: {
  phone: string
  email: string
  hours: string
  serviceArea?: string
  compact?: boolean
}) {
  return (
    <div
      className={cn(
        'rounded-2xl bg-[var(--oasis-navy)] p-6 text-white shadow-[0_20px_48px_color-mix(in_srgb,var(--oasis-navy)_35%,transparent)] lg:shadow-[0_16px_40px_color-mix(in_srgb,var(--oasis-navy)_18%,transparent)]',
        compact ? 'mt-6' : 'mt-0',
      )}
    >
      {serviceArea ? (
        <p className="font-sans text-sm leading-relaxed text-white/72">
          {serviceArea}
        </p>
      ) : null}
      <dl className={cn('grid gap-5', serviceArea ? 'mt-6' : '')}>
        <div>
          <dt className={cn(splitEyebrow, 'text-white/45')}>Phone</dt>
          <dd className="mt-1.5">
            <a
              href={`tel:${phone.replace(/\D/g, '')}`}
              className="font-serif text-2xl tracking-[-0.02em] text-white transition-opacity hover:opacity-80"
            >
              {phone}
            </a>
          </dd>
        </div>
        <div>
          <dt className={cn(splitEyebrow, 'text-white/45')}>Email</dt>
          <dd className="mt-1.5">
            <a
              href={`mailto:${email}`}
              className="font-sans text-sm text-white/85 underline decoration-white/25 underline-offset-4 transition-colors hover:text-white"
            >
              {email}
            </a>
          </dd>
        </div>
        <div>
          <dt className={cn(splitEyebrow, 'text-white/45')}>Hours</dt>
          <dd className="mt-1.5 font-sans text-sm text-white/72">{hours}</dd>
        </div>
      </dl>
    </div>
  )
}

export function SplitServiceCards({
  services,
}: {
  services: readonly {
    id: string
    title: string
    description: string
    href: string
  }[]
}) {
  return (
    <ul className="mt-8 space-y-3">
      {services.map((service, index) => (
        <li key={service.id}>
          <Link
            to={service.href}
            className={cn(
              splitPanel,
              'group flex gap-5 transition-colors lg:hover:bg-[var(--oasis-fill-idle)]',
            )}
          >
            <span
              className="font-serif text-3xl leading-none text-[color-mix(in_srgb,var(--oasis-navy)_42%,white)]"
              aria-hidden
            >
              {String(index + 1).padStart(2, '0')}
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-start justify-between gap-3">
                <span className="font-serif text-lg tracking-[-0.02em] text-[var(--oasis-ink)]">
                  {service.title}
                </span>
                <ArrowUpRight
                  className="size-4 shrink-0 text-black/30"
                  strokeWidth={iconStroke}
                />
              </span>
              <span className={cn('mt-2 block', splitMuted)}>
                {service.description}
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}