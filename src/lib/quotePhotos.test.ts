import { describe, expect, it } from 'vitest'

import {
  MAX_QUOTE_PHOTOS,
  frontQuotePhoto,
  parsePhotoAttachments,
  photosForSubmission,
} from '@/lib/quotePhotos'

const jpeg = 'data:image/jpeg;base64,/9j/4AAQ'

describe('quote photo attachments', () => {
  it('keeps jpeg photos and drops other files', () => {
    expect(
      parsePhotoAttachments([
        { slot: 'front', dataUrl: jpeg },
        { slot: 'left', dataUrl: 'data:image/png;base64,abc' },
        { slot: 'back', dataUrl: 'https://example.com/photo.jpg' },
      ]),
    ).toEqual([{ slot: 'front', dataUrl: jpeg }])
  })

  it('keeps at most 8 photos for a submission', () => {
    const photos = Array.from({ length: 10 }, (_, index) => ({
      slot: index === 0 ? 'front' : 'other',
      dataUrl: jpeg,
    }))
    expect(parsePhotoAttachments(photos)).toHaveLength(MAX_QUOTE_PHOTOS)
  })

  it('omits photos unless the customer opted in', () => {
    const photos = [{ slot: 'front', dataUrl: jpeg }]
    expect(photosForSubmission(false, photos)).toEqual([])
    expect(photosForSubmission(true, photos)).toEqual(photos)
  })

  it('uses the front photo as the job image', () => {
    expect(
      frontQuotePhoto([
        { slot: 'left', dataUrl: jpeg },
        { slot: 'front', dataUrl: jpeg },
      ])?.slot,
    ).toBe('front')
  })

  it('uses the first uploaded photo when there is no front photo', () => {
    expect(frontQuotePhoto([{ slot: 'other', dataUrl: jpeg }])?.slot).toBe('other')
  })
})
