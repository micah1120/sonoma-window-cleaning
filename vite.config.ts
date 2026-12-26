/// <reference types="vitest/config" />
import path from 'node:path'
import type { IncomingMessage, ServerResponse } from 'node:http'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'

import { analyzePhotoQuote } from './server/analyzePhotoQuote.ts'
import { submitQuote } from './server/submitQuote.ts'

function quoteDevApi(mode: string): Plugin {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    name: 'quote-dev-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const pathName = req.url?.split('?')[0]
        if (pathName === '/api/quote') {
          await handleDevQuote(req, res, env)
          return
        }
        if (pathName === '/api/photo-quote') {
          await handleDevPhotoQuote(req, res, env)
          return
        }
        next()
      })
    },
  }
}

async function handleDevQuote(
  req: IncomingMessage,
  res: ServerResponse,
  env: Record<string, string>,
) {
  if (req.method !== 'POST') {
    res.statusCode = 405
    res.end(JSON.stringify({ ok: false, message: 'Use POST.' }))
    return
  }
  const chunks: Buffer[] = []
  let size = 0
  for await (const chunk of req) {
    const buffer = Buffer.from(chunk)
    size += buffer.length
    if (size > 8_000_000) {
      res.statusCode = 413
      res.setHeader('Content-Type', 'application/json')
      res.end(JSON.stringify({ ok: false, message: 'Those photos are too large to submit.' }))
      return
    }
    chunks.push(buffer)
  }
  const raw = Buffer.concat(chunks).toString('utf8')
  const result = await submitQuote(raw ? JSON.parse(raw) : {}, {
    supabaseUrl: env.SUPABASE_URL || env.VITE_SUPABASE_URL,
    supabaseServiceKey: env.SUPABASE_SERVICE_ROLE_KEY,
    smtpHost: env.SMTP_HOST,
    smtpPort: env.SMTP_PORT,
    smtpUser: env.SMTP_USER,
    smtpPass: env.SMTP_PASS,
    quoteTo: env.QUOTE_TO_EMAIL,
  })
  res.statusCode = result.status
  res.setHeader('Content-Type', 'application/json')
  res.end(JSON.stringify(result.body))
}

async function handleDevPhotoQuote(
  req: IncomingMessage,
  res: ServerResponse,
  env: Record<string, string>,
) {
  if (req.method !== 'POST') {
    res.statusCode = 405
    res.end(JSON.stringify({ ok: false, message: 'Use POST.' }))
    return
  }
  const chunks: Buffer[] = []
  let size = 0
  for await (const chunk of req) {
    const buffer = Buffer.from(chunk)
    size += buffer.length
    if (size > 4_500_000) {
      res.statusCode = 413
      res.setHeader('Content-Type', 'application/json')
      res.end(JSON.stringify({ ok: false, message: 'That photo is too large.' }))
      return
    }
    chunks.push(buffer)
  }
  try {
    const raw = Buffer.concat(chunks).toString('utf8')
    const result = await analyzePhotoQuote(raw ? JSON.parse(raw) : {}, {
      apiKey: env.XAI_API_KEY,
      model: env.PHOTO_QUOTE_MODEL,
    })
    res.statusCode = result.status
    res.setHeader('Content-Type', 'application/json')
    res.end(JSON.stringify(result.body))
  } catch (error) {
    res.statusCode = 500
    res.setHeader('Content-Type', 'application/json')
    res.end(
      JSON.stringify({
        ok: false,
        message:
          error instanceof Error
            ? error.message
            : 'The photo could not be analyzed. Enter the pane count to continue.',
      }),
    )
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), quoteDevApi(mode)],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    globals: true,
  },
}))