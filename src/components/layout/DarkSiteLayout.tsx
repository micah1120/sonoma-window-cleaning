import { useCallback, useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'

import { BottomIconNav } from '@/components/home/BottomIconNav'
import { QuoteSentNotice } from '@/components/home/QuoteSentNotice'
import { ServiceQuoteApp } from '@/components/home/ServiceQuoteApp'
import { SiteHeader } from '@/components/home/SiteHeader'
import { WireModal } from '@/components/home/WireModal'
import { siteConfig, type ServiceId } from '@/config/site'

export function DarkSiteLayout() {
  const [estimateOpen, setEstimateOpen] = useState(false)
  const [quoteService, setQuoteService] = useState<ServiceId | null>(null)
  const [quoteKey, setQuoteKey] = useState(0)
  const [menuOpen, setMenuOpen] = useState(false)
  const [servicesMenuOpen, setServicesMenuOpen] = useState(false)
  const [winterFlyerOpen, setWinterFlyerOpen] = useState(false)
  const [quoteSentOpen, setQuoteSentOpen] = useState(false)
  const [customerEmailed, setCustomerEmailed] = useState(false)
  const location = useLocation()

  const openEstimate = useCallback((next?: ServiceId) => {
    setQuoteService(next ?? null)
    setQuoteKey((key) => key + 1)
    setEstimateOpen(true)
  }, [])

  const openBook = useCallback(() => {
    window.open(siteConfig.bookingUrl, '_blank', 'noopener,noreferrer')
  }, [])

  const openWinterFlyer = useCallback(() => setWinterFlyerOpen(true), [])
  const closeWinterFlyer = useCallback(() => setWinterFlyerOpen(false), [])

  useEffect(() => {
    setMenuOpen(false)
    setWinterFlyerOpen(false)
  }, [location.pathname])

  return (
    <div className="relative h-svh overflow-hidden bg-white text-[var(--oasis-ink)]">
      <div className="flex h-full min-h-0 flex-col pb-[75px] lg:pb-0">
        <SiteHeader
          onBook={openBook}
          onQuote={() => openEstimate()}
          onOpenWinterFlyer={openWinterFlyer}
          rainBannerHidden={estimateOpen || servicesMenuOpen}
          menuOpen={menuOpen}
          onMenuOpenChange={setMenuOpen}
        />
        <div
          key={location.pathname}
          className="flex min-h-0 flex-1 flex-col overflow-hidden"
        >
          <Outlet
            context={{
              openEstimate,
              openBook,
              winterFlyerOpen,
              openWinterFlyer,
              closeWinterFlyer,
            }}
          />
        </div>
      </div>

      <BottomIconNav
        onEstimate={() => openEstimate()}
        onBook={openBook}
        onServicesOpenChange={setServicesMenuOpen}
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
          onBook={openBook}
          onSubmitted={({ customerEmailed: emailed }) => {
            setEstimateOpen(false)
            setCustomerEmailed(emailed)
            setQuoteSentOpen(true)
          }}
        />
      </WireModal>
      <QuoteSentNotice
        open={quoteSentOpen}
        customerEmailed={customerEmailed}
        onClose={() => setQuoteSentOpen(false)}
      />
    </div>
  )
}
