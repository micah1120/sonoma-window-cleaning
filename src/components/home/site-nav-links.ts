import type { LucideIcon } from 'lucide-react'
import { CloudRain, SolarPanel, Undo2 } from 'lucide-react'

import { serviceWindowIcons } from '@/config/window-icons'

export const siteNavIconStroke = 1.5

/** Lucide `SolarPanel` in the side rail (JPG line icons are ~1.5px at chip scale). */
export const solarLucideStroke = 1.15

/** Thinner still in the quote builder and home service grid. */
export const solarLucideSelectorStroke = 0.75

/** `Store` / `Home` in the same chips (lighter than side-rail 1.5). */
export const storefrontLucideSelectorStroke = 0.75

/** Book-now calendar in service selector grids (matches storefront chip weight). */
export const bookNowSelectorStroke = storefrontLucideSelectorStroke

type SiteNavLink =
  | {
      id: string
      label: string
      to: string
      icon: LucideIcon
      imageSrc?: never
    }
  | {
      id: string
      label: string
      to: string
      imageSrc: string
      icon?: never
    }

export const siteNavLinks: SiteNavLink[] = [
  { id: 'home', label: 'Home', icon: Undo2, to: '/' },
  {
    id: 'commercial',
    label: 'Commercial',
    imageSrc: serviceWindowIcons.commercial,
    to: '/services/commercial',
  },
  {
    id: 'residential',
    label: 'Residential',
    imageSrc: serviceWindowIcons.residential,
    to: '/services/residential',
  },
  {
    id: 'solar',
    label: 'Solar',
    icon: SolarPanel,
    to: '/services/solar',
  },
  {
    id: 'screens',
    label: 'Screens',
    imageSrc: serviceWindowIcons.screens,
    to: '/services/screens',
  },
  {
    id: 'gutters',
    label: 'Gutters',
    icon: CloudRain,
    to: '/services/gutters',
  },
  {
    id: 'gutter-guards',
    label: 'Gutter guards',
    imageSrc: serviceWindowIcons['gutter-guards'],
    to: '/services/gutter-guards',
  },
  {
    id: 'holiday-lights',
    label: 'Holiday lights',
    imageSrc: '/icons/windows/icon-holiday-lights.jpg',
    to: '/services/holiday-lights',
  },
] as const

/** Nav links plus Quote and Book rows in the side strip. */
export const siteNavStripItemCount = siteNavLinks.length + 2
