import { useCallback, useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'

import { BottomIconNav } from '@/components/home/BottomIconNav'
import { ServiceQuoteApp } from '@/components/home/ServiceQuoteApp'
import { SiteHeader } from '@/components/home/SiteHeader'
import { WireModal } from '@/components/home/WireModal'
import type { ServiceId } from '@/config/site'

export function DarkSiteLayout() {
  const [estimateOpen, setEstimateOpen] = useState(false)
  const [quoteService, setQuoteService] = useState<ServiceId | null>(null)
  const [quoteKey, setQuoteKey] = useState(0)
  const [bookOpen, setBookOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()

  const openEstimate = useCallback((next?: ServiceId) => {
    setQuoteService(next ?? null)
    setQuoteKey((key) => key + 1)
    setEstimateOpen(true)
  }, [])

  const openBook = useCallback(() => setBookOpen(true), [])

  useEffect(() => {
    setMenuOpen(false)
  }, [location.pathname])

  return (
    <div className="relative h-svh overflow-hidden bg-white text-[var(--oasis-ink)]">
      <div className="flex h-full min-h-0 flex-col pb-[75px] lg:pb-0">
        <SiteHeader
          onBook={openBook}
          onQuote={() => openEstimate()}
          menuOpen={menuOpen}
          onMenuOpenChange={setMenuOpen}
        />
        <div
          key={location.pathname}
          className="flex min-h-0 flex-1 flex-col overflow-hidden"
        >
          <Outlet context={{ openEstimate, openBook }} />
        </div>
      </div>

      <BottomIconNav
        onEstimate={() => openEstimate()}
        onBook={openBook}
      />

      <WireModal
        open={estimateOpen}
        onClose={() => setEstimateOpen(false)}
        title="Estimate"
        bare
      >
        <ServiceQuoteApp
          key={quoteKey}
          id="modal-quote-app"
          initialService={quoteService ?? undefined}
          onBook={() => {
            setEstimateOpen(false)
            openBook()
          }}
        />
      </WireModal>

      <WireModal open={bookOpen} onClose={() => setBookOpen(false)} title="Book now">
        <p className="font-sans text-sm leading-relaxed text-black/60">
          Tell us the property, the service, and a day that works. We will confirm
          the visit with a time window.
        </p>
        <button
          type="button"
          className="mt-8 w-full rounded-full bg-[var(--oasis-navy)] py-3 font-sans text-sm text-white transition-opacity hover:opacity-90"
        >
          Request a time
        </button>
      </WireModal>
    </div>
  )
}
