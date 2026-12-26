import { createClient } from '@supabase/supabase-js'
import nodemailer, { type SendMailOptions, type Transporter } from 'nodemailer'

import { parsePhotoWindowTypes } from '../src/lib/photoQuote.ts'
import { parsePhotoAttachments, photoSlotLabel } from '../src/lib/quotePhotos.ts'
import {
  quoteCustomerSchema,
  type QuoteSubmission,
} from '../src/lib/quoteSubmission.ts'
import { renderWorkOrderPdf, workOrderNumber } from './workOrderPdf.ts'

const officeEmail = 'admin@sonomawindowcleaning.com'

type QuoteEnv = {
  supabaseUrl?: string
  supabaseServiceKey?: string
  smtpHost?: string
  smtpPort?: string
  smtpUser?: string
  smtpPass?: string
  quoteTo?: string
}

export type QuoteHandlerResult = {
  status: number
  body: {
    ok: boolean
    id?: string
    emailed?: boolean
    customerEmailed?: boolean
    message: string
  }
}

export async function submitQuote(
  payload: unknown,
  env: QuoteEnv,
): Promise<QuoteHandlerResult> {
  const parsed = parseSubmission(payload)
  if (!parsed.success) {
    return { status: 400, body: { ok: false, message: parsed.message } }
  }
  if (parsed.data.companyWebsite) {
    return { status: 200, body: { ok: true, emailed: true, message: 'Received.' } }
  }

  const saved = await saveQuote(parsed.data, env)
  if (!saved.body.ok || !saved.body.id) return saved

  if (!env.smtpHost || !env.smtpUser || !env.smtpPass) {
    return {
      status: 200,
      body: {
        ok: true,
        id: saved.body.id,
        emailed: false,
        message: 'Quote saved.',
      },
    }
  }

  const emailed = await emailQuote(parsed.data, saved.body.id, env)
  if (!emailed.office) {
    return {
      status: 202,
      body: {
        ok: true,
        id: saved.body.id,
        emailed: false,
        customerEmailed: emailed.customer,
        message: 'Your quote was saved. The office email could not be sent.',
      },
    }
  }

  return {
    status: 200,
    body: {
      ok: true,
      id: saved.body.id,
      emailed: true,
      customerEmailed: emailed.customer,
      message: emailed.customer
        ? `Work order sent to ${officeEmail} and ${parsed.data.email}.`
        : `Work order sent to ${officeEmail}.`,
    },
  }
}

function parsePhotoQuote(value: unknown) {
  if (!value || typeof value !== 'object') return undefined
  const row = value as Record<string, unknown>
  if (row.propertyKind !== 'home' && row.propertyKind !== 'storefront') return undefined
  return {
    propertyKind: row.propertyKind,
    windowCount: Number(row.windowCount) || 0,
    paneCount: Number(row.paneCount) || 0,
    stories: row.stories === 2 ? 2 : 1,
    twoStoryWindows: row.twoStoryWindows === true,
    windowTypes: parsePhotoWindowTypes(row.windowTypes),
    frenchPaneNotice:
      typeof row.frenchPaneNotice === 'string'
        ? row.frenchPaneNotice
        : typeof row.gridNotice === 'string'
          ? row.gridNotice
          : null,
    obstructionNotice:
      typeof row.obstructionNotice === 'string' ? row.obstructionNotice : null,
    svg: typeof row.svg === 'string' ? row.svg.slice(0, 80_000) : '',
    includePhotos: parsePhotoAttachments(row.photos).length > 0,
    photos: parsePhotoAttachments(row.photos),
  } as const
}

function parseSubmission(payload: unknown):
  | { success: true; data: QuoteSubmission }
  | { success: false; message: string } {
  if (!payload || typeof payload !== 'object') {
    return { success: false, message: 'Missing quote details.' }
  }
  const body = payload as QuoteSubmission
  const customer = quoteCustomerSchema.safeParse({
    name: body.name,
    businessName: body.businessName ?? '',
    phone: body.phone,
    email: body.email,
    serviceArea: body.serviceArea,
    address: body.address ?? '',
    comments: body.comments ?? '',
  })
  if (!customer.success) {
    return {
      success: false,
      message: customer.error.issues[0]?.message ?? 'Check the contact details.',
    }
  }
  if (!body.serviceId || !body.serviceLabel || !body.quoteDisplay) {
    return { success: false, message: 'Build a quote before submitting.' }
  }
  if (!Number.isFinite(body.quoteTotal) || body.quoteTotal < 0) {
    return { success: false, message: 'Quote total is missing.' }
  }
  return {
    success: true,
    data: {
      ...customer.data,
      serviceId: body.serviceId,
      serviceLabel: body.serviceLabel,
      quoteTotal: Math.round(body.quoteTotal),
      quoteTotalHigh:
        body.quoteTotalHigh == null ? undefined : Math.round(body.quoteTotalHigh),
      quoteDisplay: body.quoteDisplay,
      lines: Array.isArray(body.lines) ? body.lines : [],
      estimateInput: body.estimateInput ?? {},
      photoQuote: parsePhotoQuote(body.photoQuote),
      companyWebsite: body.companyWebsite ?? '',
    },
  }
}

