import { cn } from '@/lib/utils'

/** Shared marketing UI classes (navy + cool grey palette). */
export const oasisBtnPrimary =
  'rounded-full bg-[var(--oasis-navy)] px-6 py-2.5 font-sans text-sm text-white transition-opacity hover:opacity-90'

export const oasisTextInk = 'text-[var(--oasis-ink)]'

export const oasisChipIdle =
  'rounded-2xl border border-[color-mix(in_srgb,var(--oasis-navy)_10%,transparent)] bg-[var(--oasis-fill-idle)] text-[var(--oasis-navy)]'

export const oasisChipActive =
  'rounded-2xl border border-[var(--oasis-navy)] bg-[var(--oasis-navy)] text-white'

/** Outline checkbox (transparent fill, navy border + check when selected). */
export const oasisCheckbox =
  'oasis-checkbox size-4 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color-mix(in_srgb,var(--oasis-navy)_25%,transparent)] disabled:cursor-not-allowed disabled:opacity-40'

/** Shared scrim fill (pair with fixed/absolute positioning). */
export const oasisBackdropScrim =
  'bg-black/50 backdrop-blur-[3px] motion-safe:animate-in motion-safe:fade-in motion-safe:duration-200'

/** Full-viewport dim behind mobile sheets/menus (sits under bottom nav at z-50). */
export const oasisMobileBackdrop = cn(
  'fixed inset-0',
  oasisBackdropScrim,
)