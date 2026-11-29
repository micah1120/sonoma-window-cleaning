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
import { ScrollReveal } from '@/components/home/ScrollReveal'

const icons: Record<ServiceId, typeof Home> = {
  commercial: Store,
  residential: Home,
  screens: Sparkles,
  gutters: CloudRain,
  'gutter-guards': Grid2x2,
  solar: Sun,
  'holiday-lights': Lightbulb,
}

export function ServiceCards() {
  return (
    <section
      className="oasis-section-band py-20 lg:py-28"
      aria-labelledby="services-heading"
    >
      <ScrollReveal>
        <p
          id="services-heading"
          className="oasis-section-kicker font-sans text-[10px] uppercase"
        >
          What we do
        </p>
        <h2 className="mt-4 max-w-lg font-serif text-[clamp(1.75rem,4vw,2.75rem)] uppercase leading-tight tracking-[-0.02em] text-oasis-ink">
          Services built for spotless glass.
        </h2>
        <p className="oasis-body mt-5 max-w-md font-sans text-[13px] leading-[1.85]">
          Three core offerings you can mix on every visit—commercial routes,
          residential detail, and screen care.
        </p>
      </ScrollReveal>

      <ul className="mt-12 grid gap-5 lg:grid-cols-3 lg:gap-6">
        {siteConfig.services.map((service, index) => {
          const Icon = icons[service.id]
          return (
            <li key={service.id}>
              <ScrollReveal delayMs={index * 100}>
                <article className="oasis-service-card flex h-full flex-col p-8 lg:p-9">
                  <span className="oasis-icon-badge">
                    <Icon className="size-4" strokeWidth={1.35} aria-hidden />
                  </span>
                  <h3 className="mt-8 font-sans text-[11px] uppercase tracking-[0.28em] text-oasis-muted">
                    {service.label}
                  </h3>
                  <p className="mt-4 font-serif text-2xl uppercase leading-snug text-oasis-ink">
                    {service.title}
                  </p>
                  <p className="oasis-body mt-6 flex-1 font-sans text-[13px] leading-[1.85]">
                    {service.description}
                  </p>
                  <p className="mt-10 font-sans text-[10px] uppercase tracking-[0.35em] text-oasis-muted-soft">
                    Est. {siteConfig.established}
                  </p>
                </article>
              </ScrollReveal>
            </li>
          )
        })}
      </ul>
    </section>
  )
}