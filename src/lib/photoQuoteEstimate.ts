import {
  resetEstimateInput,
  selectEstimateService,
  type EstimateInput,
} from '@/lib/estimatePricing'
import { serviceIdForProperty, type PhotoPropertyKind } from '@/lib/photoQuote'

export function photoQuoteBillableCount(
  _propertyKind: PhotoPropertyKind,
  counts: { windowCount: number; paneCount: number },
) {
  return counts.paneCount
}

export function seedPhotoEstimate(
  propertyKind: PhotoPropertyKind,
  count: number,
): EstimateInput {
  const serviceId = serviceIdForProperty(propertyKind)
  const seeded = selectEstimateService(resetEstimateInput(), serviceId)
  if (serviceId === 'commercial') {
    return { ...seeded, commercialPanes: count }
  }
  return { ...seeded, residentialPanes: count }
}
