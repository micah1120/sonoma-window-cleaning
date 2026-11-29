import { useEffect } from 'react'

import { ServiceQuoteApp } from '@/components/home/ServiceQuoteApp'

type InnerPagesQuoteOverlayProps = {
  open: boolean
}

/** Desktop inner routes — full-page white behind header; quote centered below nav band. */
export function InnerPagesQuoteOverlay({ open }: InnerPagesQuoteOverlayProps) {
  useEffect(() => {
    if (!open) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [open])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-[80] hidden bg-white lg:block"
      aria-hidden={false}
    >
      <div className="flex h-full min-h-0 flex-col pt-[4.75rem]">
        <div className="flex min-h-0 flex-1 items-center justify-center overflow-y-auto px-5 py-10">
          <ServiceQuoteApp
            id="inner-overlay-quote-app"
            className="max-h-full w-full max-w-[min(100%,56rem)] overflow-y-auto"
          />
        </div>
      </div>
    </div>
  )
}