import type { ReactNode } from 'react'

import { ContentWordmark } from '@/components/home/ContentWordmark'
import { cn } from '@/lib/utils'

type MobileHeroSplitProps = {
  imageSrc: string
  imageAlt: string
  mobileKicker?: string
  mobileTitle?: ReactNode
  children: ReactNode
  className?: string
  imageClassName?: string
}

export function MobileHeroSplit({
  imageSrc,
  imageAlt,
  mobileKicker,
  mobileTitle,
  children,
  className,
  imageClassName,
}: MobileHeroSplitProps) {
  return (
    <section
      className={cn(
        'relative bg-white',
        'min-h-[calc(100svh-75px)] lg:min-h-[calc(100svh-4.75rem)]',
        className,
      )}
    >
      <div className="relative h-[250px] w-full overflow-hidden lg:hidden">
        <img
          src={imageSrc}
          alt={imageAlt}
          className={cn('h-full w-full object-cover', imageClassName)}
        />
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/20"
          aria-hidden
        />
        {(mobileKicker || mobileTitle) && (
          <div className="absolute inset-x-0 bottom-0 px-5 pb-4 pt-8">
            {mobileKicker ? (
              <p className="font-sans text-[11px] uppercase tracking-[0.28em] text-white/70">
                {mobileKicker}
              </p>
            ) : null}
            {mobileTitle ? (
              <h1 className="mt-1 max-w-[18rem] font-serif text-[clamp(1.5rem,6vw,1.85rem)] leading-[1.08] tracking-[-0.03em] text-white">
                {mobileTitle}
              </h1>
            ) : null}
          </div>
        )}
      </div>

      <div
        className="pointer-events-none fixed top-0 right-0 z-0 hidden h-svh w-1/2 lg:block"
        aria-hidden
      >
        <img
          src={imageSrc}
          alt=""
          className={cn('h-full w-full object-cover', imageClassName)}
        />
      </div>

      <div className="relative z-10 w-full overflow-hidden lg:z-[73] lg:w-1/2 lg:bg-white lg:px-10 lg:py-10">
        <div className="relative z-10 px-5 pb-8 pt-6 text-left text-[var(--oasis-ink)] sm:px-8 lg:px-0 lg:pt-0">
          <ContentWordmark sticky className="mb-6 lg:mb-8" />
          {children}
        </div>
      </div>
    </section>
  )
}