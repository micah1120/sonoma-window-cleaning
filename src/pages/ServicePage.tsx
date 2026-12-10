import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Navigate, useOutletContext, useParams } from 'react-router-dom'

import { InnerPageScrollCue } from '@/components/home/InnerPageScrollCue'
import { SonomaEdgeMark } from '@/components/home/SonomaEdgeMark'
import {
  commercialWindowIcons,
  gutterGuardIllustrations,
  gutterGuardProductImage,
  gutterTypeIcons,
  holidayLightTypeIcons,
  residentialWindowIcons,
  screenTypeIcons,
  solarTypeIcons,
} from '@/config/window-icons'
import type { SiteOutletContext } from '@/components/layout/site-outlet-context'
import { siteConfig, type ServiceId } from '@/config/site'
import { cn } from '@/lib/utils'

export function ServicePage() {
  const { serviceId } = useParams()
  const { openEstimate } = useOutletContext<SiteOutletContext>()
  const service = siteConfig.services.find((item) => item.id === serviceId)

  if (!service) return <Navigate to="/" replace />

  return (
    <ServiceDetail service={service} onEstimate={openEstimate} />
  )
}

function ServiceIconGrid({
  title,
  icons,
}: {
  title: string
  icons: readonly { id: string; label: string; src: string }[]
}) {
  return (
    <div className="mt-8">
      <h2 className="font-sans text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--oasis-navy)]">
        {title}
      </h2>
      <ul className="mt-4 grid grid-cols-4 gap-3">
        {icons.map((icon) => (
          <li key={icon.id} className="text-center">
            <img
              src={icon.src}
              alt=""
              className="mx-auto h-16 w-full object-contain sm:h-20"
            />
            <span className="mt-1 block font-sans text-[10px] font-medium tracking-wide text-[var(--oasis-navy)] uppercase">
              {icon.label}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function ServiceDetail({
  service,
  onEstimate,
}: {
  service: (typeof siteConfig.services)[number]
  onEstimate: (serviceId: ServiceId) => void
}) {
  const scrollerRef = useRef<HTMLDivElement>(null)
  const [heroCompact, setHeroCompact] = useState(false)

  useEffect(() => {
    scrollerRef.current?.scrollTo({ top: 0 })
    setHeroCompact(false)
    document.title = `${service.title} | ${siteConfig.name}`
  }, [service.id, service.title])

  useEffect(() => {
    const el = scrollerRef.current
    if (!el) return

    const onScroll = () => {
      setHeroCompact(el.scrollTop > 16)
    }

    onScroll()
    el.addEventListener('scroll', onScroll, { passive: true })
    return () => el.removeEventListener('scroll', onScroll)
  }, [service.id])

  return (
    <div className="flex h-full min-h-0 flex-col overflow-x-clip bg-white lg:grid lg:grid-cols-2 lg:overflow-visible">
      <div
        className={cn(
          'oasis-fade-up-item @container relative shrink-0 overflow-hidden transition-[height] duration-500 ease-in-out [container-type:size] lg:h-full lg:min-h-0',
          heroCompact ? 'h-[185px]' : 'h-[250px]',
        )}
      >
        <img
          src={service.image}
          alt={service.imageAlt}
          style={
            'imageObjectPosition' in service && service.imageObjectPosition
              ? { objectPosition: service.imageObjectPosition }
              : undefined
          }
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div
          className="pointer-events-none absolute inset-0 z-[1] bg-black/20 lg:bg-[linear-gradient(to_right,rgba(0,0,0,0.42)_0%,rgba(0,0,0,0.16)_42%,transparent_72%),linear-gradient(to_top,rgba(0,0,0,0.28)_0%,transparent_40%)]"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-32 bg-gradient-to-t from-black/50 to-transparent lg:hidden"
          aria-hidden
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] flex justify-start p-4 pb-5 text-left sm:p-5 sm:pb-6 lg:hidden">
          <div className="max-w-[92%] rounded-lg bg-black/48 px-3.5 py-3 backdrop-blur-[2px] sm:px-4 sm:py-3.5">
            <p className="font-sans text-[10px] font-medium uppercase tracking-[0.32em] text-white/92 sm:text-[11px]">
              {service.label}
            </p>
            <h1 className="mt-1 font-sans text-[1.65rem] font-bold leading-[1.08] tracking-tight text-white sm:text-3xl">
              {service.title}
            </h1>
          </div>
        </div>
        <SonomaEdgeMark />
      </div>
      <div className="relative min-h-0 flex-1">
        <div
          ref={scrollerRef}
          className="h-full min-h-0 overflow-y-auto px-6 py-8 sm:px-10 sm:py-12 lg:py-14 lg:pr-28 lg:pl-16"
        >
        <div
          className="oasis-fade-up"
          style={{ '--oasis-stagger-base': '80ms' } as CSSProperties}
        >
        <div className="hidden lg:block">
          <p className="font-sans text-[11px] font-medium uppercase tracking-[0.28em] text-[var(--oasis-navy-muted)]">
            {service.label}
          </p>
          <h1 className="mt-2 font-sans text-3xl font-bold tracking-tight text-[var(--oasis-navy)] sm:text-4xl lg:text-5xl">
            {service.title}
          </h1>
        </div>
        <p className="mt-0 font-sans text-base leading-relaxed text-[var(--oasis-ink)] max-lg:pt-1 lg:mt-4">
          {service.overview}
        </p>
        <p className="mt-3 font-sans text-sm leading-relaxed text-[var(--oasis-navy-muted)]">
          {service.details}
        </p>

        {service.id === 'residential' ? (
          <ServiceIconGrid title="Windows We Clean" icons={residentialWindowIcons} />
        ) : null}
        {service.id === 'screens' ? (
          <ServiceIconGrid title="Screens We Clean" icons={screenTypeIcons} />
        ) : null}
        {service.id === 'commercial' ? (
          <ServiceIconGrid
            title="Commercial Setups We Clean"
            icons={commercialWindowIcons}
          />
        ) : null}
        {service.id === 'gutters' ? (
          <ServiceIconGrid title="Gutter Setups We Clean" icons={gutterTypeIcons} />
        ) : null}
        {service.id === 'gutter-guards' ? (
          <div className="mt-8">
            <img
              src={gutterGuardProductImage.src}
              alt={gutterGuardProductImage.alt}
              className="size-[250px] object-contain"
            />
            <h2 className="mt-6 font-sans text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--oasis-navy)]">
              How They Go On
            </h2>
            <ul className="mt-4 grid grid-cols-3 items-end gap-3">
              {gutterGuardIllustrations.map((figure) => (
                <li key={figure.id} className="text-center">
                  <img
                    src={figure.src}
                    alt={figure.label}
                    className="mx-auto h-16 w-full object-contain sm:h-24"
                  />
                  <span className="mt-1 block font-sans text-[10px] font-medium tracking-wide text-[var(--oasis-navy)] uppercase">
                    {figure.label}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        {service.id === 'solar' ? (
          <ServiceIconGrid title="Arrays We Clean" icons={solarTypeIcons} />
        ) : null}
        {service.id === 'holiday-lights' ? (
          <ServiceIconGrid title="Looks We Install" icons={holidayLightTypeIcons} />
        ) : null}
        <h2 className="mt-8 font-sans text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--oasis-navy)]">
          What’s Included
        </h2>
        <ul className="mt-3 space-y-2">
          {service.includes.map((item) => (
            <li
              key={item}
              className="font-sans text-sm leading-relaxed text-[var(--oasis-ink)]"
            >
              {item}
            </li>
          ))}
        </ul>

        <h2 className="mt-8 font-sans text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--oasis-navy)]">
          Questions
        </h2>
        <dl className="mt-1 divide-y divide-[var(--oasis-line)]">
          {service.faqs.map((faq) => (
            <div key={faq.question} className="py-4">
              <dt className="font-sans text-sm font-semibold text-[var(--oasis-navy)]">
                {faq.question}
              </dt>
              <dd className="mt-1.5 font-sans text-sm leading-relaxed text-[var(--oasis-navy-muted)]">
                {faq.answer}
              </dd>
            </div>
          ))}
        </dl>

        <button
          type="button"
          onClick={() => onEstimate(service.id)}
          className="mt-2 mb-6 rounded-full bg-[var(--oasis-navy)] px-6 py-3 font-sans text-sm font-semibold text-white transition-opacity hover:opacity-90"
        >
          Get an estimate
        </button>
        </div>
        </div>
        <InnerPageScrollCue scrollRef={scrollerRef} />
      </div>
    </div>
  )
}
