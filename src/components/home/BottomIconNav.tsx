import { forwardRef, useCallback, useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  Undo2,
  Calculator,
  CalendarCheck,
  ChevronDown,
  Layers,
  SolarPanel,
} from 'lucide-react'

import { MOBILE_BOTTOM_NAV_HEIGHT_PX } from '@/components/home/bottom-nav'
import { oasisMobileBackdrop } from '@/components/home/oasis-ui'
import { solarLucideStroke } from '@/components/home/site-nav-links'
import { serviceWindowIcons } from '@/config/window-icons'
import { siteConfig } from '@/config/site'
import { cn } from '@/lib/utils'

type BottomIconNavProps = {
  onEstimate: () => void
  onBook: () => void
  onServicesOpenChange?: (open: boolean) => void
}

const iconStroke = 1.25

export function BottomIconNav({
  onEstimate,
  onBook,
  onServicesOpenChange,
}: BottomIconNavProps) {
  const location = useLocation()
  const [servicesOpen, setServicesOpen] = useState(false)
  const [caretLeft, setCaretLeft] = useState<number | null>(null)
  const [showScrollHint, setShowScrollHint] = useState(false)
  const servicesRef = useRef<HTMLDivElement>(null)
  const servicesButtonRef = useRef<HTMLButtonElement>(null)
  const servicesMenuRef = useRef<HTMLDivElement>(null)
  const servicesScrollRef = useRef<HTMLDivElement>(null)

  const updateScrollHint = useCallback(() => {
    const node = servicesScrollRef.current
    if (!node) return
    const remaining = node.scrollHeight - node.scrollTop - node.clientHeight
    setShowScrollHint(remaining > 16)
  }, [])

  const updateCaretPosition = useCallback(() => {
    const button = servicesButtonRef.current
    const menu = servicesMenuRef.current
    if (!button || !menu) return

    const iconCenter =
      button.getBoundingClientRect().left + button.getBoundingClientRect().width / 2
    const menuLeft = menu.getBoundingClientRect().left
    setCaretLeft(iconCenter - menuLeft)
  }, [])

  useEffect(() => {
    onServicesOpenChange?.(servicesOpen)
  }, [servicesOpen, onServicesOpenChange])

  useEffect(() => {
    if (!servicesOpen) return
    const frame = requestAnimationFrame(() => {
      updateCaretPosition()
      updateScrollHint()
    })
    window.addEventListener('resize', updateCaretPosition)
    window.addEventListener('resize', updateScrollHint)
    const node = servicesScrollRef.current
    node?.addEventListener('scroll', updateScrollHint, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', updateCaretPosition)
      window.removeEventListener('resize', updateScrollHint)
      node?.removeEventListener('scroll', updateScrollHint)
    }
  }, [servicesOpen, updateCaretPosition, updateScrollHint])

  useEffect(() => {
    if (!servicesOpen) return

    function onPointerDown(event: MouseEvent) {
      if (
        servicesRef.current &&
        !servicesRef.current.contains(event.target as Node)
      ) {
        setServicesOpen(false)
      }
    }

    document.addEventListener('mousedown', onPointerDown)
    return () => document.removeEventListener('mousedown', onPointerDown)
  }, [servicesOpen])

  return (
    <>
      {servicesOpen ? (
        <button
          type="button"
          className={cn(oasisMobileBackdrop, 'z-[48] lg:hidden')}
          aria-label="Close services menu"
          onClick={() => setServicesOpen(false)}
        />
      ) : null}
      <nav
        className="fixed inset-x-0 bottom-0 z-50 flex items-center justify-center border-t border-[var(--oasis-line)] bg-white lg:hidden"
        style={{ height: MOBILE_BOTTOM_NAV_HEIGHT_PX }}
        aria-label="Primary"
      >
        <div className="flex w-full max-w-2xl items-center justify-around px-3 sm:px-5">
        <Link
          to="/"
          aria-label="Home"
          aria-current={location.pathname === '/' ? 'page' : undefined}
          className={cn(
            'flex size-12 items-center justify-center rounded-xl text-[var(--oasis-navy)] transition-colors',
            location.pathname === '/'
              ? 'bg-[var(--oasis-fill-active)] text-[var(--oasis-navy)]'
              : 'hover:bg-[var(--oasis-fill-hover)] hover:text-[var(--oasis-navy)]',
          )}
        >
          <Undo2 className="size-6" strokeWidth={iconStroke} />
        </Link>

        <div ref={servicesRef} className="relative">
          {servicesOpen ? (
            <div
              ref={servicesMenuRef}
              className="fixed left-1/2 z-[55] flex w-[calc(100%-2rem)] max-w-[min(100%,22rem)] -translate-x-1/2 flex-col overflow-hidden rounded-2xl border border-black/[0.08] bg-white shadow-[0_24px_60px_rgba(28,28,26,0.14)] sm:w-[calc(100%-3rem)]"
              style={{
                bottom: MOBILE_BOTTOM_NAV_HEIGHT_PX + 14,
                maxHeight: `calc(100svh - ${MOBILE_BOTTOM_NAV_HEIGHT_PX + 28}px)`,
              }}
              role="menu"
            >
              <div
                ref={servicesScrollRef}
                className="min-h-0 overflow-y-auto overscroll-contain px-4 py-5"
              >
              <h2 className="mb-4 px-1 font-sans text-[10px] font-medium uppercase tracking-[0.32em] text-black/40">
                Services
              </h2>
              <ul className="space-y-2">
                {siteConfig.services.map((service) => (
                  <li key={service.id}>
                    <Link
                      to={service.href}
                      role="menuitem"
                      aria-current={
                        location.pathname === service.href ? 'page' : undefined
                      }
                      className={cn(
                        'flex w-full items-start gap-3.5 rounded-xl border border-transparent px-3 py-3 text-left text-[var(--oasis-ink)] transition-colors hover:border-[color-mix(in_srgb,var(--oasis-navy)_12%,transparent)] hover:bg-[var(--oasis-fill-idle)] active:bg-[var(--oasis-fill-active)]',
                        location.pathname === service.href &&
                          'border-[color-mix(in_srgb,var(--oasis-navy)_12%,transparent)] bg-[var(--oasis-fill-active)]',
                      )}
                      onClick={() => setServicesOpen(false)}
                    >
                      <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-white text-[var(--oasis-navy)]">
                        {service.id === 'solar' ? (
                          <SolarPanel
                            className="size-8"
                            strokeWidth={solarLucideStroke}
                          />
                        ) : (
                          <img
                            src={serviceWindowIcons[service.id]}
                            alt=""
                            className="size-11 object-contain"
                          />
                        )}
                      </span>
                      <span className="min-w-0 pt-0.5">
                        <span className="block font-sans text-[11px] font-medium uppercase leading-snug tracking-[0.14em]">
                          {service.title}
                        </span>
                        <span className="mt-1 block font-sans text-xs leading-relaxed text-black/55">
                          {service.description}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              </div>
              {showScrollHint ? (
                <div
                  className="pointer-events-none absolute inset-x-0 bottom-2 flex justify-center bg-gradient-to-t from-white from-25% to-transparent pt-10 pb-1"
                  aria-hidden
                >
                  <span className="flex size-8 items-center justify-center rounded-full bg-white shadow-[0_4px_14px_rgba(28,28,26,0.18)]">
                    <ChevronDown
                      className="size-5 animate-oasis-scroll-cue-bob text-[var(--oasis-navy)]"
                      strokeWidth={2.25}
                    />
                  </span>
                </div>
              ) : null}
              <div
                className="absolute -bottom-[7px] h-3.5 w-3.5 -translate-x-1/2 rotate-45 rounded-[3px] border border-black/[0.08] border-t-0 border-l-0 bg-white"
                style={{ left: caretLeft ?? '50%' }}
                aria-hidden
              />
            </div>
          ) : null}

          <NavButton
            ref={servicesButtonRef}
            label="Services"
            active={servicesOpen || location.pathname.startsWith('/services/')}
            expanded={servicesOpen}
            onClick={() => setServicesOpen((open) => !open)}
          >
            <Layers className="size-6" strokeWidth={iconStroke} />
          </NavButton>
        </div>

        <NavButton label="Estimate" onClick={onEstimate}>
          <Calculator className="size-6" strokeWidth={iconStroke} />
        </NavButton>

        <NavButton label="Book now" onClick={onBook}>
          <CalendarCheck className="size-6" strokeWidth={iconStroke} />
        </NavButton>
        </div>
      </nav>
    </>
  )
}

const NavButton = forwardRef<
  HTMLButtonElement,
  {
    children: React.ReactNode
    label: string
    onClick: () => void
    active?: boolean
    expanded?: boolean
  }
>(function NavButton({ children, label, onClick, active, expanded }, ref) {
  return (
    <button
      ref={ref}
      type="button"
      onClick={onClick}
      className={cn(
        'flex size-12 items-center justify-center rounded-xl text-[var(--oasis-navy)] transition-colors',
        active
          ? 'bg-[var(--oasis-fill-active)] text-[var(--oasis-navy)]'
          : 'hover:bg-[var(--oasis-fill-idle)] hover:text-[var(--oasis-navy)]',
      )}
      aria-label={label}
      aria-expanded={expanded}
    >
      {children}
    </button>
  )
})