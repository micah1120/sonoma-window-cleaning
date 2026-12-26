import { describe, expect, it } from 'vitest'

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
})
