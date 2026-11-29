import { ScrollReveal } from '@/components/home/ScrollReveal'
import { siteConfig } from '@/config/site'

const milestones = [
  {
    year: '1977',
    title: 'A local start',
    body: 'One truck, a squeegee, and a promise to treat every pane like it was our own.',
  },
  {
    year: '1992',
    title: 'Second generation',
    body: 'Commercial routes grew across storefronts and offices while residential clients stayed on weekly schedules.',
  },
  {
    year: '2008',
    title: 'Screen care',
    body: 'Premium screen cleaning and repair became a specialty—detail work families asked for by name.',
  },
  {
    year: 'Today',
    title: 'Still family-run',
    body: 'Same hands, sharper tools. Crystal-clear views for homes and businesses across the region.',
  },
] as const

export function CompanyHistory() {
  return (
    <section className="py-20 lg:py-32" aria-labelledby="history-heading">
      <div className="grid gap-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-24">
        <ScrollReveal>
          <p
            id="history-heading"
            className="oasis-section-kicker font-sans text-[10px] uppercase"
          >
            Company history
          </p>
          <h2 className="mt-4 font-serif text-[clamp(2.5rem,7vw,5rem)] uppercase leading-[0.92] tracking-[-0.03em] text-oasis-ink">
            Since
            <br />
            {siteConfig.established}
          </h2>
          <p className="oasis-body mt-8 max-w-sm font-sans text-[13px] leading-[1.9] tracking-[0.04em]">
            {siteConfig.name} is a family-owned window cleaning company. Three
            generations later, we still climb ladders, respect the woodwork, and
            leave the glass invisible.
          </p>
        </ScrollReveal>

        <ol className="space-y-0 rounded-sm border border-[var(--oasis-line)] bg-[color-mix(in_srgb,var(--oasis-elevated)_88%,var(--oasis-surface))] px-6 shadow-[var(--oasis-shadow-sm)] lg:px-8">
          {milestones.map((item, index) => (
            <li
              key={item.year}
              className="border-b border-[var(--oasis-line)] py-8 last:border-b-0 lg:py-10"
            >
              <ScrollReveal delayMs={index * 70}>
                <div className="grid gap-4 sm:grid-cols-[5rem_1fr] sm:gap-8">
                  <span className="font-serif text-3xl uppercase tracking-tight text-oasis-accent">
                    {item.year}
                  </span>
                  <div>
                    <h3 className="font-sans text-[11px] uppercase tracking-[0.28em] text-oasis-ink">
                      {item.title}
                    </h3>
                    <p className="oasis-body mt-3 font-sans text-[13px] leading-[1.85]">
                      {item.body}
                    </p>
                  </div>
                </div>
              </ScrollReveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}