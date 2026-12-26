import { siteConfig } from '@/config/site'

export type ServiceId = (typeof siteConfig.services)[number]['id']

export type CommercialSide = 'in' | 'out'

export type ServiceFrequency = 'weekly' | 'bimonthly' | 'monthly' | 'quarterly'

export type ScreenRepairCounts = {
  xsS: number
  md: number
  l: number
  xl: number
  door24: number
  door36: number
  door48: number
}

export const emptyScreenRepairCounts = (): ScreenRepairCounts => ({
  xsS: 0,
  md: 0,
  l: 0,
  xl: 0,
  door24: 0,
  door36: 0,
  door48: 0,
})

export type EstimateInput = {
  services: Record<ServiceId, boolean>
  commercialPanes: number
  commercialSide: CommercialSide
  commercialPostConstruction: boolean
  residentialPanes: number
  residentialInside: boolean
  residentialWaterStain: boolean
  residentialWaterStainPanes: number
  residentialPostConstruction: boolean
  gutterLinearFeet: number
  gutterWhitening: boolean
  gutterGuardLinearFeet: number
  solarPanels: number
  holidayLightingLinearFeet: number
  screenCounts: ScreenRepairCounts
  serviceFrequency: ServiceFrequency | null
}

export const defaultEstimateInput: EstimateInput = {
  services: {
    commercial: false,
    residential: true,
    screens: false,
    gutters: false,
    'gutter-guards': false,
    solar: false,
    'holiday-lights': false,
  },
  commercialPanes: 0,
  commercialSide: 'out',
  commercialPostConstruction: false,
  residentialPanes: 0,
  residentialInside: false,
  residentialWaterStain: false,
  residentialWaterStainPanes: 0,
  residentialPostConstruction: false,
  gutterLinearFeet: 0,
  gutterWhitening: false,
  gutterGuardLinearFeet: 0,
  solarPanels: 0,
  holidayLightingLinearFeet: 0,
  screenCounts: emptyScreenRepairCounts(),
  serviceFrequency: null,
}

export function selectEstimateService(
  current: EstimateInput,
  serviceId: ServiceId,
): EstimateInput {
  const enteringCommercial =
    serviceId === 'commercial' && !current.services.commercial
  const enteringResidential =
    serviceId === 'residential' && !current.services.residential
  return {
    ...current,
    commercialSide: enteringCommercial ? 'out' : current.commercialSide,
    commercialPostConstruction: enteringCommercial
      ? false
      : current.commercialPostConstruction,
    residentialInside: enteringResidential ? false : current.residentialInside,
    residentialWaterStain: enteringResidential
      ? false
      : current.residentialWaterStain,
    residentialWaterStainPanes: enteringResidential
      ? 0
      : current.residentialWaterStainPanes,
    residentialPostConstruction: enteringResidential
      ? false
      : current.residentialPostConstruction,
    services: {
      commercial: serviceId === 'commercial',
      residential: serviceId === 'residential',
      screens: serviceId === 'screens',
      gutters: serviceId === 'gutters',
      'gutter-guards': serviceId === 'gutter-guards',
      solar: serviceId === 'solar',
      'holiday-lights': serviceId === 'holiday-lights',
    },
  }
}

export function resetEstimateInput(): EstimateInput {
  return {
    ...defaultEstimateInput,
    screenCounts: emptyScreenRepairCounts(),
  }
}

export const GUTTER_MIN_FEET = 100
export const GUTTER_PER_FOOT = 1.5
export const GUTTER_WHITENING_PER_FOOT = 1.5

export const GUTTER_GUARD_MIN_FEET = 100
export const GUTTER_GUARD_PER_FOOT = 9

export const SOLAR_MIN_PANELS = 8
export const SOLAR_PER_PANEL = 12

export const HOLIDAY_LIGHT_MIN_FEET = 50
export const HOLIDAY_LIGHT_PER_FOOT = 12

export const RESIDENTIAL_MIN_PANES = 10
export const RESIDENTIAL_OUTSIDE_PER_PANE = 12
export const RESIDENTIAL_INSIDE_PER_PANE = 8
export const RESIDENTIAL_WATER_STAIN_PER_PANE = 10
/** Post-construction add-on: +50% of residential window total (outside + inside). */
export const RESIDENTIAL_POST_CONSTRUCTION_RATE = 0.5

/** Minimum outside subtotal for a commercial window visit. */
export const COMMERCIAL_OUTSIDE_MIN_TOTAL = 25
export const COMMERCIAL_PER_PANE_MIN = 1
export const COMMERCIAL_PER_PANE_MAX = 3
/** Inside add-on: this share of the current outside subtotal (low and high bands). */
export const COMMERCIAL_INSIDE_OF_OUTSIDE_RATE = 0.7
/** Post-construction add-on: outside subtotal plus 50%. */
export const COMMERCIAL_POST_CONSTRUCTION_MULTIPLIER = 1.5

export const SERVICE_FREQUENCY_ADJUSTMENT: Record<ServiceFrequency, number> = {
  weekly: 0,
  bimonthly: 0,
  monthly: 0.1,
  quarterly: 0.3,
}

