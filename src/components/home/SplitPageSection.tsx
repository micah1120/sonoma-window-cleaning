import type { ReactNode } from 'react'

import { cn } from '@/lib/utils'

import { splitEyebrow } from '@/components/home/split-content-styles'

type SplitPageSectionProps = {
  title: string
  children: ReactNode
  className?: string
  headingClassName?: string
  eyebrow?: string
  bordered?: boolean
}

export function SplitPageSection({
  title,
  children,
  className,
  headingClassName,
  eyebrow,
  bordered = true,
}: SplitPageSectionProps) {
  return (
    <section
      className={cn(
        'pt-10 lg:pt-14',
        bordered && 'border-t border-black/8',
        className,
      )}
    >
      {eyebrow ? (
        <p className={cn(splitEyebrow, 'mb-3')}>{eyebrow}</p>
      ) : null}
      <div className="flex items-end gap-5">
        <h2
          className={cn(
            'max-w-md font-serif text-[clamp(1.75rem,4.5vw,2.35rem)] leading-[1.08] tracking-[-0.03em] text-[var(--oasis-ink)]',
            headingClassName,
          )}
        >
          {title}
        </h2>
        <span
          className="mb-2 hidden h-px min-w-[3rem] flex-1 bg-gradient-to-r from-black/14 to-transparent sm:block"
          aria-hidden
        />
      </div>
      <div className="mt-7">{children}</div>
    </section>
  )
}