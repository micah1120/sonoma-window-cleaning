import { describe, expect, it } from 'vitest'

import { siteConfig } from '@/config/site'

describe('siteConfig', () => {
  it('has a non-empty site name', () => {
    expect(siteConfig.name.length).toBeGreaterThan(0)
  })

  it('lists primary services', () => {
    expect(siteConfig.services.map((service) => service.id)).toEqual([
      'commercial',
      'residential',
      'screens',
      'gutters',
      'gutter-guards',
      'solar',
      'holiday-lights',
    ])
  })

  it('includes the founding year', () => {
    expect(siteConfig.established).toBe(1977)
  })
})