import type { ServiceId } from '@/config/site'

export type SiteOutletContext = {
  openEstimate: (serviceId?: ServiceId) => void
  openBook: () => void
  winterFlyerOpen: boolean
  openWinterFlyer: () => void
  closeWinterFlyer: () => void
}