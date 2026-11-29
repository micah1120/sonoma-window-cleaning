import type { ServiceId } from '@/config/site'

export type SiteOutletContext = {
  openEstimate: (serviceId?: ServiceId) => void
  openBook: () => void
}