import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from 'pdf-lib'

import { frontQuotePhoto, photoSlotLabel } from '../src/lib/quotePhotos.ts'
import type { QuoteSubmission } from '../src/lib/quoteSubmission.ts'

const officePhone = '707-790-6968'
const officeEmail = 'admin@sonomawindowcleaning.com'
const officeWebsite = 'sonomawindowcleaning.com'
const ink = rgb(33 / 255, 34 / 255, 44 / 255)
const muted = rgb(90 / 255, 93 / 255, 106 / 255)
const line = rgb(217 / 255, 219 / 255, 227 / 255)

export function workOrderNumber(reference?: string) {
  if (!reference) return 'DRAFT'
  return `WO-${reference.replaceAll('-', '').slice(0, 8).toUpperCase()}`
}

export async function renderWorkOrderPdf(quote: QuoteSubmission, id: string) {
  const pdf = await PDFDocument.create()
  const font = await pdf.embedFont(StandardFonts.Helvetica)
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold)
  const page = pdf.addPage([612, 792])
  const number = workOrderNumber(id)
  const issued = new Intl.DateTimeFormat('en-US', { dateStyle: 'long' }).format(new Date())
  let y = 748

  const logo = await loadLogo(pdf)
  if (logo) {
    const width = 190
    const height = (logo.height / logo.width) * width
    page.drawImage(logo, { x: (612 - width) / 2, y: y - height, width, height })
    y -= height + 14
  }

  y = drawCentered(page, 'WINDOW CLEANING', bold, 9, y, ink, 2.4)
  const contactLine = `${officePhone}  ·  ${officeEmail}  ·  ${officeWebsite}`
  for (const contactPart of wrapText(contactLine, font, 8, 460)) {
    y = drawCentered(page, contactPart, font, 8, y, muted)
  }
  y = drawCentered(
    page,
    'Locally owned, over 15 years of experience, and happy to help you.',
    font,
    10,
    y - 4,
    muted,
  )
  y -= 16
  page.drawLine({ start: { x: 54, y }, end: { x: 558, y }, thickness: 1.5, color: ink })
  y -= 28

  page.drawText('WORK ORDER', { x: 54, y, size: 22, font: bold, color: ink })
  const meta = `${number}   ${issued}`
  page.drawText(meta, {
    x: 558 - font.widthOfTextAtSize(meta, 11),
    y: y + 4,
    size: 11,
    font,
    color: muted,
  })
  y -= 28

  y = drawSection(page, font, bold, y, 'Customer', [
    ['Name', quote.name],
    ...(quote.businessName.trim() ? [['Business', quote.businessName] as [string, string]] : []),
    ['Phone', quote.phone],
    ['Email', quote.email],
    ['Area', quote.serviceArea],
    ...(quote.address.trim() ? [['Address', quote.address] as [string, string]] : []),
  ])
  y = drawSection(page, font, bold, y, 'Service', [
    ['Job', quote.serviceLabel],
    ['Estimate', quote.quoteDisplay],
    ['Status', 'Saved'],
  ])

  y -= 8
  page.drawText('DESCRIPTION', { x: 54, y, size: 9, font: bold, color: muted })
  page.drawText('AMOUNT', {
    x: 558 - bold.widthOfTextAtSize('AMOUNT', 9),
    y,
    size: 9,
    font: bold,
    color: muted,
  })
  y -= 8
  page.drawLine({ start: { x: 54, y }, end: { x: 558, y }, thickness: 1, color: ink })
  y -= 18

  const lines = quote.lines.length
    ? quote.lines
    : [{ label: quote.serviceLabel, amount: quote.quoteDisplay }]
  for (const item of lines) {
    const wrapped = wrapText(item.label, bold, 12, 360)
    page.drawText(wrapped[0] ?? item.label, { x: 54, y, size: 12, font: bold, color: ink })
    page.drawText(item.amount, {
      x: 558 - bold.widthOfTextAtSize(item.amount, 12),
      y,
      size: 12,
      font: bold,
      color: ink,
    })
    y -= 16
    for (const extra of wrapped.slice(1)) {
      page.drawText(extra, { x: 54, y, size: 12, font: bold, color: ink })
      y -= 16
    }
    if (item.note) {
      for (const noteLine of wrapText(item.note, font, 10, 400)) {
        page.drawText(noteLine, { x: 54, y, size: 10, font, color: muted })
        y -= 13
      }
    }
    y -= 6
  }

  y -= 4
  page.drawLine({ start: { x: 54, y }, end: { x: 558, y }, thickness: 1, color: line })
  y -= 24
  page.drawText('ESTIMATED TOTAL', { x: 320, y, size: 9, font: bold, color: muted })
  page.drawText(quote.quoteDisplay, {
    x: 558 - bold.widthOfTextAtSize(quote.quoteDisplay, 18),
    y: y - 2,
    size: 18,
    font: bold,
    color: ink,
  })
  y -= 28
  const fine = 'Final price is confirmed on site. This work order is not an invoice.'
  page.drawText(fine, {
    x: 558 - font.widthOfTextAtSize(fine, 9),
    y,
    size: 9,
    font,
    color: muted,
  })
  y -= 28

  if (quote.photoQuote) {
    y = await drawPhotoQuoteReference(pdf, page, font, bold, y, quote.photoQuote)
  }

  if (quote.photoQuote?.photos?.length) {
    await drawSubmittedPhotos(pdf, font, bold, quote.photoQuote.photos)
  }

  page.drawText('COMMENTS', { x: 54, y, size: 9, font: bold, color: muted })
  y -= 16
  const comments = quote.comments.trim() || 'None'
  for (const commentLine of wrapText(comments, font, 11, 500)) {
    page.drawText(commentLine, { x: 54, y, size: 11, font, color: ink })
    y -= 15
  }

  page.drawLine({ start: { x: 54, y: 56 }, end: { x: 558, y: 56 }, thickness: 1.5, color: ink })
  page.drawText('Sonoma Window Cleaning', { x: 54, y: 38, size: 10, font: bold, color: ink })
  page.drawText(officeEmail, { x: 54, y: 24, size: 9, font, color: muted })
  page.drawText(id, {
    x: 558 - font.widthOfTextAtSize(id, 9),
    y: 30,
    size: 9,
    font,
    color: muted,
  })

  return { filename: `${number}.pdf`, bytes: await pdf.save() }
}

