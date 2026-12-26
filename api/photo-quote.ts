import { analyzePhotoQuote } from '../server/analyzePhotoQuote.ts'

type ApiRequest = {
  method?: string
  body?: unknown
}

type ApiResponse = {
  status: (code: number) => ApiResponse
  json: (body: unknown) => void
}

export const maxDuration = 120

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, message: 'Use POST.' })
    return
  }

  const result = await analyzePhotoQuote(req.body, {
    apiKey: process.env.XAI_API_KEY,
    model: process.env.PHOTO_QUOTE_MODEL,
  })

  res.status(result.status).json(result.body)
}
