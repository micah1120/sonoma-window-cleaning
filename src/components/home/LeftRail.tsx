import { siteConfig } from '@/config/site'

import { BrandLogo } from '@/components/home/BrandLogo'
import { ServiceQuoteApp } from '@/components/home/ServiceQuoteApp'

const social = [
  { label: 'Facebook', href: '#', glyph: 'f' },
  { label: 'Instagram', href: '#', glyph: '◎' },
] as const

export function LeftRail() {
  return (
    <aside
      className="oasis-left-rail pointer-events-none fixed bottom-0 left-0 top-0 z-20 hidden w-[min(38vw,520px)] lg:block"
    >
      <div className="relative flex h-full flex-col px-10 pt-12 pb-8">
        <div className="pointer-events-auto">
          <BrandLogo linked imageClassName="w-[11.5rem]" />
          <p className="mt-4 font-sans text-[10px] uppercase tracking-[0.35em] text-black/55">
            Est. {siteConfig.established}
          </p>
        </div>

        <div className="pointer-events-auto flex min-h-0 flex-1 flex-col justify-center py-8 pr-12">
          <ServiceQuoteApp className="max-h-[min(58vh,640px)] overflow-y-auto" />
        </div>

        <div className="pointer-events-auto flex shrink-0 items-end pb-2">
          <div className="flex gap-4 font-sans text-[10px] tracking-[0.2em]">
            {social.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className="text-black/70 transition-opacity hover:text-black hover:opacity-100"
                aria-label={item.label}
              >
                {item.glyph}
              </a>
            ))}
          </div>
        </div>

        <div
          className="absolute bottom-[18%] right-0 top-[18%] w-px bg-[var(--oasis-line-strong)]"
          aria-hidden
        />
        <p
          className="absolute bottom-[22%] right-3 origin-bottom-right rotate-90 font-sans text-[9px] uppercase tracking-[0.35em] text-black/45"
          style={{ writingMode: 'horizontal-tb' }}
        >
          {siteConfig.tagline}
        </p>
      </div>
    </aside>
  )
}