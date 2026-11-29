import type { ReactNode } from 'react'

import { cn } from '@/lib/utils'

type PageTitleCardProps = {
  kicker: string
  title: ReactNode
  children: ReactNode
  actions?: ReactNode
  className?: string
}

export function PageTitleCard({
  kicker,
  title,
  children,
  actions,
  className,
}: PageTitleCardProps) {
  return (
    <section
      className={cn(
        'rounded-3xl border border-black/8 bg-white p-6 shadow-[0_18px_48px_rgba(28,28,26,0.08)]',
        'sm:p-8 lg:border-black/10 lg:p-10 lg:shadow-[0_24px_60px_rgba(28,28,26,0.06)]',
        className,
      )}
    >
      <p className="font-sans text-[11px] uppercase tracking-[0.28em] text-black/40">
        {kicker}
      </p>
      <h1 className="mt-4 max-w-xl font-serif text-[clamp(2.4rem,7vw,4.2rem)] leading-[1.05] tracking-[-0.03em] text-[#1c1c1a]">
        {title}
      </h1>
      <div className="mt-6 max-w-md font-sans text-[15px] leading-relaxed text-black/60">
        {children}
      </div>
      {actions ? (
        <div className="mt-8 flex flex-wrap items-center gap-6">{actions}</div>
      ) : null}
    </section>
  )
}