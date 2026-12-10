import { describe, expect, it } from 'vitest'

import {
  COMMERCIAL_INSIDE_PER_PANE,
  COMMERCIAL_PER_PANE,
  COMMERCIAL_POST_CONSTRUCTION_MULTIPLIER,
  RESIDENTIAL_INSIDE_PER_PANE,
  RESIDENTIAL_OUTSIDE_PER_PANE,
  RESIDENTIAL_WATER_STAIN_PER_PANE,
  RESIDENTIAL_POST_CONSTRUCTION_RATE,
  computeEstimate,
  defaultEstimateInput,
  emptyScreenRepairCounts,
  resetEstimateInput,
  selectEstimateService,
} from '@/lib/estimatePricing'

describe('estimate input helpers', () => {
  it('selects a single service at a time', () => {
    const next = selectEstimateService(defaultEstimateInput, 'commercial')
    expect(next.services).toEqual({
      commercial: true,
      residential: false,
      screens: false,
      gutters: false,
      'gutter-guards': false,
      solar: false,
      'holiday-lights': false,
    })
  })

  it('resets quote to defaults', () => {
    const dirty = selectEstimateService(
      {
        ...defaultEstimateInput,
        commercialPanes: 40,
        residentialPanes: 80,
      },
      'screens',
    )
    const reset = resetEstimateInput()
    expect(reset).toEqual(defaultEstimateInput)
    expect(reset).not.toEqual(dirty)
  })
})

