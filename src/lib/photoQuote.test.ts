import { describe, expect, it } from 'vitest'

import {
  aggregatePhotoAnalyses,
  dedupeRibbonStorefrontBands,
  extractJsonObject,
  obstructionNotice,
  parsePhotoAnalysisText,
  parsePhotoSideAnalysis,
  parsePhotoWindowTypes,
  photoQuoteComment,
  photoSlotsFor,
  windowTypeSummary,
} from '@/lib/photoQuote'
import { photoQuoteBillableCount, seedPhotoEstimate } from '@/lib/photoQuoteEstimate'

describe('photo quote analysis parsing', () => {
  it('reads JSON even when the model wraps it in a fence', () => {
    const parsed = parsePhotoAnalysisText(
      '```json\n{"windowCount":4,"paneCount":8,"stories":2,"twoStoryWindows":true,"obstructions":[{"kind":"bush","detail":"Hedge across lower glass","windowsAffected":2}],"notes":"Front elevation"}\n```',
      'front',
    )
    expect(parsed.windowCount).toBe(4)
    expect(parsed.paneCount).toBe(8)
    expect(parsed.stories).toBe(2)
    expect(parsed.obstructions[0]?.kind).toBe('bush')
    expect(parsed.windowTypes).toEqual([])
  })

  it('classifies French panes, bay, and garden windows', () => {
    const parsed = parsePhotoSideAnalysis(
      {
        windowCount: 4,
        paneCount: 28,
        windowTypes: [
          { kind: 'French panes', windowCount: 2, paneCount: 20 },
          { kind: 'bay window', windowCount: 1, paneCount: 6 },
          { kind: 'garden', windowCount: 1, paneCount: 5 },
        ],
      },
      'front',
    )
    expect(parsed.windowTypes.map((item) => item.kind)).toEqual(['french', 'bay', 'garden'])
    expect(parsed.windowTypes[0]).toEqual({ kind: 'french', windowCount: 2, paneCount: 2 })
    expect(parsed.paneCount).toBe(13)
    expect(parsed.looksFrench).toBe(true)
    expect(parsed.frenchPaneNotice).toContain('further evaluation')
    expect(windowTypeSummary(parsed.windowTypes)).toContain('French panes')
    expect(windowTypeSummary(parsed.windowTypes)).toContain('Bay')
    expect(windowTypeSummary(parsed.windowTypes)).toContain('Garden')
  })

  it('counts French-looking windows as one whole pane and flags further evaluation', () => {
    const parsed = parsePhotoSideAnalysis(
      {
        windowCount: 2,
        paneCount: 20,
        looksFrench: true,
        windowTypes: [{ kind: 'french', windowCount: 2, paneCount: 20 }],
        notes: 'Small squares on the glass',
      },
      'front',
    )
    expect(parsed.windowTypes).toEqual([{ kind: 'french', windowCount: 2, paneCount: 2 }])
    expect(parsed.paneCount).toBe(2)
    expect(parsed.looksFrench).toBe(true)
    expect(parsed.frenchPaneNotice).toContain('price may be more')
  })

  it('never lets pane count fall below window count', () => {
    const parsed = parsePhotoSideAnalysis({ windowCount: 6, paneCount: 2 }, 'left')
    expect(parsed.paneCount).toBe(6)
  })

  it('counts a two-pane double-hung or slider as 2 panes', () => {
    const doubleHung = parsePhotoSideAnalysis(
      {
        windowCount: 1,
        paneCount: 1,
        openings: [
          { role: 'window', kind: 'double-hung', row: 'main', x: 0.2, y: 0.2, w: 0.3, h: 0.5, panes: 1 },
        ],
      },
      'front',
    )
    expect(doubleHung.paneCount).toBe(2)

    const slider = parsePhotoSideAnalysis(
      {
        windowCount: 1,
        paneCount: 2,
        openings: [
          { role: 'window', kind: 'slider', row: 'main', x: 0.2, y: 0.2, w: 0.4, h: 0.4, panes: 2 },
        ],
      },
      'other',
    )
    expect(slider.paneCount).toBe(2)

    const withoutBox = parsePhotoSideAnalysis(
      {
        windowCount: 1,
        paneCount: 2,
        openings: [{ role: 'window', kind: 'double-hung', row: 'main', panes: 2 }],
      },
      'front',
    )
    expect(withoutBox.paneCount).toBe(2)
  })

  it('ignores blinds as obstructions', () => {
    const parsed = parsePhotoSideAnalysis(
      {
        windowCount: 1,
        paneCount: 2,
        obstructions: [
          { kind: 'other', detail: 'Horizontal blinds across the glass', windowsAffected: 1 },
          { kind: 'bush', detail: 'Hedge at the sill', windowsAffected: 1 },
        ],
      },
      'front',
    )
    expect(parsed.obstructions).toEqual([
      { kind: 'bush', detail: 'Hedge at the sill', windowsAffected: 1 },
    ])
  })

  it('extracts the first JSON object from mixed text', () => {
    expect(extractJsonObject('Here you go {"windowCount":1} thanks')).toEqual({
      windowCount: 1,
    })
  })
})