export const serviceFrequencyLabels: Record<ServiceFrequency, string> = {
  weekly: 'Weekly',
  bimonthly: 'Bi-monthly',
  monthly: 'Monthly',
  quarterly: 'Quarterly',
}

export function formatCommercialPaneRate() {
  return `$${COMMERCIAL_PER_PANE_MIN}–$${COMMERCIAL_PER_PANE_MAX}`
}

type PriceBand = { min: number; max: number }

const screenRepairRates: Array<{
  key: keyof ScreenRepairCounts
  label: string
  min: number
  max: number
}> = [
  { key: 'xsS', label: 'XS–S window screen', min: 20, max: 25 },
  { key: 'md', label: 'MD window screen', min: 35, max: 45 },
  { key: 'l', label: 'L window screen', min: 50, max: 60 },
  { key: 'xl', label: 'XL window screen', min: 75, max: 75 },
  { key: 'door24', label: '24″ × 80″ screen door', min: 115, max: 115 },
  { key: 'door36', label: '36″ × 80″ screen door', min: 130, max: 130 },
  { key: 'door48', label: '48″ × 80″ screen door', min: 145, max: 145 },
]

export type EstimateLine = {
  id: string
  label: string
  amount: number
  amountHigh?: number
  note?: string
}

export type EstimateResult = {
  lines: EstimateLine[]
  subtotal: number
  subtotalHigh?: number
  total: number
  totalHigh?: number
}

function screenRepairQuote(counts: ScreenRepairCounts): PriceBand {
  let min = 0
  let max = 0

  for (const tier of screenRepairRates) {
    const qty = Math.max(0, counts[tier.key])
    min += qty * tier.min
    max += qty * tier.max
  }

  return { min, max }
}

