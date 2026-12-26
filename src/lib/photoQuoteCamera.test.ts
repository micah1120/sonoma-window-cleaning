import { describe, expect, it } from 'vitest'

import {
  cameraLensZoom,
  isUltraWideCameraLabel,
  standardZoomValue,
  wideZoomValue,
} from '@/lib/photoQuoteCamera'

describe('photo quote camera lens', () => {
  it('uses the minimum zoom for a wide shot when the phone can go below 1x', () => {
    expect(wideZoomValue({ min: 0.5, max: 10 })).toBe(0.5)
    expect(cameraLensZoom('wide', { min: 0.5, max: 8 })).toBe(0.5)
    expect(cameraLensZoom('standard', { min: 0.5, max: 8 })).toBe(1)
  })

  it('does not treat a 1x-only camera as wide', () => {
    expect(wideZoomValue({ min: 1, max: 4 })).toBeNull()
    expect(standardZoomValue({ min: 1, max: 4 })).toBe(1)
  })

  it('recognizes ultra-wide camera labels', () => {
    expect(isUltraWideCameraLabel('Back Ultra Wide Camera')).toBe(true)
    expect(isUltraWideCameraLabel('Rückseitige Ultra-Weitwinkelkamera')).toBe(true)
    expect(isUltraWideCameraLabel('Back Camera')).toBe(false)
  })
})