async function drawSubmittedPhotos(
  pdf: PDFDocument,
  font: PDFFont,
  bold: PDFFont,
  photos: { slot: string; dataUrl: string }[],
) {
  for (const [index, photo] of photos.entries()) {
    const page = pdf.addPage([612, 792])
    page.drawText('SUBMITTED PHOTOS', { x: 54, y: 740, size: 9, font: bold, color: muted })
    page.drawText('Included to help give a general overall impression of the job type.', {
      x: 54,
      y: 722,
      size: 11,
      font,
      color: ink,
    })
    page.drawText(`${photoSlotLabel(photo.slot)} · ${index + 1} of ${photos.length}`, {
      x: 54,
      y: 700,
      size: 10,
      font,
      color: muted,
    })
    try {
      const bytes = Uint8Array.from(Buffer.from(photo.dataUrl.split(',')[1] ?? '', 'base64'))
      const image = await pdf.embedJpg(bytes)
      const maxW = 504
      const maxH = 620
      const scale = Math.min(maxW / image.width, maxH / image.height)
      const width = image.width * scale
      const height = image.height * scale
      page.drawImage(image, {
        x: 54 + (maxW - width) / 2,
        y: 64,
        width,
        height,
      })
    } catch {
      page.drawText('This photo could not be added to the PDF.', {
        x: 54,
        y: 660,
        size: 11,
        font,
        color: muted,
      })
    }
  }
}

