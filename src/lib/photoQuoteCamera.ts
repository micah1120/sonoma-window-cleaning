export type CameraLens = 'wide' | 'standard'

type ZoomRange = {
  min: number
  max: number
}

type CameraTrackCapabilities = MediaTrackCapabilities & {
  zoom?: ZoomRange
}

type CameraTrackConstraintSet = MediaTrackConstraintSet & {
  zoom?: number
}

export function wideZoomValue(zoom?: ZoomRange | null) {
  if (!zoom || !Number.isFinite(zoom.min)) return null
  return zoom.min < 0.95 ? zoom.min : null
}

export function standardZoomValue(zoom?: ZoomRange | null) {
  if (!zoom || !Number.isFinite(zoom.min) || !Number.isFinite(zoom.max)) return null
  const target = 1
  if (target < zoom.min) return zoom.min
  if (target > zoom.max) return zoom.max
  return target
}

export function isUltraWideCameraLabel(label: string) {
  return /ultra[\s-]?wide|ultrawide|ultra[\s-]?weit|0[.,]5\s*x|gran angular/i.test(label)
}

export function cameraLensZoom(lens: CameraLens, zoom?: ZoomRange | null) {
  return lens === 'wide' ? wideZoomValue(zoom) : standardZoomValue(zoom)
}

export async function openCameraStream(lens: CameraLens = 'wide') {
  const stream = await requestEnvironmentStream()
  const applied = await applyCameraLens(stream, lens)
  if (lens === 'wide' && !applied.wide) {
    const ultraWide = await openUltraWideStream()
    if (ultraWide) {
      stopStream(stream)
      await applyCameraLens(ultraWide, 'wide')
      return ultraWide
    }
  }
  return stream
}

export async function applyCameraLens(stream: MediaStream, lens: CameraLens) {
  const track = stream.getVideoTracks()[0]
  if (!track) return { wide: false }
  const zoom = readZoomCapability(track)
  const wide = wideZoomValue(zoom) != null || (await hasUltraWideCamera())
  const target = cameraLensZoom(lens, zoom)
  if (target != null) {
    try {
      await track.applyConstraints({
        advanced: [{ zoom: target } as CameraTrackConstraintSet],
      })
    } catch {
      // Some phones expose zoom and then reject the change. Keep the stream.
    }
  }
  return { wide }
}

export function readZoomCapability(track: MediaStreamTrack): ZoomRange | null {
  const capabilities = track.getCapabilities?.() as CameraTrackCapabilities | undefined
  const zoom = capabilities?.zoom
  if (!zoom || !Number.isFinite(zoom.min) || !Number.isFinite(zoom.max)) return null
  return { min: zoom.min, max: zoom.max }
}

async function requestEnvironmentStream() {
  const attempts: MediaStreamConstraints[] = [
    { audio: false, video: { facingMode: { ideal: 'environment' } } },
    { audio: false, video: true },
  ]
  let lastError: unknown
  for (const constraints of attempts) {
    try {
      return await navigator.mediaDevices.getUserMedia(constraints)
    } catch (error) {
      lastError = error
    }
  }
  throw lastError
}

async function openUltraWideStream() {
  if (!navigator.mediaDevices?.enumerateDevices) return null
  const devices = await navigator.mediaDevices.enumerateDevices()
  const ultraWide = devices.find(
    (device) => device.kind === 'videoinput' && isUltraWideCameraLabel(device.label),
  )
  if (!ultraWide?.deviceId) return null
  try {
    return await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: { deviceId: { exact: ultraWide.deviceId } },
    })
  } catch {
    return null
  }
}

async function hasUltraWideCamera() {
  if (!navigator.mediaDevices?.enumerateDevices) return false
  const devices = await navigator.mediaDevices.enumerateDevices()
  return devices.some(
    (device) => device.kind === 'videoinput' && isUltraWideCameraLabel(device.label),
  )
}

function stopStream(stream: MediaStream) {
  stream.getTracks().forEach((track) => track.stop())
}
