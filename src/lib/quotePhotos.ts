export type QuotePhotoAttachment = {
  slot: string
  dataUrl: string
}

export const MAX_QUOTE_PHOTOS = 8
export const MAX_QUOTE_PHOTO_CHARS = 900_000
export const MAX_QUOTE_PHOTOS_TOTAL_CHARS = 3_600_000

const slotLabels: Record<string, string> = {
  front: 'Front',
  left: 'Left side',
  right: 'Right side',
  back: 'Back',
  other: 'Other',
}

export function photoSlotLabel(slot: string) {
  return slotLabels[slot] ?? 'Photo'
}

export function isQuotePhotoDataUrl(value: unknown): value is string {
  return typeof value === 'string' && value.startsWith('data:image/jpeg;base64,')
}

export function parsePhotoAttachments(value: unknown): QuotePhotoAttachment[] {
  if (!Array.isArray(value)) return []
  const photos: QuotePhotoAttachment[] = []
  let total = 0
  for (const item of value) {
    if (photos.length >= MAX_QUOTE_PHOTOS) break
    if (!item || typeof item !== 'object') continue
    const row = item as Record<string, unknown>
    if (!isQuotePhotoDataUrl(row.dataUrl)) continue
    if (row.dataUrl.length > MAX_QUOTE_PHOTO_CHARS) continue
    if (total + row.dataUrl.length > MAX_QUOTE_PHOTOS_TOTAL_CHARS) break
    photos.push({
      slot: typeof row.slot === 'string' ? row.slot.slice(0, 24) : 'other',
      dataUrl: row.dataUrl,
    })
    total += row.dataUrl.length
  }
  return photos
}

export function photosForSubmission(
  includePhotos: boolean | undefined,
  photos: QuotePhotoAttachment[] | undefined,
) {
  return includePhotos ? parsePhotoAttachments(photos) : []
}

export function frontQuotePhoto(photos: QuotePhotoAttachment[] | undefined) {
  const parsed = parsePhotoAttachments(photos)
  return parsed.find((photo) => photo.slot === 'front') ?? parsed[0] ?? null
}