async function loadLogo(pdf: PDFDocument) {
  try {
    const logoPath = path.join(
      path.dirname(fileURLToPath(import.meta.url)),
      '../public/images/sonoma-logo.png',
    )
    const bytes = await readFile(logoPath)
    return pdf.embedPng(bytes)
  } catch {
    return null
  }
}

function drawCentered(
  page: PDFPage,
  text: string,
  font: PDFFont,
  size: number,
  y: number,
  color: ReturnType<typeof rgb>,
  tracking = 0,
) {
  const width = font.widthOfTextAtSize(text, size) + tracking * Math.max(0, text.length - 1)
  let x = (612 - width) / 2
  if (tracking === 0) {
    page.drawText(text, { x, y, size, font, color })
    return y - size - 6
  }
  for (const character of text) {
    page.drawText(character, { x, y, size, font, color })
    x += font.widthOfTextAtSize(character, size) + tracking
  }
  return y - size - 6
}

function drawSection(
  page: PDFPage,
  font: PDFFont,
  bold: PDFFont,
  y: number,
  title: string,
  rows: Array<[string, string]>,
) {
  page.drawText(title.toUpperCase(), { x: 54, y, size: 9, font: bold, color: muted })
  y -= 16
  for (const [label, value] of rows) {
    page.drawText(label, { x: 54, y, size: 10, font, color: muted })
    const valueLines = wrapText(value, bold, 11, 390)
    page.drawText(valueLines[0] ?? '', { x: 130, y, size: 11, font: bold, color: ink })
    y -= 16
    for (const extra of valueLines.slice(1)) {
      page.drawText(extra, { x: 130, y, size: 11, font: bold, color: ink })
      y -= 16
    }
  }
  return y - 8
}

async function drawPhotoQuoteReference(
  pdf: PDFDocument,
  page: PDFPage,
  font: PDFFont,
  bold: PDFFont,
  y: number,
  photoQuote: NonNullable<QuoteSubmission['photoQuote']>,
) {
  page.drawText('JOB IMAGE', { x: 54, y, size: 9, font: bold, color: muted })
  y -= 16
  const jobPhoto = frontQuotePhoto(photoQuote.photos)
  if (jobPhoto && y > 220) {
    try {
      const bytes = Uint8Array.from(Buffer.from(jobPhoto.dataUrl.split(',')[1] ?? '', 'base64'))
      const image = await pdf.embedJpg(bytes)
      const maxW = 240
      const maxH = 160
      const scale = Math.min(maxW / image.width, maxH / image.height)
      const width = image.width * scale
      const height = image.height * scale
      page.drawImage(image, { x: 54, y: y - height, width, height })
      y -= height + 12
    } catch {
      // Keep the pane summary even if the front photo cannot be embedded.
    }
  }
  const label = `${photoQuote.propertyKind === 'home' ? 'Home' : 'Storefront'} · ${photoQuote.stories}-story · ${photoQuote.paneCount} panes`
  page.drawText(label, { x: 54, y, size: 11, font, color: ink })
  y -= 18
  if (photoQuote.frenchPaneNotice) {
    for (const line of wrapText(photoQuote.frenchPaneNotice, font, 10, 500)) {
      page.drawText(line, { x: 54, y, size: 10, font, color: muted })
      y -= 13
    }
    y -= 4
  }
  if (photoQuote.obstructionNotice) {
    for (const line of wrapText(photoQuote.obstructionNotice, font, 10, 500)) {
      page.drawText(line, { x: 54, y, size: 10, font, color: muted })
      y -= 13
    }
    y -= 8
  }
  return y
}

function wrapText(text: string, font: PDFFont, size: number, maxWidth: number) {
  const lines: string[] = []
  for (const paragraph of text.split('\n')) {
    const words = paragraph.split(/\s+/).filter(Boolean)
    let current = ''
    for (const word of words) {
      const next = current ? `${current} ${word}` : word
      if (font.widthOfTextAtSize(next, size) > maxWidth && current) {
        lines.push(current)
        current = word
      } else {
        current = next
      }
    }
    lines.push(current)
  }
  return lines.length ? lines : ['']
}
