import { useScrollProgress } from '@/hooks/useScrollProgress'

type ScrollImagePanelProps = {
  kicker: string
  caption: string
  image: string
  align?: 'left' | 'right'
}

export function ScrollImagePanel({
  kicker,
  caption,
  image,
  align = 'left',
}: ScrollImagePanelProps) {
  const { ref, progress } = useScrollProgress<HTMLDivElement>({ travel: 1.35 })

  const clipTop = Math.max(0, (1 - progress) * 100)
  const translateY = (1 - progress) * 48
  const imageScale = 0.94 + progress * 0.06

  return (
    <section
      ref={ref}
      className="relative h-[125vh] max-lg:h-[110vh]"
      aria-label={kicker}
    >
      <div className="sticky top-24 lg:top-28">
        <div
          className="oasis-image-frame"
          style={{
            clipPath: `inset(${clipTop}% 0 0 0)`,
            transition: 'clip-path 80ms linear',
          }}
        >
          <div className="oasis-image-frame__inner bg-neutral-200/80">
            <div
              className="aspect-[4/5] w-full max-w-3xl lg:aspect-[5/6]"
              style={{
                backgroundImage: `url(${image})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                transform: `translateY(${translateY}px) scale(${imageScale})`,
                willChange: 'transform',
              }}
            />
          </div>
        </div>

        <div
          className="mt-6 flex items-baseline justify-between gap-6 border-t border-[var(--oasis-line)] pt-4 font-sans text-[11px] uppercase tracking-[0.28em] text-oasis-ink"
          style={{
            opacity: Math.min(1, progress * 1.4),
            transform: `translateY(${(1 - Math.min(1, progress * 1.4)) * 12}px)`,
          }}
        >
          <span className={align === 'right' ? 'order-2' : ''}>{kicker}</span>
          <span
            className={`oasis-body max-w-xs text-right font-sans text-[11px] normal-case tracking-[0.06em] ${
              align === 'right' ? 'order-1 text-left' : ''
            }`}
          >
            {caption}
          </span>
        </div>
      </div>
    </section>
  )
}