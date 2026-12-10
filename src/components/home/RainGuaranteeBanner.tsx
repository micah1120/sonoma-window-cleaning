import { ShieldCheck } from 'lucide-react'

import { cn } from '@/lib/utils'

type RainGuaranteeBannerProps = {
  onReadMore: () => void
  className?: string
}

export function RainGuaranteeBanner({ onReadMore, className }: RainGuaranteeBannerProps) {
  return (
    <aside
      className={cn(
        'hidden h-[4.75rem] w-max max-w-[calc(100vw-6.5rem)] flex-col justify-center bg-[var(--oasis-surface)] px-4 text-[var(--oasis-navy)] md:max-lg:items-center md:max-lg:text-center lg:flex',
        className,
      )}
    >
      <p className="flex flex-wrap items-center gap-x-3 gap-y-1 font-sans text-[13px] font-semibold leading-snug md:max-lg:w-full md:max-lg:justify-center">
        <span className="flex items-center gap-2 uppercase tracking-[0.14em]">
          <ShieldCheck className="size-4 shrink-0" strokeWidth={1.7} aria-hidden />
          7-day rain guarantee
        </span>
      </p>
      <button
        type="button"
        onClick={onReadMore}
        className="mt-0.5 w-fit font-sans text-sm leading-none text-[var(--oasis-navy)] underline underline-offset-2 md:max-lg:self-center"
      >
        read more
      </button>
    </aside>
  )
}