export function computeEstimate(input: EstimateInput): EstimateResult {
  const lines: EstimateLine[] = []

  if (input.services.commercial) {
    const panes = Math.max(0, input.commercialPanes)
    const outside = Math.max(
      panes * COMMERCIAL_PER_PANE_MIN,
      COMMERCIAL_OUTSIDE_MIN_TOTAL,
    )
    const outsideHigh = Math.max(
      panes * COMMERCIAL_PER_PANE_MAX,
      COMMERCIAL_OUTSIDE_MIN_TOTAL,
    )
    lines.push({
      id: 'commercial',
      label: `Commercial windows (outside, ${panes} panes)`,
      amount: outside,
      amountHigh: outsideHigh,
      note: `${formatCommercialPaneRate()}/pane · $${COMMERCIAL_OUTSIDE_MIN_TOTAL} outside minimum`,
    })
    if (input.commercialSide === 'in') {
      const inside = Math.round(outside * COMMERCIAL_INSIDE_OF_OUTSIDE_RATE)
      const insideHigh = Math.round(outsideHigh * COMMERCIAL_INSIDE_OF_OUTSIDE_RATE)
      lines.push({
        id: 'commercial-inside',
        label: 'Inside glass',
        amount: inside,
        amountHigh: insideHigh,
      })
    }
    if (input.commercialPostConstruction) {
      const addOn = Math.round(outside * COMMERCIAL_POST_CONSTRUCTION_MULTIPLIER)
      const addOnHigh = Math.round(outsideHigh * COMMERCIAL_POST_CONSTRUCTION_MULTIPLIER)
      lines.push({
        id: 'commercial-post-construction',
        label: 'Post construction cleaning',
        amount: addOn,
        amountHigh: addOnHigh,
        note: 'Outside rate + 50%',
      })
    }
  }

  if (input.services.residential) {
    const panes = Math.max(0, input.residentialPanes)
    const outside = panes * RESIDENTIAL_OUTSIDE_PER_PANE
    lines.push({
      id: 'residential',
      label: `Residential windows (outside, ${panes} panes)`,
      amount: outside,
      amountHigh: outside,
      note: `$${RESIDENTIAL_OUTSIDE_PER_PANE}/pane`,
    })
    if (input.residentialInside) {
      const inside = panes * RESIDENTIAL_INSIDE_PER_PANE
      lines.push({
        id: 'residential-inside',
        label: `Inside glass (${panes} panes)`,
        amount: inside,
        amountHigh: inside,
        note: `$${RESIDENTIAL_INSIDE_PER_PANE}/pane`,
      })
    }
    if (input.residentialWaterStain) {
      const stainPanes = Math.max(0, input.residentialWaterStainPanes)
      if (stainPanes > 0) {
        const stain = stainPanes * RESIDENTIAL_WATER_STAIN_PER_PANE
        lines.push({
          id: 'residential-water-stain',
          label: `Water stain removal (${stainPanes} panes)`,
          amount: stain,
          amountHigh: stain,
          note: `$${RESIDENTIAL_WATER_STAIN_PER_PANE}/pane`,
        })
      }
    }
    if (input.residentialPostConstruction) {
      let windowSubtotal = outside
      if (input.residentialInside) {
        windowSubtotal += panes * RESIDENTIAL_INSIDE_PER_PANE
      }
      const addOn = Math.round(windowSubtotal * RESIDENTIAL_POST_CONSTRUCTION_RATE)
      lines.push({
        id: 'residential-post-construction',
        label: 'Post construction cleaning',
        amount: addOn,
        amountHigh: addOn,
        note: `+${RESIDENTIAL_POST_CONSTRUCTION_RATE * 100}% of window total`,
      })
    }
  }

  if (input.services.screens) {
    const band = screenRepairQuote(input.screenCounts)
    if (band.min > 0 || band.max > 0) {
      lines.push({
        id: 'screens',
        label: 'Screen repairs',
        amount: band.min,
        amountHigh: band.max,
      })
    } else {
      lines.push({
        id: 'screens',
        label: 'Screen repairs',
        amount: 0,
        amountHigh: 0,
        note: 'Add quantities by screen size',
      })
    }
  }

  if (input.services.gutters) {
    const feet = Math.max(0, input.gutterLinearFeet)
    const cleaning = Math.round(feet * GUTTER_PER_FOOT)
    lines.push({
      id: 'gutters',
      label: `Gutter cleaning (${feet} ft)`,
      amount: cleaning,
      amountHigh: cleaning,
      note: `$${GUTTER_PER_FOOT}/ft`,
    })
    if (input.gutterWhitening) {
      const whitening = Math.round(feet * GUTTER_WHITENING_PER_FOOT)
      lines.push({
        id: 'gutters-whitening',
        label: `Gutter whitening (${feet} ft)`,
        amount: whitening,
        amountHigh: whitening,
        note: `+$${GUTTER_WHITENING_PER_FOOT}/ft`,
      })
    }
  }

  if (input.services['gutter-guards']) {
    const feet = Math.max(0, input.gutterGuardLinearFeet)
    const install = Math.round(feet * GUTTER_GUARD_PER_FOOT)
    lines.push({
      id: 'gutter-guards',
      label: `Gutter guard install (${feet} ft)`,
      amount: install,
      amountHigh: install,
      note: `$${GUTTER_GUARD_PER_FOOT}/ft`,
    })
  }

  if (input.services.solar) {
    const panels = Math.max(0, input.solarPanels)
    const wash = Math.round(panels * SOLAR_PER_PANEL)
    lines.push({
      id: 'solar',
      label: `Solar panel cleaning (${panels} panels)`,
      amount: wash,
      amountHigh: wash,
      note: `$${SOLAR_PER_PANEL}/panel`,
    })
  }

  if (input.services['holiday-lights']) {
    const feet = Math.max(0, input.holidayLightingLinearFeet)
    const lighting = Math.round(feet * HOLIDAY_LIGHT_PER_FOOT)
    lines.push({
      id: 'holiday-lights-trim',
      label: `Roofline, doors & windows (${feet} ft)`,
      amount: lighting,
      amountHigh: lighting,
      note: `$${HOLIDAY_LIGHT_PER_FOOT}/ft · materials & labor`,
    })
    lines.push({
      id: 'holiday-lights-landscape',
      label: 'Shrubs, trees & accent decor',
      amount: 0,
      amountHigh: 0,
      note: 'Quoted per project after walk-through · deposit required for supplies',
    })
  }

  const subtotal = lines.reduce((sum, line) => sum + line.amount, 0)
  const subtotalHigh = lines.reduce(
    (sum, line) => sum + (line.amountHigh ?? line.amount),
    0,
  )

  const frequencyRate =
    input.services.commercial &&
    !input.commercialPostConstruction &&
    input.serviceFrequency
      ? SERVICE_FREQUENCY_ADJUSTMENT[input.serviceFrequency]
      : 0
  let total = subtotal
  let totalHigh = subtotalHigh

  if (frequencyRate !== 0 && input.serviceFrequency && lines.length > 0) {
    const adjustment = Math.round(subtotal * frequencyRate)
    const adjustmentHigh = Math.round(subtotalHigh * frequencyRate)
    const percent = Math.round(Math.abs(frequencyRate) * 100)
    lines.push({
      id: 'service-frequency',
      label: `${serviceFrequencyLabels[input.serviceFrequency]} schedule`,
      amount: adjustment,
      amountHigh: adjustmentHigh !== adjustment ? adjustmentHigh : undefined,
      note: `${frequencyRate < 0 ? '−' : '+'}${percent}%`,
    })
    total = subtotal + adjustment
    totalHigh = subtotalHigh + adjustmentHigh
  }

  return {
    lines,
    subtotal,
    subtotalHigh,
    total,
    totalHigh: totalHigh !== total ? totalHigh : undefined,
  }
}

export function formatUsd(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(Math.round(value))
}

export function formatUsdRange(min: number, max?: number): string {
  if (max == null || max === min) {
    return formatUsd(min)
  }
  return `${formatUsd(min)} – ${formatUsd(max)}`
}

export function formatEstimateTotal(
  result: EstimateResult,
  hasService: boolean,
): string {
  if (!hasService) return '—'
  return formatUsdRange(result.total, result.totalHigh)
}

export function formatLineAmount(line: EstimateLine): string {
  return formatUsdRange(line.amount, line.amountHigh)
}

export const screenRepairTiers = screenRepairRates