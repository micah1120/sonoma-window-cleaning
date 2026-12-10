import { useEffect, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'

import { oasisBackdropScrim } from '@/components/home/oasis-ui'
import { cn } from '@/lib/utils'

type WireModalProps = {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
  className?: string
  /** Renders children only (no title bar); for embedded cards like the quote app. */
  bare?: boolean
}

export function WireModal({
  open,
  onClose,
  title,
  children,
  className,
  bare = false,
}: WireModalProps) {
  const overlayRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    overlayRef.current?.scrollTo(0, 0)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [open])

  if (!open) return null

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-[65] overflow-y-auto overscroll-contain [overflow-anchor:none]"
      role="dialog"
      aria-modal
      aria-labelledby={bare ? undefined : 'wire-modal-title'}
    >
      <div className="relative flex min-h-full items-start justify-center p-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(5.75rem,calc(75px+env(safe-area-inset-bottom)))] sm:p-6 lg:pb-6">
      <div
        className={cn('absolute inset-0 bg-black/55 lg:hidden', oasisBackdropScrim)}
        aria-hidden
      />
      <button
        type="button"
        className={cn('absolute inset-0 hidden bg-black/55 lg:block', oasisBackdropScrim)}
        aria-label="Close dialog"
        onClick={onClose}
      />
      <div
        className={cn(
          'relative z-10 text-[#1c1c1a]',
          bare
            ? 'w-full max-w-[min(100%,32rem)] lg:my-auto lg:max-w-[min(100%,56rem)]'
            : 'w-full max-w-md border border-black/10 bg-white p-8 shadow-[0_24px_60px_rgba(28,28,26,0.12)] lg:my-auto',
          className,
        )}
      >
        {bare ? (
          <div className="relative">
            <button
              type="button"
              onClick={onClose}
              className="absolute -top-2 -right-2 z-10 flex size-9 items-center justify-center rounded-full border border-black/10 bg-white text-black/50 shadow-sm transition-colors hover:text-black"
              aria-label="Close"
            >
              <X className="size-5" strokeWidth={1.25} />
            </button>
            {children}
          </div>
        ) : (
          <>
            <div className="mb-6 flex items-start justify-between gap-4 border-b border-black/10 pb-4">
              <h2
                id="wire-modal-title"
                className="font-serif text-2xl uppercase tracking-wide"
              >
                {title}
              </h2>
              <button
                type="button"
                onClick={onClose}
                className="text-black/50 transition-colors hover:text-black"
                aria-label="Close"
              >
                <X className="size-5" strokeWidth={1.25} />
              </button>
            </div>
            {children}
          </>
        )}
      </div>
      </div>
    </div>
  )
}