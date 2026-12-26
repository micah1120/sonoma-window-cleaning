import { useEffect, useMemo, useRef, useState, type DragEvent } from 'react'
import { Camera, ImagePlus } from 'lucide-react'

import { EstimateQuoteFields } from '@/components/home/EstimateQuoteFields'
import { PhotoIncludeChoice } from '@/components/home/PhotoIncludeChoice'
import { serviceWindowIcons } from '@/config/window-icons'
import {
  aggregatePhotoAnalyses,
  photoQuoteComment,
  photoSlotsFor,
  serviceIdForProperty,
  type PhotoPropertyKind,
  type PhotoQuoteSummary,
  type PhotoSideAnalysis,
  type PhotoSlotId,
} from '@/lib/photoQuote'
import { photoQuoteBillableCount, seedPhotoEstimate } from '@/lib/photoQuoteEstimate'
import {
  frontQuotePhoto,
  MAX_QUOTE_PHOTOS,
  parsePhotoAttachments,
  photoSlotLabel,
} from '@/lib/quotePhotos'
import {
  applyCameraLens,
  openCameraStream,
  type CameraLens,
} from '@/lib/photoQuoteCamera'
import { captureVideoFrame, compressPhotoFile } from '@/lib/photoQuoteImage'
import {
  computeEstimate,
  formatEstimateTotal,
  type EstimateInput,
} from '@/lib/estimatePricing'
import { cn } from '@/lib/utils'

type PhotoQuoteFlowProps = {
  onCancel: () => void
  onReady: (payload: {
    input: EstimateInput
    summary: PhotoQuoteSummary
    comments: string
    includePhotos: boolean
    photos: { slot: string; dataUrl: string }[]
  }) => void
  initialPropertyKind?: PhotoPropertyKind
  fillOnly?: boolean
}

type FlowStep = 'overview' | 'camera' | 'capture' | 'review'

type CapturedPhoto = {
  id: string
  slot: PhotoSlotId
  dataUrl: string
  analysis?: PhotoSideAnalysis
  error?: string
}

const choiceClass =
  'group rounded-2xl border border-[color-mix(in_srgb,var(--oasis-navy)_14%,transparent)] bg-white px-5 py-5 text-left transition-colors hover:border-[var(--oasis-navy)] hover:bg-[var(--oasis-navy)] hover:text-white aria-pressed:border-[var(--oasis-navy)] aria-pressed:bg-[var(--oasis-navy)] aria-pressed:text-white'

const propertyIconClass =
  'size-12 object-contain mix-blend-multiply group-hover:mix-blend-screen group-hover:[filter:invert(1)_grayscale(1)_brightness(2)] group-aria-pressed:mix-blend-screen group-aria-pressed:[filter:invert(1)_grayscale(1)_brightness(2)]'

const backButtonClass =
  'rounded-full border border-[var(--oasis-navy)] px-5 py-2.5 font-sans text-sm font-semibold text-[var(--oasis-navy)]'

