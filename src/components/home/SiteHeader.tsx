import { useCallback, useEffect } from 'react'
import { useLocation } from 'react-router-dom'

import { RainGuaranteeBanner } from '@/components/home/RainGuaranteeBanner'
import { SiteNavIconStrip } from '@/components/home/SiteNavIconStrip'
import { cn } from '@/lib/utils'

type SiteHeaderProps = {
  onBook: () => void
  onQuote: () => void
  onOpenWinterFlyer: () => void
  rainBannerHidden?: boolean
  menuOpen: boolean
  onMenuOpenChange: (open: boolean) => void
}

export function SiteHeader({
  onBook,
  onQuote,
  onOpenWinterFlyer,
  rainBannerHidden = false,
  menuOpen: open,
  onMenuOpenChange: setOpen,
}: SiteHeaderProps) {
  const close = useCallback(() => setOpen(false), [setOpen])
  const location = useLocation()
  const floatingNav =
    location.pathname === '/' || location.pathname.startsWith('/services/')

  useEffect(() => {
    if (!open) return
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, setOpen])

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-[90]',
        floatingNav && 'pointer-events-none lg:right-0 lg:left-auto lg:w-auto',
      )}
    >
      {location.pathname === '/' && !rainBannerHidden ? (
        <RainGuaranteeBanner
          onReadMore={onOpenWinterFlyer}
          className="pointer-events-auto flex h-auto w-full max-w-none px-4 py-3 lg:hidden"
        />
      ) : null}
      <div
        className={cn(
          'hidden lg:flex',
          floatingNav
            ? 'fixed top-0 right-0'
            : cn(
                'h-[4.75rem] w-full items-center justify-end overflow-visible pr-0 pl-10',
                open ? 'bg-white' : 'bg-white/90 backdrop-blur-md',
              ),
        )}
      >
        <div className="pointer-events-auto flex items-start">
          {location.pathname === '/' && !rainBannerHidden ? (
            <RainGuaranteeBanner
              onReadMore={onOpenWinterFlyer}
              className={open ? 'pointer-events-none opacity-0' : undefined}
            />
          ) : null}
          <div className="relative">
          <button
            type="button"
            className="relative z-20 flex h-[4.75rem] w-[4.75rem] shrink-0 items-center justify-center bg-[var(--oasis-navy)]"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            <span className="relative block h-4 w-6" aria-hidden>
              <span
                className={cn(
                  'absolute left-0 h-0.5 w-6 bg-white transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]',
                  open ? 'top-1/2 -translate-y-1/2 rotate-45' : 'top-0',
                )}
              />
              <span
                className={cn(
                  'absolute top-1/2 left-0 h-0.5 w-6 -translate-y-1/2 bg-white transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]',
                  open ? 'scale-x-0 opacity-0' : 'opacity-100',
                )}
              />
              <span
                className={cn(
                  'absolute left-0 h-0.5 w-6 bg-white transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]',
                  open ? 'top-1/2 -translate-y-1/2 -rotate-45' : 'bottom-0',
                )}
              />
            </span>
          </button>
          <div
            className={cn(
              'absolute z-10 overflow-visible',
              floatingNav && location.pathname === '/'
                ? 'top-0 right-full'
                : 'top-full right-0',
              open &&
                'bg-white shadow-[0_4px_24px_rgba(28,28,26,0.08),0_1px_0_rgba(28,28,26,0.06)]',
            )}
          >
            <SiteNavIconStrip
              open={open}
              expand={location.pathname === '/' ? 'left' : 'down'}
              onNavigate={close}
              onBook={onBook}
              onQuote={onQuote}
            />
          </div>
          </div>
        </div>
      </div>
    </header>
  )
}