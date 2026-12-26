import { afterEach, describe, expect, it, vi } from 'vitest'

import { analyzePhotoQuote } from './analyzePhotoQuote.ts'

describe('analyzePhotoQuote', () => {
  it('rejects a missing photo', async () => {
    const result = await analyzePhotoQuote(
      { propertyKind: 'home', slot: 'front' },
      { apiKey: 'test-key' },
    )
    expect(result.status).toBe(400)
    expect(result.body.ok).toBe(false)
  })

  it('asks for a server key before calling vision', async () => {
    const result = await analyzePhotoQuote(
      {
        propertyKind: 'storefront',
        slot: 'front',
        image: 'data:image/jpeg;base64,abc',
      },
      {},
    )
    expect(result.status).toBe(503)
    expect(result.body.message).toContain('pane count')
  })

  it('asks vision for a fast high-detail pane survey', async () => {
    const fetchMock = vi.fn(async () => ({
      ok: true,
      json: async () => ({
        output_text: JSON.stringify({
          windowCount: 2,
          paneCount: 2,
          stories: 1,
          twoStoryWindows: false,
          looksFrench: false,
          openings: [
            { role: 'window', kind: 'double-hung', row: 'main', panes: 2, blocked: false },
          ],
          obstructions: [],
          notes: 'One double-hung',
        }),
      }),
    }))
    vi.stubGlobal('fetch', fetchMock)

    const result = await analyzePhotoQuote(
      {
        propertyKind: 'home',
        slot: 'front',
        image: 'data:image/jpeg;base64,abc',
      },
      { apiKey: 'test-key' },
    )

    expect(result.status).toBe(200)
    expect(result.body.analysis?.paneCount).toBe(2)
    const request = fetchMock.mock.calls[0]?.[1] as { body?: string }
    const payload = JSON.parse(request.body ?? '{}') as {
      reasoning?: { effort?: string }
      text?: { format?: { type?: string } }
      input?: { content?: { detail?: string }[] }[]
    }
    expect(payload.reasoning).toEqual({ effort: 'low' })
    expect(payload.text?.format?.type).toBe('json_schema')
    expect(payload.input?.[0]?.content?.[0]?.detail).toBe('high')
  })
})

afterEach(() => {
  vi.unstubAllGlobals()
})