describe('computeEstimate', () => {
  it('charges commercial panes at $3 for the count entered', () => {
    const belowMin = computeEstimate({
      ...defaultEstimateInput,
      services: {
        commercial: true,
        residential: false,
        screens: false,
        gutters: false,
      'gutter-guards': false,
      solar: false,
      'holiday-lights': false,
      },
      commercialPanes: 3,
    })
    expect(belowMin.lines[0]?.amount).toBe(3 * COMMERCIAL_PER_PANE)

    const above = computeEstimate({
      ...defaultEstimateInput,
      services: {
        commercial: true,
        residential: false,
        screens: false,
        gutters: false,
      'gutter-guards': false,
      solar: false,
      'holiday-lights': false,
      },
      commercialPanes: 25,
    })
    expect(above.lines[0]?.amount).toBe(25 * COMMERCIAL_PER_PANE)
  })

  it('keeps outside pricing and adds inside on top', () => {
    const result = computeEstimate({
      ...defaultEstimateInput,
      services: {
        commercial: true,
        residential: false,
        screens: false,
        gutters: false,
      'gutter-guards': false,
      solar: false,
      'holiday-lights': false,
      },
      commercialPanes: 10,
      commercialSide: 'in',
    })
    const outside = 10 * COMMERCIAL_PER_PANE
    expect(result.lines[0]?.amount).toBe(outside)
    expect(result.lines[1]?.amount).toBe(10 * COMMERCIAL_INSIDE_PER_PANE)
    expect(result.total).toBe(outside + 10 * COMMERCIAL_INSIDE_PER_PANE)
  })

  it('adds post construction cleaning at outside rate plus 50%', () => {
    const result = computeEstimate({
      ...defaultEstimateInput,
      services: {
        commercial: true,
        residential: false,
        screens: false,
        gutters: false,
      'gutter-guards': false,
      solar: false,
      'holiday-lights': false,
      },
      commercialPanes: 10,
      commercialSide: 'in',
      commercialPostConstruction: true,
    })
    const outside = 10 * COMMERCIAL_PER_PANE
    const inside = 10 * COMMERCIAL_INSIDE_PER_PANE
    const postConstruction = Math.round(
      outside * COMMERCIAL_POST_CONSTRUCTION_MULTIPLIER,
    )
    expect(result.lines).toHaveLength(3)
    expect(result.lines[2]?.amount).toBe(postConstruction)
    expect(result.total).toBe(outside + inside + postConstruction)
  })

  it('starts a commercial quote on outside pricing', () => {
    const next = selectEstimateService(
      {
        ...defaultEstimateInput,
        commercialSide: 'in',
        services: {
          commercial: false,
          residential: true,
          screens: false,
          gutters: false,
          'gutter-guards': false,
          solar: false,
      'holiday-lights': false,
        },
      },
      'commercial',
    )
    expect(next.commercialSide).toBe('out')
  })

  it('quotes residential panes at outside and inside rates', () => {
    const result = computeEstimate({
      ...defaultEstimateInput,
      services: {
        commercial: false,
        residential: true,
        screens: false,
        gutters: false,
      'gutter-guards': false,
      solar: false,
      'holiday-lights': false,
      },
      residentialPanes: 5,
    })
    expect(result.lines[0]?.amount).toBe(5 * RESIDENTIAL_OUTSIDE_PER_PANE)

    const atMin = computeEstimate({
      ...defaultEstimateInput,
      services: {
        commercial: false,
        residential: true,
        screens: false,
        gutters: false,
      'gutter-guards': false,
      solar: false,
      'holiday-lights': false,
      },
      residentialPanes: 10,
    })
    expect(atMin.lines[0]?.amount).toBe(10 * RESIDENTIAL_OUTSIDE_PER_PANE)

    const multiPane = computeEstimate({
      ...defaultEstimateInput,
      services: {
        commercial: false,
        residential: true,
        screens: false,
        gutters: false,
      'gutter-guards': false,
      solar: false,
      'holiday-lights': false,
      },
      residentialPanes: 20,
    })
    expect(multiPane.lines[0]?.amount).toBe(20 * RESIDENTIAL_OUTSIDE_PER_PANE)

    const withInside = computeEstimate({
      ...defaultEstimateInput,
      services: {
        commercial: false,
        residential: true,
        screens: false,
        gutters: false,
      'gutter-guards': false,
      solar: false,
      'holiday-lights': false,
      },
      residentialPanes: 20,
      residentialInside: true,
    })
    expect(withInside.total).toBe(
      20 * RESIDENTIAL_OUTSIDE_PER_PANE + 20 * RESIDENTIAL_INSIDE_PER_PANE,
    )
  })

  it('adds residential post construction at 50% of the window total', () => {
    const outsideOnly = computeEstimate({
      ...defaultEstimateInput,
      services: {
        commercial: false,
        residential: true,
        screens: false,
        gutters: false,
      'gutter-guards': false,
      solar: false,
      'holiday-lights': false,
      },
      residentialPanes: 10,
      residentialPostConstruction: true,
    })
    expect(outsideOnly.total).toBe(
      10 * RESIDENTIAL_OUTSIDE_PER_PANE +
        Math.round(10 * RESIDENTIAL_OUTSIDE_PER_PANE * RESIDENTIAL_POST_CONSTRUCTION_RATE),
    )

    const withInside = computeEstimate({
      ...defaultEstimateInput,
      services: {
        commercial: false,
        residential: true,
        screens: false,
        gutters: false,
      'gutter-guards': false,
      solar: false,
      'holiday-lights': false,
      },
      residentialPanes: 10,
      residentialInside: true,
      residentialPostConstruction: true,
    })
    const windowTotal =
      10 * RESIDENTIAL_OUTSIDE_PER_PANE + 10 * RESIDENTIAL_INSIDE_PER_PANE
    expect(withInside.total).toBe(
      windowTotal + Math.round(windowTotal * RESIDENTIAL_POST_CONSTRUCTION_RATE),
    )
  })

  it('adds residential water stain at $10 per pane when enabled', () => {
    const result = computeEstimate({
      ...defaultEstimateInput,
      services: {
        commercial: false,
        residential: true,
        screens: false,
        gutters: false,
      'gutter-guards': false,
      solar: false,
      'holiday-lights': false,
      },
      residentialPanes: 4,
      residentialWaterStain: true,
      residentialWaterStainPanes: 3,
    })
    expect(result.lines.find((line) => line.id === 'residential-water-stain')?.amount).toBe(
      3 * RESIDENTIAL_WATER_STAIN_PER_PANE,
    )
    expect(result.total).toBe(
      4 * RESIDENTIAL_OUTSIDE_PER_PANE + 3 * RESIDENTIAL_WATER_STAIN_PER_PANE,
    )
  })

  it('resets residential inside when switching onto residential', () => {
    const next = selectEstimateService(
      {
        ...defaultEstimateInput,
        residentialInside: true,
        services: {
          commercial: false,
          residential: false,
          screens: false,
          gutters: false,
          'gutter-guards': false,
          solar: false,
      'holiday-lights': false,
        },
      },
      'residential',
    )
    expect(next.residentialInside).toBe(false)
  })

  it('quotes gutters by the linear feet entered', () => {
    const atMin = computeEstimate({
      ...defaultEstimateInput,
      services: {
        commercial: false,
        residential: false,
        screens: false,
        gutters: true,
        'gutter-guards': false,
        solar: false,
      'holiday-lights': false,
      },
      gutterLinearFeet: 60,
    })
    expect(atMin.total).toBe(60 * 1.5)

    const above = computeEstimate({
      ...defaultEstimateInput,
      services: {
        commercial: false,
        residential: false,
        screens: false,
        gutters: true,
        'gutter-guards': false,
        solar: false,
      'holiday-lights': false,
      },
      gutterLinearFeet: 140,
    })
    expect(above.total).toBe(210)
  })

  it('quotes gutter guards by the linear feet entered', () => {
    const atMin = computeEstimate({
      ...defaultEstimateInput,
      services: {
        commercial: false,
        residential: false,
        screens: false,
        gutters: false,
        'gutter-guards': true,
        solar: false,
      'holiday-lights': false,
      },
      gutterGuardLinearFeet: 40,
    })
    expect(atMin.total).toBe(40 * 9)

    const above = computeEstimate({
      ...defaultEstimateInput,
      services: {
        commercial: false,
        residential: false,
        screens: false,
        gutters: false,
        'gutter-guards': true,
        solar: false,
      'holiday-lights': false,
      },
      gutterGuardLinearFeet: 150,
    })
    expect(above.total).toBe(150 * 9)
  })

  it('quotes solar panels by the count entered', () => {
    const atMin = computeEstimate({
      ...defaultEstimateInput,
      services: {
        commercial: false,
        residential: false,
        screens: false,
        gutters: false,
        'gutter-guards': false,
        solar: true,
        'holiday-lights': false,
      },
      solarPanels: 3,
    })
    expect(atMin.total).toBe(3 * 12)

    const above = computeEstimate({
      ...defaultEstimateInput,
      services: {
        commercial: false,
        residential: false,
        screens: false,
        gutters: false,
        'gutter-guards': false,
        solar: true,
        'holiday-lights': false,
      },
      solarPanels: 20,
    })
    expect(above.total).toBe(20 * 12)
  })

  it('quotes holiday lighting trim at $12 per foot entered', () => {
    const atMin = computeEstimate({
      ...defaultEstimateInput,
      services: {
        commercial: false,
        residential: false,
        screens: false,
        gutters: false,
        'gutter-guards': false,
        solar: false,
        'holiday-lights': true,
      },
      holidayLightingLinearFeet: 20,
    })
    expect(atMin.total).toBe(20 * 12)

    const above = computeEstimate({
      ...defaultEstimateInput,
      services: {
        commercial: false,
        residential: false,
        screens: false,
        gutters: false,
        'gutter-guards': false,
        solar: false,
        'holiday-lights': true,
      },
      holidayLightingLinearFeet: 150,
    })
    expect(above.total).toBe(150 * 12)
  })

  it('adds gutter whitening at an extra rate per foot', () => {
    const result = computeEstimate({
      ...defaultEstimateInput,
      services: {
        commercial: false,
        residential: false,
        screens: false,
        gutters: true,
        'gutter-guards': false,
        solar: false,
      'holiday-lights': false,
      },
      gutterLinearFeet: 120,
      gutterWhitening: true,
    })
    expect(result.lines).toHaveLength(2)
    expect(result.total).toBe(120 * 1.5 + 120 * 1.5)
  })

  it('skips frequency surcharges when post construction is selected', () => {
    const result = computeEstimate({
      ...defaultEstimateInput,
      services: {
        commercial: true,
        residential: false,
        screens: false,
        gutters: false,
      'gutter-guards': false,
      solar: false,
      'holiday-lights': false,
      },
      commercialPanes: 10,
      commercialPostConstruction: true,
      serviceFrequency: 'monthly',
    })
    expect(result.lines.some((line) => line.id === 'service-frequency')).toBe(
      false,
    )
  })

  it('applies frequency surcharges on commercial quotes only', () => {
    const commercial = {
      ...defaultEstimateInput,
      services: {
        commercial: true,
        residential: false,
        screens: false,
        gutters: false,
      'gutter-guards': false,
      solar: false,
      'holiday-lights': false,
      },
      commercialPanes: 10,
    }

    const bimonthly = computeEstimate({
      ...commercial,
      serviceFrequency: 'bimonthly',
    })
    expect(bimonthly.total).toBe(10 * COMMERCIAL_PER_PANE)

    const monthly = computeEstimate({ ...commercial, serviceFrequency: 'monthly' })
    expect(monthly.total).toBe(30 + 3)

    const quarterly = computeEstimate({
      ...commercial,
      serviceFrequency: 'quarterly',
    })
    expect(quarterly.total).toBe(30 + 9)

    const residential = computeEstimate({
      ...defaultEstimateInput,
      services: {
        commercial: false,
        residential: true,
        screens: false,
        gutters: false,
      'gutter-guards': false,
      solar: false,
      'holiday-lights': false,
      },
      residentialPanes: 10,
      serviceFrequency: 'monthly',
    })
    expect(residential.total).toBe(10 * RESIDENTIAL_OUTSIDE_PER_PANE)
  })

  it('sums screen repair tiers by size', () => {
    const result = computeEstimate({
      ...defaultEstimateInput,
      services: {
        commercial: false,
        residential: false,
        screens: true,
        gutters: false,
      'gutter-guards': false,
      solar: false,
      'holiday-lights': false,
      },
      screenCounts: { ...emptyScreenRepairCounts(), md: 2, door36: 1 },
    })
    expect(result.lines[0]?.amount).toBe(35 * 2 + 130)
    expect(result.lines[0]?.amountHigh).toBe(45 * 2 + 130)
  })
})