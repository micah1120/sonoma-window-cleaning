import { useEffect } from 'react'
import { createPortal } from 'react-dom'

type QuoteSentNoticeProps = {
  open: boolean
  customerEmailed: boolean
  onClose: () => void
}

export function QuoteSentNotice({ open, customerEmailed, onClose }: QuoteSentNoticeProps) {
  useEffect(() => {
    if (!open) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  if (!open) return null

  return createPortal(
    <div
      className="fixed inset-0 z-[140] flex items-center justify-center p-6"
      role="alertdialog"
      aria-modal
      aria-labelledby="quote-sent-title"
    >
      <button
        type="button"
        className="absolute inset-0 bg-black/55"
        aria-label="Close"
        onClick={onClose}
      />
      <div className="relative w-full max-w-md rounded-2xl bg-white px-8 py-10 text-center shadow-[0_28px_72px_rgba(28,28,26,0.18)]">
        <p className="font-sans text-[11px] uppercase tracking-[0.22em] text-[var(--oasis-navy-muted)]">
          Work order
        </p>
        <h2
          id="quote-sent-title"
          className="mt-3 font-serif text-3xl tracking-[-0.03em] text-[var(--oasis-ink)]"
        >
          Thank you
        </h2>
        <p className="mt-3 font-sans text-sm leading-relaxed text-[var(--oasis-navy-muted)]">
          {customerEmailed
            ? "Your work order was sent. You'll receive a copy by email shortly."
            : 'We received your work order. The email copy could not be sent just now.'}
        </p>
        <button
          type="button"
          onClick={onClose}
          className="mt-8 rounded-full bg-[var(--oasis-navy)] px-6 py-3 font-sans text-sm font-semibold text-white"
        >
          Done
        </button>
      </div>
    </div>,
    document.body,
  )
}