describe('photo quote slots', () => {
  it('keeps one photo for front, sides, and back, and allows several Other photos', () => {
    for (const kind of ['home', 'storefront'] as const) {
      const slots = photoSlotsFor(kind)
      expect(slots.filter((slot) => slot.id !== 'other').every((slot) => !slot.allowMultiple)).toBe(
        true,
      )
      expect(slots.find((slot) => slot.id === 'other')?.allowMultiple).toBe(true)
      expect(slots.every((slot) => !slot.required)).toBe(true)
    }
  })
})

describe('photo quote totals', () => {
  it('adds windows across sides and flags two-story glass', () => {
    const summary = aggregatePhotoAnalyses('home', [
      parsePhotoSideAnalysis(
        { windowCount: 5, paneCount: 10, stories: 2, twoStoryWindows: true },
        'front',
      ),
      parsePhotoSideAnalysis({ windowCount: 3, paneCount: 4, stories: 1 }, 'back'),
    ])
    expect(summary.windowCount).toBe(8)
    expect(summary.paneCount).toBe(14)
    expect(summary.stories).toBe(2)
    expect(summary.frontWindowCount).toBe(5)
    expect(summary.stories).toBe(2)
  })

  it('merges window types across sides', () => {
    const summary = aggregatePhotoAnalyses('home', [
      parsePhotoSideAnalysis(
        {
          windowCount: 3,
          paneCount: 16,
          windowTypes: [
            { kind: 'french', windowCount: 2, paneCount: 12 },
            { kind: 'bay', windowCount: 1, paneCount: 4 },
          ],
        },
        'front',
      ),
      parsePhotoSideAnalysis(
        {
          windowCount: 2,
          paneCount: 8,
          windowTypes: [{ kind: 'garden window', windowCount: 2, paneCount: 8 }],
        },
        'back',
      ),
    ])
    expect(summary.windowTypes).toEqual([
      { kind: 'french', windowCount: 2, paneCount: 2 },
      { kind: 'bay', windowCount: 1, paneCount: 4 },
      { kind: 'garden', windowCount: 2, paneCount: 8 },
    ])
    expect(summary.paneCount).toBe(14)
    expect(photoQuoteComment(summary)).toContain('14 panes')
    expect(photoQuoteComment(summary)).toContain('further evaluation')
    expect(parsePhotoWindowTypes([{ type: 'bow', count: 1, paneCount: 5 }])[0]?.kind).toBe('bay')
  })

  it('writes an in-person price notice when glass is blocked', () => {
    const notice = obstructionNotice([
      { kind: 'tree', detail: 'Oak covering the bay window', windowsAffected: 1 },
    ])
    expect(notice).toContain('This is a quote')
    expect(notice).toContain('price may vary in person')
  })

  it('seeds residential window counts from a home photo quote', () => {
    const input = seedPhotoEstimate('home', 22)
    expect(input.services.residential).toBe(true)
    expect(input.residentialPanes).toBe(22)
    expect(input.services.commercial).toBe(false)
    expect(photoQuoteBillableCount('home', { windowCount: 6, paneCount: 31 })).toBe(31)
  })

  it('seeds commercial pane counts from a storefront photo quote', () => {
    const input = seedPhotoEstimate('storefront', 18)
    expect(input.services.commercial).toBe(true)
    expect(input.commercialPanes).toBe(18)
  })

  it('includes obstruction notes in the work order comment', () => {
    const summary = aggregatePhotoAnalyses('storefront', [
      parsePhotoSideAnalysis(
        {
          windowCount: 6,
          paneCount: 6,
          stories: 1,
          obstructions: [{ kind: 'structure', detail: 'Awning over entry glass', windowsAffected: 2 }],
        },
        'front',
      ),
    ])
    expect(photoQuoteComment(summary)).toContain('Awning over entry glass')
    expect(photoQuoteComment(summary)).toContain('6 panes')
  })

  it('does not double-count a one-story storefront ribbon listed in upper and main rows', () => {
    const ribbonPairs = Array.from({ length: 9 }, () => ({
      upper: { role: 'window' as const, kind: 'storefront' as const, row: 'upper' as const, x: 0, y: 0.04, w: 0.1, h: 0.2, panes: 1, blocked: false },
      main: { role: 'window' as const, kind: 'storefront' as const, row: 'main' as const, x: 0, y: 0.28, w: 0.1, h: 0.6, panes: 1, blocked: false },
    }))
    const duplicated = ribbonPairs.flatMap((pair) => [pair.upper, pair.main])
    const parsed = parsePhotoSideAnalysis(
      {
        windowCount: 18,
        paneCount: 18,
        stories: 1,
        openings: duplicated,
      },
      'front',
    )
    expect(parsed.paneCount).toBe(9)
    expect(dedupeRibbonStorefrontBands(duplicated, 1, false)).toHaveLength(9)
  })

  it('counts transoms, flanking windows, and double-door glass as one survey', () => {
    const parsed = parsePhotoSideAnalysis(
      {
        windowCount: 4,
        paneCount: 4,
        stories: 1,
        windowTypes: [
          { kind: 'storefront', windowCount: 2, paneCount: 2 },
          { kind: 'entry', windowCount: 2, paneCount: 2 },
        ],
        openings: [
          { role: 'window', kind: 'transom', row: 'upper', x: 0.04, y: 0.04, w: 0.28, h: 0.16, panes: 1 },
          { role: 'window', kind: 'transom', row: 'upper', x: 0.36, y: 0.04, w: 0.28, h: 0.16, panes: 1 },
          { role: 'window', kind: 'transom', row: 'upper', x: 0.68, y: 0.04, w: 0.28, h: 0.16, panes: 1 },
          { role: 'window', kind: 'storefront', row: 'main', x: 0.04, y: 0.28, w: 0.28, h: 0.64, panes: 1 },
          { role: 'door', kind: 'entry', row: 'main', x: 0.36, y: 0.28, w: 0.28, h: 0.68, panes: 2 },
          { role: 'window', kind: 'storefront', row: 'main', x: 0.68, y: 0.28, w: 0.28, h: 0.64, panes: 1 },
        ],
      },
      'front',
    )
    expect(parsed.windowCount).toBe(7)
    expect(parsed.paneCount).toBe(7)
    expect(parsed.windowTypes).toEqual([
      { kind: 'storefront', windowCount: 2, paneCount: 2 },
      { kind: 'entry', windowCount: 2, paneCount: 2 },
      { kind: 'transom', windowCount: 3, paneCount: 3 },
    ])
    const summary = aggregatePhotoAnalyses('storefront', [parsed])
    expect(summary.windowCount).toBe(7)
    expect(summary.paneCount).toBe(7)
    expect(photoQuoteBillableCount('storefront', summary)).toBe(7)
    expect(seedPhotoEstimate('storefront', 7).commercialPanes).toBe(7)
    expect(photoQuoteComment(summary)).toContain('7 panes')
  })
})