export function PhotoQuoteFlow({
  onCancel,
  onReady,
  initialPropertyKind,
  fillOnly = false,
}: PhotoQuoteFlowProps) {
  const [step, setStep] = useState<FlowStep>(initialPropertyKind ? 'camera' : 'overview')
  const [propertyKind, setPropertyKind] = useState<PhotoPropertyKind | null>(
    initialPropertyKind ?? null,
  )
  const [photos, setPhotos] = useState<CapturedPhoto[]>([])
  const [activeSlot, setActiveSlot] = useState<PhotoSlotId>('front')
  const [cameraError, setCameraError] = useState('')
  const [cameraReady, setCameraReady] = useState(false)
  const [cameraLens, setCameraLens] = useState<CameraLens>('wide')
  const [wideCameraAvailable, setWideCameraAvailable] = useState(false)
  const [analyzing, setAnalyzing] = useState(false)
  const [analyzeLabel, setAnalyzeLabel] = useState('')
  const [analyzeSeconds, setAnalyzeSeconds] = useState(0)
  const [summary, setSummary] = useState<PhotoQuoteSummary | null>(null)
  const [input, setInput] = useState<EstimateInput | null>(null)
  const [cameraEpoch, setCameraEpoch] = useState(0)
  const [dragActive, setDragActive] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const dragDepthRef = useRef(0)
  const photosRef = useRef<CapturedPhoto[]>([])
  const propertyKindRef = useRef<PhotoPropertyKind | null>(initialPropertyKind ?? null)
  const analysisJobsRef = useRef(new Map<string, Promise<CapturedPhoto>>())
  const analysisAbortRef = useRef(new Map<string, AbortController>())
  const analyzeWaitRef = useRef<AbortController | null>(null)

  const slots = propertyKind ? photoSlotsFor(propertyKind) : []
  const photoReady = photos.length > 0
  const jobPhoto = frontQuotePhoto(parsePhotoAttachments(photos))
  const result = useMemo(() => (input ? computeEstimate(input) : null), [input])
  const pendingPhotoCount = photos.filter((photo) => !photo.analysis && !photo.error).length

  useEffect(() => {
    setAnalyzing(false)
    setAnalyzeLabel('')
    setAnalyzeSeconds(0)
    return () => {
      analyzeWaitRef.current?.abort()
      abortAllPhotoAnalysis()
      stopCamera()
    }
  }, [])

  useEffect(() => {
    if (!analyzing) return
    const started = Date.now()
    const timer = window.setInterval(() => {
      setAnalyzeSeconds(Math.max(1, Math.round((Date.now() - started) / 1000)))
    }, 500)
    return () => window.clearInterval(timer)
  }, [analyzing])

  useEffect(() => {
    if (step !== 'capture') {
      dragDepthRef.current = 0
      return
    }
    function preventWindowDrop(event: globalThis.DragEvent) {
      event.preventDefault()
    }
    window.addEventListener('dragover', preventWindowDrop)
    window.addEventListener('drop', preventWindowDrop)
    return () => {
      window.removeEventListener('dragover', preventWindowDrop)
      window.removeEventListener('drop', preventWindowDrop)
    }
  }, [step])

  useEffect(() => {
    if (step !== 'capture') {
      stopCamera()
      return
    }
    const video = videoRef.current
    const stream = streamRef.current
    if (!video || !stream) return
    video.srcObject = stream
    void video.play().then(() => setCameraReady(true)).catch(() => {
      setCameraError('The camera preview could not start. Upload photos instead.')
    })
  }, [step, cameraEpoch])

  function stopCamera() {
    streamRef.current?.getTracks().forEach((track) => track.stop())
    streamRef.current = null
    if (videoRef.current) videoRef.current.srcObject = null
    setCameraReady(false)
  }

  async function startCamera(lens: CameraLens = cameraLens) {
    setCameraError('')
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError('This browser cannot open the camera. Upload photos from your library instead.')
      setStep('capture')
      return
    }
    try {
      stopCamera()
      const stream = await openCameraStream(lens)
      const applied = await applyCameraLens(stream, lens)
      streamRef.current = stream
      setWideCameraAvailable(applied.wide)
      if (lens === 'wide' && !applied.wide) setCameraLens('standard')
      setCameraEpoch((value) => value + 1)
      setStep('capture')
    } catch (error) {
      setCameraError(cameraErrorMessage(error))
      setStep('capture')
    }
  }

  async function chooseCameraLens(lens: CameraLens) {
    setCameraLens(lens)
    if (!cameraReady) return
    await startCamera(lens)
  }

  function remainingPhotoRoom(slot: PhotoSlotId, current: CapturedPhoto[]) {
    const slotConfig = slots.find((item) => item.id === slot)
    if (!slotConfig?.allowMultiple) {
      return current.some((photo) => photo.slot === slot) || current.length < MAX_QUOTE_PHOTOS
        ? 1
        : 0
    }
    return Math.max(0, MAX_QUOTE_PHOTOS - current.length)
  }

  function abortPhotoAnalysis(photoId: string) {
    analysisAbortRef.current.get(photoId)?.abort()
    analysisAbortRef.current.delete(photoId)
    analysisJobsRef.current.delete(photoId)
  }

  function abortAllPhotoAnalysis() {
    for (const photoId of [...analysisAbortRef.current.keys()]) abortPhotoAnalysis(photoId)
  }

  function replacePhotos(next: CapturedPhoto[]) {
    photosRef.current = next
    setPhotos(next)
  }

  async function analyzeCapturedPhoto(
    photo: CapturedPhoto,
    kind: PhotoPropertyKind,
  ): Promise<CapturedPhoto> {
    const controller = new AbortController()
    analysisAbortRef.current.set(photo.id, controller)
    const timeoutMs = kind === 'storefront' ? 75_000 : 120_000
    const timeout = window.setTimeout(() => controller.abort(), timeoutMs)
    try {
      const response = await fetch('/api/photo-quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          image: photo.dataUrl,
          propertyKind: kind,
          slot: photo.slot,
        }),
        signal: controller.signal,
      })
      const body = (await response.json()) as {
        ok?: boolean
        message?: string
        analysis?: PhotoSideAnalysis
      }
      if (!response.ok || !body.analysis) {
        return {
          ...photo,
          analysis: undefined,
          error: body.message ?? 'This photo could not be analyzed.',
        }
      }
      return { ...photo, analysis: body.analysis, error: undefined }
    } catch (error) {
      if (controller.signal.aborted) {
        return { ...photo, error: 'Counting took too long or was stopped. Try again with the photos.' }
      }
      return {
        ...photo,
        error: error instanceof Error ? error.message : 'This photo could not be analyzed.',
      }
    } finally {
      window.clearTimeout(timeout)
      if (analysisAbortRef.current.get(photo.id) === controller) {
        analysisAbortRef.current.delete(photo.id)
      }
    }
  }

  function ensurePhotoAnalysis(photo: CapturedPhoto, kind: PhotoPropertyKind) {
    const latest = photosRef.current.find((item) => item.id === photo.id) ?? photo
    if (latest.analysis) return Promise.resolve(latest)
    const existing = analysisJobsRef.current.get(photo.id)
    if (existing) return existing
    const job = analyzeCapturedPhoto(latest, kind).then((result) => {
      if (analysisJobsRef.current.get(photo.id) !== job) return result
      analysisJobsRef.current.delete(photo.id)
      if (!photosRef.current.some((item) => item.id === photo.id)) return result
      replacePhotos(
        photosRef.current.map((item) => (item.id === photo.id ? result : item)),
      )
      return result
    })
    analysisJobsRef.current.set(photo.id, job)
    return job
  }

  function addPhoto(slot: PhotoSlotId, dataUrl: string) {
    const slotConfig = slots.find((item) => item.id === slot)
    const current = photosRef.current
    const nextPhoto: CapturedPhoto = {
      id: `${slot}-${Date.now()}-${Math.random().toString(16).slice(2)}`,
      slot,
      dataUrl,
    }
    let next = current
    if (!slotConfig?.allowMultiple) {
      const withoutSlot = current.filter((photo) => photo.slot !== slot)
      if (withoutSlot.length === current.length && current.length >= MAX_QUOTE_PHOTOS) {
        return
      }
      for (const photo of current) {
        if (photo.slot === slot) abortPhotoAnalysis(photo.id)
      }
      next = [...withoutSlot, nextPhoto]
    } else {
      if (current.length >= MAX_QUOTE_PHOTOS) return
      next = [...current, nextPhoto]
    }
    replacePhotos(next)
    const kind = propertyKindRef.current
    if (kind) void ensurePhotoAnalysis(nextPhoto, kind)
  }

  function removePhoto(photoId: string) {
    abortPhotoAnalysis(photoId)
    replacePhotos(photosRef.current.filter((photo) => photo.id !== photoId))
  }

  async function onPickFiles(files: FileList | File[] | null) {
    if (!files) return
    const picked = Array.from(files).filter(isImageFile)
    if (!picked.length) {
      setCameraError('Choose a photo file to upload.')
      return
    }
    const room = remainingPhotoRoom(activeSlot, photos)
    if (room <= 0) {
      setCameraError(`You can add up to ${MAX_QUOTE_PHOTOS} photos. Remove one to add another.`)
      return
    }
    const usable = picked.slice(0, room)
    try {
      for (const file of usable) {
        const dataUrl = await compressPhotoFile(file, propertyKindRef.current ?? undefined)
        addPhoto(activeSlot, dataUrl)
      }
      setCameraError(
        usable.length < picked.length
          ? `You can add up to ${MAX_QUOTE_PHOTOS} photos. Extra files were left out.`
          : '',
      )
    } catch (error) {
      setCameraError(error instanceof Error ? error.message : 'That photo could not be used.')
    }
  }

  function onDragEnter(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    if (analyzing) return
    dragDepthRef.current += 1
    setDragActive(true)
  }

  function onDragOver(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    event.dataTransfer.dropEffect = analyzing ? 'none' : 'copy'
  }

  function onDragLeave(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    dragDepthRef.current = Math.max(0, dragDepthRef.current - 1)
    if (dragDepthRef.current === 0) setDragActive(false)
  }

  function onDropFiles(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    dragDepthRef.current = 0
    setDragActive(false)
    if (analyzing) return
    void onPickFiles(event.dataTransfer.files)
  }

  function takePhoto() {
    if (!videoRef.current) return
    if (remainingPhotoRoom(activeSlot, photos) <= 0) {
      setCameraError(`You can add up to ${MAX_QUOTE_PHOTOS} photos. Remove one to add another.`)
      return
    }
    try {
      addPhoto(
        activeSlot,
        captureVideoFrame(videoRef.current, propertyKindRef.current ?? undefined),
      )
      setCameraError('')
    } catch (error) {
      setCameraError(error instanceof Error ? error.message : 'The photo could not be captured.')
    }
  }

  function cancelAnalyze() {
    analyzeWaitRef.current?.abort()
    analyzeWaitRef.current = null
    abortAllPhotoAnalysis()
    setAnalyzing(false)
    setAnalyzeLabel('')
    setAnalyzeSeconds(0)
    setCameraError('Counting stopped. You can try again with the photos.')
  }

  async function analyzePhotos() {
    if (!propertyKind || !photoReady) return
    analyzeWaitRef.current?.abort()
    const controller = new AbortController()
    analyzeWaitRef.current = controller
    setAnalyzing(true)
    setAnalyzeSeconds(0)
    setCameraError('')
    const snapshot = photosRef.current
    setAnalyzeLabel(
      snapshot.length === 1 ? 'Reading 1 photo' : `Reading ${snapshot.length} photos`,
    )
    try {
      const analyzed = await Promise.all(
        snapshot.map((photo) => {
          if (photo.error) abortPhotoAnalysis(photo.id)
          return ensurePhotoAnalysis(photo, propertyKind)
        }),
      )
      if (controller.signal.aborted) {
        setCameraError('Counting took too long or was stopped. Try again with the photos.')
        return
      }
      replacePhotos(analyzed)
      const sides = analyzed
        .map((photo) => photo.analysis)
        .filter((item): item is PhotoSideAnalysis => item != null)
      if (sides.length === 0) {
        setCameraError(
          analyzed[0]?.error ??
            'The photos could not be counted automatically. Try again with a clearer photo.',
        )
        return
      }
      const nextSummary = aggregatePhotoAnalyses(propertyKind, sides)
      setSummary(nextSummary)
      setInput(seedPhotoEstimate(propertyKind, photoQuoteBillableCount(propertyKind, nextSummary)))
      setCameraError('')
      setStep('review')
    } catch (error) {
      if (controller.signal.aborted) {
        setCameraError(
          'Counting took too long or was stopped. Try again with the photos.',
        )
        return
      }
      setCameraError(
        error instanceof Error
          ? error.message
          : 'The photos could not be analyzed. Check your connection and try again.',
      )
    } finally {
      if (analyzeWaitRef.current === controller) analyzeWaitRef.current = null
      setAnalyzing(false)
      setAnalyzeLabel('')
    }
  }

  function updatePaneCount(next: EstimateInput) {
    setInput(next)
    if (!summary || !propertyKind) return
    const paneCount =
      propertyKind === 'home' ? next.residentialPanes : next.commercialPanes
    setSummary({
      ...summary,
      paneCount,
      windowCount: paneCount,
    })
  }

  const activeSlotConfig = slots.find((slot) => slot.id === activeSlot)
  const slotPhotos = photos.filter((photo) => photo.slot === activeSlot)

  return (
    <div className="mt-6">
      {step === 'overview' ? (
        <>
          <ol className="space-y-3 font-sans text-sm leading-relaxed text-[var(--oasis-navy-muted)]">
            {initialPropertyKind ? (
              <li>
                1. Photograph this {initialPropertyKind === 'home' ? 'home' : 'storefront'}.
              </li>
            ) : (
              <li>1. Choose a home or a storefront.</li>
            )}
            <li>2. Allow camera access, then photograph the building, or drag and drop photos to upload. One photo of any side, or Other, is enough to continue.</li>
            <li>3. We count each pane, including transoms and door glass, check one- or two-story glass, and flag anything blocking a pane.</li>
            <li>
              {fillOnly
                ? '4. Use the pane count on this quote, then continue as usual.'
                : '4. You review the quote, add your details, and download or send the work order.'}
            </li>
          </ol>
          {initialPropertyKind ? null : (
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              className={choiceClass}
              onClick={() => {
                propertyKindRef.current = 'home'
                setPropertyKind('home')
                setStep('camera')
              }}
              aria-pressed={propertyKind === 'home'}
            >
              <img src={serviceWindowIcons.residential} alt="" className={propertyIconClass} />
              <span className="mt-3 block font-sans text-base font-semibold">Home</span>
              <span className="mt-1 block font-sans text-sm text-current/70">
                Any one photo is enough. Front, sides, back, or Other all work.
              </span>
            </button>
            <button
              type="button"
              className={choiceClass}
              onClick={() => {
                propertyKindRef.current = 'storefront'
                setPropertyKind('storefront')
                setStep('camera')
              }}
              aria-pressed={propertyKind === 'storefront'}
            >
              <img src={serviceWindowIcons.commercial} alt="" className={propertyIconClass} />
              <span className="mt-3 block font-sans text-base font-semibold">Storefront</span>
              <span className="mt-1 block font-sans text-sm text-current/70">
                Any one photo is enough. Front glass, sides, back, or Other all work.
              </span>
            </button>
          </div>
          )}
          <div className="mt-6 flex items-center justify-between gap-3">
            <button type="button" onClick={onCancel} className={backButtonClass}>
              Back
            </button>
            <button
              type="button"
              disabled={!propertyKind}
              onClick={() => setStep('camera')}
              className="rounded-full bg-[var(--oasis-navy)] px-5 py-2.5 font-sans text-sm font-semibold text-white disabled:opacity-40"
            >
              Continue
            </button>
          </div>
        </>
      ) : null}

      {step === 'camera' ? (
        <>
          <p className="font-sans text-sm leading-relaxed text-[var(--oasis-navy-muted)]">
            Photo quote needs the camera so you can take the {propertyKind === 'home' ? 'home' : 'storefront'} pictures.
            Allow access when your phone asks. You can also upload photos from your library, or drag and drop them.
          </p>
          {cameraError ? (
            <p className="mt-3 font-sans text-sm text-red-700">{cameraError}</p>
          ) : null}
          <div className="mt-6 flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={() => void startCamera()}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[var(--oasis-navy)] px-5 py-3 font-sans text-sm font-semibold text-white"
            >
              <Camera className="size-4" strokeWidth={1.75} />
              Allow camera
            </button>
            <button
              type="button"
              onClick={() => setStep('capture')}
              className={backButtonClass}
            >
              Upload photos instead
            </button>
          </div>
          <button
            type="button"
            onClick={() => (initialPropertyKind ? onCancel() : setStep('overview'))}
            className="mt-4 font-sans text-sm text-[var(--oasis-navy-muted)]"
          >
            Back
          </button>
        </>
      ) : null}

      {step === 'capture' ? (
        <div
          onDragEnter={onDragEnter}
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          onDrop={onDropFiles}
        >
          <div className="flex flex-wrap gap-2">
            {slots.map((slot) => {
              const count = photos.filter((photo) => photo.slot === slot.id).length
              return (
                <button
                  key={slot.id}
                  type="button"
                  onClick={() => {
                    setActiveSlot(slot.id)
                    setCameraError('')
                  }}
                  className={cn(
                    'rounded-full px-3 py-1.5 font-sans text-xs font-semibold',
                    activeSlot === slot.id
                      ? 'bg-[var(--oasis-navy)] text-white'
                      : 'border border-[color-mix(in_srgb,var(--oasis-navy)_18%,transparent)] text-[var(--oasis-navy)]',
                  )}
                >
                  {slot.label}
                  {count > 0 ? ` · ${count}` : ''}
                </button>
              )
            })}
          </div>
          <p className="mt-3 font-sans text-sm text-[var(--oasis-navy-muted)]">
            {activeSlotConfig?.hint}
            {activeSlotConfig?.allowMultiple
              ? ` ${Math.max(0, MAX_QUOTE_PHOTOS - photos.length)} of ${MAX_QUOTE_PHOTOS} photo slots left.`
              : ' One photo for this side.'}{' '}
            One photo of any side, or Other, is enough to count panes.
          </p>

          <div
            className={cn(
              'relative mt-4 overflow-hidden rounded-2xl',
              cameraReady ? 'bg-[var(--oasis-navy)]' : 'border border-dashed bg-[var(--oasis-fill-idle)]',
              dragActive
                ? 'border-[var(--oasis-navy)] ring-2 ring-[var(--oasis-navy)]'
                : 'border-[color-mix(in_srgb,var(--oasis-navy)_28%,transparent)]',
            )}
          >
            <video
              ref={videoRef}
              className={cn(
                'mx-auto max-h-[min(70vh,560px)] w-full bg-[var(--oasis-navy)] object-contain',
                cameraReady ? 'block' : 'hidden',
              )}
              playsInline
              muted
              autoPlay
            />
            {cameraReady ? null : (
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-3 px-6 text-center text-[var(--oasis-navy)]"
              >
                <ImagePlus className="size-8" strokeWidth={1.5} />
                <p className="font-sans text-sm font-semibold">
                  {dragActive ? 'Drop photos here' : 'Drag and drop photos here'}
                </p>
                <p className="font-sans text-sm text-[var(--oasis-navy-muted)]">
                  Or tap to upload a photo of this side. Allow the camera if you want to take one.
                </p>
              </button>
            )}
            {cameraReady && dragActive ? (
              <div className="absolute inset-0 flex items-center justify-center bg-[color-mix(in_srgb,var(--oasis-navy)_72%,transparent)] px-6 text-center text-white">
                <p className="font-sans text-sm font-semibold">Drop photos here</p>
              </div>
            ) : null}
          </div>
          {cameraReady ? (
            <p className="mt-2 font-sans text-xs text-[var(--oasis-navy-muted)]">
              {cameraLens === 'wide'
                ? 'Wide view is on, so more of the building fits in the photo.'
                : '1x view is on. Switch to Wide if you need more of the building in frame.'}{' '}
              You can also drag and drop photos onto this side.
            </p>
          ) : null}

          {slotPhotos.length > 0 ? (
            <div className="mt-3 grid grid-cols-3 gap-2">
              {slotPhotos.map((photo) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => removePhoto(photo.id)}
                  className="overflow-hidden rounded-xl border border-[color-mix(in_srgb,var(--oasis-navy)_12%,transparent)]"
                  aria-label="Remove photo"
                >
                  <img src={photo.dataUrl} alt="" className="aspect-square w-full object-cover" />
                </button>
              ))}
            </div>
          ) : null}

          {cameraError ? (
            <p className="mt-3 font-sans text-sm text-red-700">{cameraError}</p>
          ) : null}
          {analyzing ? (
            <p className="mt-3 font-sans text-sm text-[var(--oasis-navy)]">
              {analyzeLabel}. Counting each pane, including transoms and door glass.
              {propertyKind === 'storefront' && photos.length <= 1
                ? ' Most single storefront photos finish in under a minute.'
                : photos.length > 2
                  ? ' Larger buildings can take a little longer.'
                  : ''}
              {analyzeSeconds > 0 ? ` ${analyzeSeconds}s` : ''}
            </p>
          ) : pendingPhotoCount > 0 ? (
            <p className="mt-3 font-sans text-sm text-[var(--oasis-navy-muted)]">
              Counting panes as photos are added.
            </p>
          ) : photos.some((photo) => photo.analysis) ? (
            <p className="mt-3 font-sans text-sm text-[var(--oasis-navy-muted)]">
              Pane count is ready. Add another photo or continue.
            </p>
          ) : null}

          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            multiple={activeSlotConfig?.allowMultiple}
            className="hidden"
            onChange={(event) => {
              void onPickFiles(event.target.files)
              event.target.value = ''
            }}
          />

          <div className="mt-4 flex flex-wrap gap-2">
            {cameraReady && wideCameraAvailable ? (
              <>
                <button
                  type="button"
                  onClick={() => void chooseCameraLens('wide')}
                  aria-pressed={cameraLens === 'wide'}
                  className={cn(
                    'rounded-full px-4 py-2.5 font-sans text-sm font-semibold',
                    cameraLens === 'wide'
                      ? 'bg-[var(--oasis-navy)] text-white'
                      : 'border border-[var(--oasis-navy)] text-[var(--oasis-navy)]',
                  )}
                >
                  Wide
                </button>
                <button
                  type="button"
                  onClick={() => void chooseCameraLens('standard')}
                  aria-pressed={cameraLens === 'standard'}
                  className={cn(
                    'rounded-full px-4 py-2.5 font-sans text-sm font-semibold',
                    cameraLens === 'standard'
                      ? 'bg-[var(--oasis-navy)] text-white'
                      : 'border border-[var(--oasis-navy)] text-[var(--oasis-navy)]',
                  )}
                >
                  1x
                </button>
              </>
            ) : null}
            {cameraReady ? (
              <button
                type="button"
                onClick={takePhoto}
                className="inline-flex items-center gap-2 rounded-full bg-[var(--oasis-navy)] px-5 py-2.5 font-sans text-sm font-semibold text-white"
              >
                <Camera className="size-4" strokeWidth={1.75} />
                Take photo
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void startCamera()}
                className="inline-flex items-center gap-2 rounded-full bg-[var(--oasis-navy)] px-5 py-2.5 font-sans text-sm font-semibold text-white"
              >
                <Camera className="size-4" strokeWidth={1.75} />
                Allow camera
              </button>
            )}
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-full border border-[var(--oasis-navy)] px-5 py-2.5 font-sans text-sm font-semibold text-[var(--oasis-navy)]"
            >
              <ImagePlus className="size-4" strokeWidth={1.75} />
              Upload
            </button>
          </div>

          <div className="mt-6 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                stopCamera()
                setDragActive(false)
                setStep('camera')
              }}
              className={backButtonClass}
            >
              Back
            </button>
            <div className="flex flex-wrap items-center justify-end gap-2">
              {analyzing ? (
                <button type="button" onClick={cancelAnalyze} className={backButtonClass}>
                  Stop
                </button>
              )               : null}
              <button
                type="button"
                disabled={!photoReady || analyzing}
                onClick={() => void analyzePhotos()}
                className="rounded-full bg-[var(--oasis-navy)] px-5 py-2.5 font-sans text-sm font-semibold text-white disabled:opacity-40"
              >
                {analyzing ? 'Counting panes…' : 'Count panes'}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {step === 'review' && summary && input && result && propertyKind ? (
        <>
          {jobPhoto ? (
            <figure className="overflow-hidden rounded-2xl border border-[color-mix(in_srgb,var(--oasis-navy)_12%,transparent)] bg-[var(--oasis-surface)]">
              <img
                src={jobPhoto.dataUrl}
                alt={
                  jobPhoto.slot === 'front'
                    ? propertyKind === 'home'
                      ? 'Front of the home'
                      : 'Front of the storefront'
                    : photoSlotLabel(jobPhoto.slot)
                }
                className="aspect-[4/3] w-full object-cover"
              />
              <figcaption className="px-3 py-2 font-sans text-xs text-[var(--oasis-navy-muted)]">
                Job image ·{' '}
                {jobPhoto.slot === 'front'
                  ? propertyKind === 'home'
                    ? 'Home front'
                    : 'Storefront front'
                  : photoSlotLabel(jobPhoto.slot)}
              </figcaption>
            </figure>
          ) : null}
          <dl className="mt-4 grid grid-cols-2 gap-2 text-center">
            <Stat
              label="Panes"
              value={String(propertyKind === 'home' ? input.residentialPanes : input.commercialPanes)}
            />
            <Stat label="Stories" value={summary.twoStoryWindows ? '2-story' : '1-story'} />
          </dl>
          <p className="mt-3 font-sans text-sm leading-relaxed text-[var(--oasis-navy-muted)]">
            {propertyKind === 'home'
              ? 'Residential photo quote: $12 per pane. Inside glass is $8 per pane.'
              : 'Storefront photo quote: $1–$5 per pane outside ($25 minimum). Interior glass is quoted with your outside total.'}
            {(propertyKind === 'home' ? input.residentialPanes : input.commercialPanes) === 0
              ? ' Go back and count the photos again to finish this quote.'
              : summary.twoStoryWindows
                ? ' Two-story glass was identified, so access will be confirmed on site.'
                : ' Single-story glass was identified.'}
          </p>
          {summary.frenchPaneNotice ? (
            <p className="mt-3 rounded-xl bg-[var(--oasis-fill-idle)] px-4 py-3 font-sans text-sm leading-relaxed text-[var(--oasis-ink)]">
              {summary.frenchPaneNotice}
            </p>
          ) : null}
          {summary.obstructionNotice ? (
            <p className="mt-3 rounded-xl bg-[var(--oasis-fill-idle)] px-4 py-3 font-sans text-sm leading-relaxed text-[var(--oasis-ink)]">
              {summary.obstructionNotice}
            </p>
          ) : null}
          <PhotoIncludeChoice photos={parsePhotoAttachments(photos)} />
          {photos.some((photo) => photo.error) ? (
            <ul className="mt-3 space-y-1 font-sans text-sm text-red-700">
              {photos
                .filter((photo) => photo.error)
                .map((photo) => (
                  <li key={photo.id}>
                    {photo.slot}: {photo.error}
                  </li>
                ))}
            </ul>
          ) : null}

          <EstimateQuoteFields
            input={input}
            onChange={updatePaneCount}
            variant="overlay"
            serviceId={serviceIdForProperty(propertyKind)}
            lockPaneCount
          />

          <div className="mt-6 flex items-end justify-between gap-4">
            <div>
              <p className="font-sans text-[11px] uppercase tracking-[0.22em] text-[var(--oasis-navy-muted)]">
                Estimated total
              </p>
              <p className="mt-1 font-sans text-xs text-[var(--oasis-muted-soft)]">
                Final price confirmed on site.
              </p>
            </div>
            <p className="font-serif text-3xl tracking-[-0.03em] text-[var(--oasis-navy)]">
              {formatEstimateTotal(result, true)}
            </p>
          </div>
          <div className="mt-4 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setStep('capture')}
              className={backButtonClass}
            >
              Back
            </button>
            <button
              type="button"
              disabled={
                (propertyKind === 'home' ? input.residentialPanes : input.commercialPanes) <= 0
              }
              onClick={() =>
                onReady({
                  input,
                  summary: {
                    ...summary,
                    paneCount:
                      propertyKind === 'home' ? input.residentialPanes : input.commercialPanes,
                  },
                  comments: photoQuoteComment({
                    ...summary,
                    paneCount:
                      propertyKind === 'home' ? input.residentialPanes : input.commercialPanes,
                  }),
                  includePhotos: parsePhotoAttachments(photos).length > 0,
                  photos: parsePhotoAttachments(photos),
                })
              }
              className="rounded-full bg-[var(--oasis-navy)] px-5 py-2.5 font-sans text-sm font-semibold text-white disabled:opacity-40"
            >
              {fillOnly ? 'Use this pane count' : 'Continue'}
            </button>
          </div>
        </>
      ) : null}
    </div>
  )
}

function isImageFile(file: File) {
  if (file.type.startsWith('image/')) return true
  return /\.(jpe?g|png|gif|webp|heic|heif|bmp|tiff?)$/i.test(file.name)
}

function cameraErrorMessage(error: unknown) {
  const name = error instanceof DOMException ? error.name : ''
  if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
    return 'Camera access was blocked. Allow the camera, or upload photos from your library.'
  }
  if (name === 'NotReadableError' || name === 'TrackStartError') {
    return 'The camera is allowed, but it could not start. Close other apps using the camera, then tap Allow camera again.'
  }
  if (name === 'NotFoundError' || name === 'OverconstrainedError') {
    return 'No camera was found. Upload photos from your library instead.'
  }
  return 'The camera could not start. Allow the camera, or upload photos from your library.'
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-[var(--oasis-fill-idle)] px-2 py-3">
      <dt className="font-sans text-[10px] uppercase tracking-[0.16em] text-[var(--oasis-navy-muted)]">
        {label}
      </dt>
      <dd className="mt-1 font-sans text-sm font-semibold text-[var(--oasis-ink)]">{value}</dd>
    </div>
  )
}
