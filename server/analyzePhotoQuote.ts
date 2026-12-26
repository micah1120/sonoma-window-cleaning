import {
  isPhotoPropertyKind,
  isPhotoSlotId,
  parsePhotoAnalysisText,
  photoAnalysisPrompt,
  type PhotoPropertyKind,
  type PhotoSideAnalysis,
  type PhotoSlotId,
} from '../src/lib/photoQuote.ts'

const MAX_IMAGE_CHARS = 3_500_000

const photoWindowKinds = [
  'double-hung',
  'casement',
  'slider',
  'bay',
  'garden',
  'picture',
  'arched',
  'awning',
  'french',
  'grid',
  'french-door',
  'storefront',
  'entry',
  'partition',
  'ribbon',
  'transom',
  'other',
] as const

const photoSurveySchema = {
  type: 'object',
  additionalProperties: false,
  required: [
    'windowCount',
    'paneCount',
    'stories',
    'twoStoryWindows',
    'looksFrench',
    'openings',
    'obstructions',
    'notes',
  ],
  properties: {
    windowCount: { type: 'integer', minimum: 0 },
    paneCount: { type: 'integer', minimum: 0 },
    stories: { type: 'integer', enum: [1, 2] },
    twoStoryWindows: { type: 'boolean' },
    looksFrench: { type: 'boolean' },
    openings: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['role', 'kind', 'row', 'panes', 'blocked'],
        properties: {
          role: { type: 'string', enum: ['window', 'door'] },
          kind: { type: 'string', enum: [...photoWindowKinds] },
          row: { type: 'string', enum: ['upper', 'main'] },
          panes: { type: 'integer', minimum: 1 },
          blocked: { type: 'boolean' },
        },
      },
    },
    obstructions: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['kind', 'detail', 'windowsAffected'],
        properties: {
          kind: { type: 'string', enum: ['bush', 'tree', 'structure', 'other'] },
          detail: { type: 'string' },
          windowsAffected: { type: 'integer', minimum: 1 },
        },
      },
    },
    notes: { type: 'string' },
  },
}

export type PhotoQuoteEnv = {
  apiKey?: string
  model?: string
}

export type PhotoQuoteHandlerResult = {
  status: number
  body: {
    ok: boolean
    message: string
    analysis?: PhotoSideAnalysis
  }
}

type PhotoQuotePayload = {
  image?: unknown
  propertyKind?: unknown
  slot?: unknown
}

export async function analyzePhotoQuote(
  payload: unknown,
  env: PhotoQuoteEnv,
): Promise<PhotoQuoteHandlerResult> {
  const parsed = parsePayload(payload)
  if (!parsed.success) {
    return { status: 400, body: { ok: false, message: parsed.message } }
  }
  if (!env.apiKey?.trim()) {
    return {
      status: 503,
      body: {
        ok: false,
        message: 'Photo analysis is not available right now. Enter the pane count to continue.',
      },
    }
  }

  try {
    const text = await requestVisionAnalysis(parsed.data, env)
    const analysis = parsePhotoAnalysisText(text, parsed.data.slot)
    return {
      status: 200,
      body: { ok: true, message: 'Photo analyzed.', analysis },
    }
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'The photo could not be analyzed.'
    return { status: 502, body: { ok: false, message } }
  }
}

function parsePayload(payload: unknown):
  | {
      success: true
      data: { image: string; propertyKind: PhotoPropertyKind; slot: PhotoSlotId }
    }
  | { success: false; message: string } {
  if (!payload || typeof payload !== 'object') {
    return { success: false, message: 'Missing photo details.' }
  }
  const body = payload as PhotoQuotePayload
  if (!isPhotoPropertyKind(body.propertyKind)) {
    return { success: false, message: 'Choose a home or storefront first.' }
  }
  if (!isPhotoSlotId(body.slot)) {
    return { success: false, message: 'Choose which side of the building this photo shows.' }
  }
  if (typeof body.image !== 'string' || !body.image.startsWith('data:image/')) {
    return { success: false, message: 'Upload a photo of the building.' }
  }
  if (body.image.length > MAX_IMAGE_CHARS) {
    return { success: false, message: 'That photo is too large. Try a closer, smaller shot.' }
  }
  return {
    success: true,
    data: {
      image: body.image,
      propertyKind: body.propertyKind,
      slot: body.slot,
    },
  }
}

type VisionRequestProfile = {
  imageDetail: 'high' | 'low'
  reasoning?: { effort: 'low' }
  timeoutMs: number
}

export function photoQuoteVisionProfile(
  propertyKind: PhotoPropertyKind,
): VisionRequestProfile {
  if (propertyKind === 'storefront') {
    return {
      imageDetail: 'low',
      timeoutMs: 60_000,
    }
  }
  return {
    imageDetail: 'high',
    reasoning: { effort: 'low' },
    timeoutMs: 110_000,
  }
}

async function requestVisionAnalysis(
  input: { image: string; propertyKind: PhotoPropertyKind; slot: PhotoSlotId },
  env: PhotoQuoteEnv,
) {
  const profile = photoQuoteVisionProfile(input.propertyKind)
  const response = await fetch('https://api.grok.com/v1/responses', {
    method: 'POST',
    signal: AbortSignal.timeout(profile.timeoutMs),
    headers: {
      Authorization: `Bearer ${env.apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: env.model?.trim() || 'grok-4.7',
      store: false,
      ...(profile.reasoning ? { reasoning: profile.reasoning } : {}),
      prompt_cache_key: 'sonoma-photo-quote-v5',
      text: {
        format: {
          type: 'json_schema',
          name: 'photo_pane_survey',
          schema: photoSurveySchema,
        },
      },
      input: [
        {
          role: 'user',
          content: [
            {
              type: 'input_image',
              image_url: input.image,
              detail: profile.imageDetail,
            },
            {
              type: 'input_text',
              text: photoAnalysisPrompt(input.propertyKind, input.slot),
            },
          ],
        },
      ],
    }),
  })

  const body = (await response.json()) as unknown
  if (!response.ok) {
    throw new Error(readApiError(body) || 'The vision service could not read this photo.')
  }
  const text = extractResponseText(body)
  if (!text) {
    throw new Error('The vision service returned an empty analysis.')
  }
  return text
}

function extractResponseText(body: unknown): string {
  if (!body || typeof body !== 'object') return ''
  const row = body as Record<string, unknown>
  if (typeof row.output_text === 'string' && row.output_text.trim()) {
    return row.output_text
  }
  if (!Array.isArray(row.output)) return ''
  const chunks: string[] = []
  for (const item of row.output) {
    if (!item || typeof item !== 'object') continue
    const output = item as Record<string, unknown>
    if (!Array.isArray(output.content)) continue
    for (const part of output.content) {
      if (!part || typeof part !== 'object') continue
      const content = part as Record<string, unknown>
      if (typeof content.text === 'string') chunks.push(content.text)
    }
  }
  return chunks.join('\n').trim()
}

function readApiError(body: unknown) {
  if (!body || typeof body !== 'object') return ''
  const row = body as Record<string, unknown>
  if (typeof row.error === 'string') return row.error
  if (row.error && typeof row.error === 'object') {
    const error = row.error as Record<string, unknown>
    if (typeof error.message === 'string') return error.message
  }
  if (typeof row.message === 'string') return row.message
  return ''
}
