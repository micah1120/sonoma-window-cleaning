import { ServiceQuoteApp } from '@/components/home/ServiceQuoteApp'

/** Desktop right column — always visible over the hero image. */
export function DesktopQuotePanel() {
  return (
    <div className="pointer-events-none fixed inset-y-0 left-1/2 right-0 z-[50] hidden items-center justify-center px-6 py-[5.5rem] lg:flex">
      <div className="pointer-events-auto w-full max-w-[min(100%,32rem)] lg:max-w-[min(100%,56rem)]">
        <ServiceQuoteApp
          id="desktop-quote-app"
          className="max-h-[min(85svh,52rem)] w-full overflow-y-auto"
        />
      </div>
    </div>
  )
}