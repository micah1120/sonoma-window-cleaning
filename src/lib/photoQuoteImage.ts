import type { PhotoPropertyKind } from '@/lib/photoQuote'

const MAX_EDGE_BY_KIND: Record<PhotoPropertyKind, number> = {
  home: 1280,
  storefront: 960,
}
const JPEG_QUALITY_BY_KIND: Record<PhotoPropertyKind, number> = {
  home: 0.72,
  storefront: 0.68,
}

function photoEncodeSettings(kind?: PhotoPropertyKind) {
  const key = kind ?? 'home'
  return {
    maxEdge: MAX_EDGE_BY_KIND[key],
    quality: JPEG_QUALITY_BY_KIND[key],
  }
}

export async function compressPhotoFile(
  file: Blob,
  kind?: PhotoPropertyKind,
): Promise<string> {
  const { maxEdge, quality } = photoEncodeSettings(kind)
  const bitmap = await loadBitmap(file)
  const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height))
  const width = Math.max(1, Math.round(bitmap.width * scale))
  const height = Math.max(1, Math.round(bitmap.height * scale))
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  if (!context) throw new Error('This browser could not prepare the photo.')
  context.drawImage(bitmap, 0, 0, width, height)
  if ('close' in bitmap && typeof bitmap.close === 'function') bitmap.close()
  const dataUrl = canvas.toDataURL('image/jpeg', quality)
  if (!dataUrl.startsWith('data:image/jpeg')) {
    throw new Error('The photo could not be converted for analysis.')
  }
  return dataUrl
}

export function captureVideoFrame(
  video: HTMLVideoElement,
  kind?: PhotoPropertyKind,
): string {
  const { maxEdge, quality } = photoEncodeSettings(kind)
  const width = video.videoWidth
  const height = video.videoHeight
  if (!width || !height) throw new Error('The camera is still starting. Try again in a moment.')
  const scale = Math.min(1, maxEdge / Math.max(width, height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(width * scale))
  canvas.height = Math.max(1, Math.round(height * scale))
  const context = canvas.getContext('2d')
  if (!context) throw new Error('This browser could not capture the photo.')
  context.drawImage(video, 0, 0, canvas.width, canvas.height)
  return canvas.toDataURL('image/jpeg', quality)
}

async function loadBitmap(file: Blob): Promise<ImageBitmap | HTMLImageElement> {
  if (typeof createImageBitmap === 'function') {
    try {
      return await createImageBitmap(file)
    } catch {
      // Fall through to an HTML image for formats the bitmap decoder rejects.
    }
  }
  const url = URL.createObjectURL(file)
  try {
    const image = new Image()
    image.src = url
    await image.decode()
    return image
  } finally {
    URL.revokeObjectURL(url)
  }
}