async function saveQuote(
  quote: QuoteSubmission,
  env: QuoteEnv,
): Promise<QuoteHandlerResult> {
  if (!env.supabaseUrl || !env.supabaseServiceKey) {
    return {
      status: 503,
      body: {
        ok: false,
        message: 'Quote storage is not configured yet.',
      },
    }
  }

  const supabase = createClient(env.supabaseUrl, env.supabaseServiceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
  const { data, error } = await supabase
    .from('quotes')
    .insert({
      customer_name: quote.name,
      business_name: quote.businessName || null,
      phone: quote.phone,
      email: quote.email,
      service_area: quote.serviceArea,
      address: quote.address || null,
      comments: quote.comments || null,
      service_id: quote.serviceId,
      service_label: quote.serviceLabel,
      quote_total: quote.quoteTotal,
      quote_total_high: quote.quoteTotalHigh ?? null,
      quote_display: quote.quoteDisplay,
      line_items: quote.lines,
      estimate_input: stripStoredPhotos(quote.estimateInput),
    })
    .select('id')
    .single()

  if (error || !data) {
    return {
      status: 502,
      body: { ok: false, message: 'The quote could not be saved.' },
    }
  }

  return { status: 200, body: { ok: true, id: data.id, message: 'Saved.' } }
}

async function emailQuote(
  quote: QuoteSubmission,
  id: string,
  env: QuoteEnv,
): Promise<{ office: boolean; customer: boolean }> {
  if (!env.smtpHost || !env.smtpUser || !env.smtpPass) {
    return { office: false, customer: false }
  }

  const port = Number(env.smtpPort || 587)
  const transport = nodemailer.createTransport({
    host: env.smtpHost,
    port,
    secure: port === 465,
    auth: { user: env.smtpUser, pass: env.smtpPass },
  })

  let pdf: { filename: string; bytes: Uint8Array }
  try {
    pdf = await renderWorkOrderPdf(quote, id)
  } catch {
    return { office: false, customer: false }
  }

  const attachment = {
    filename: pdf.filename,
    content: Buffer.from(pdf.bytes),
    contentType: 'application/pdf',
  }
  const lines = quote.lines
    .map((line) => `• ${line.label}: ${line.amount}`)
    .join('\n')
  const officeTo = env.quoteTo?.trim() || officeEmail
  const number = workOrderNumber(id)
  const sameInbox = quote.email.trim().toLowerCase() === officeTo.toLowerCase()

  const office = await sendMail(transport, {
    from: env.smtpUser,
    to: officeTo,
    replyTo: quote.email,
    subject: `Work order ${number} · ${quote.name}`,
    text: [
      `Work order ${number} is attached as a PDF.`,
      '',
      `${quote.serviceLabel}`,
      `Total: ${quote.quoteDisplay}`,
      '',
      `Name: ${quote.name}`,
      quote.businessName ? `Business: ${quote.businessName}` : '',
      `Phone: ${quote.phone}`,
      `Email: ${quote.email}`,
      `Service area: ${quote.serviceArea}`,
      quote.address ? `Address: ${quote.address}` : '',
      '',
      lines,
      '',
      quote.comments ? `Comments:\n${quote.comments}` : '',
      quote.photoQuote?.photos?.length
        ? `Photos included to help give a general overall impression of the job type: ${quote.photoQuote.photos.length}`
        : '',
    ]
      .filter(Boolean)
      .join('\n'),
    attachments: [attachment, ...photoMailAttachments(quote)],
  })

  if (sameInbox) return { office, customer: office }

  const customer = await sendMail(transport, {
    from: env.smtpUser,
    to: quote.email,
    replyTo: officeTo,
    subject: `Your work order from Sonoma Window Cleaning`,
    text: [
      `Hello ${quote.name},`,
      '',
      'Thank you for your quote. Your work order is attached as a PDF.',
      'Our office has the same copy and will follow up with you shortly.',
      '',
      `${quote.serviceLabel}`,
      `Total: ${quote.quoteDisplay}`,
      '',
      'Sonoma Window Cleaning',
      '707-790-6968',
      officeEmail,
      'sonomawindowcleaning.com',
    ].join('\n'),
    attachments: [attachment],
  })

  return { office, customer }
}

function photoMailAttachments(quote: QuoteSubmission) {
  return (quote.photoQuote?.photos ?? []).map((photo, index) => ({
    filename: `${photoSlotLabel(photo.slot).replaceAll(' ', '-').toLowerCase()}-${index + 1}.jpg`,
    content: Buffer.from(photo.dataUrl.split(',')[1] ?? '', 'base64'),
    contentType: 'image/jpeg',
  }))
}

function stripStoredPhotos(value: unknown) {
  if (!value || typeof value !== 'object') return value ?? {}
  const row = { ...(value as Record<string, unknown>) }
  if (row.photoQuote && typeof row.photoQuote === 'object') {
    const photoQuote = { ...(row.photoQuote as Record<string, unknown>) }
    photoQuote.photos = Array.isArray(photoQuote.photos)
      ? photoQuote.photos.map((photo) =>
          photo && typeof photo === 'object'
            ? { slot: (photo as { slot?: unknown }).slot ?? 'other' }
            : photo,
        )
      : []
    row.photoQuote = photoQuote
  }
  return row
}

async function sendMail(transport: Transporter, message: SendMailOptions) {
  try {
    await transport.sendMail(message)
    return true
  } catch {
    return false
  }
}
