import type { QuoteLinePayload } from '@/lib/quoteSubmission'
import { frontQuotePhoto, isQuotePhotoDataUrl, photoSlotLabel } from '@/lib/quotePhotos'
import { siteConfig } from '@/config/site'

const officePhone = '707-790-6968'
const officeEmail = 'admin@sonomawindowcleaning.com'
const officeWebsite = 'sonomawindowcleaning.com'
const workOrderTagline =
  'Locally owned, over 15 years of experience, and happy to help you.'

export type WorkOrderDocument = {
  name: string
  businessName?: string
  phone: string
  email: string
  serviceArea: string
  address?: string
  comments: string
  serviceLabel: string
  quoteDisplay: string
  lines: QuoteLinePayload[]
  reference?: string
  buildingSvg?: string
  photoQuoteNote?: string
  photos?: { slot: string; dataUrl: string }[]
}

export function openWorkOrder(order: WorkOrderDocument) {
  const logoUrl = new URL(siteConfig.logo, window.location.origin).href
  const html = renderWorkOrderHtml(order, logoUrl)
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const popup = window.open(url, '_blank')
  if (!popup) {
    URL.revokeObjectURL(url)
    throw new Error('Allow pop-ups to print or save the work order.')
  }
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000)
}

export function renderWorkOrderHtml(
  order: WorkOrderDocument,
  logoUrl: string,
  options?: { toolbar?: boolean },
) {
  const toolbar = options?.toolbar !== false
  const issued = new Intl.DateTimeFormat('en-US', {
    dateStyle: 'long',
  }).format(new Date())
  const number = workOrderNumber(order.reference)
  const rows = (order.lines.length > 0
    ? order.lines
    : [{ label: order.serviceLabel, amount: order.quoteDisplay }]
  )
    .map(
      (line) => `
        <tr>
          <td>
            <div class="line-label">${escapeHtml(line.label)}</div>
            ${line.note ? `<div class="line-note">${escapeHtml(line.note)}</div>` : ''}
          </td>
          <td class="amount">${escapeHtml(line.amount)}</td>
        </tr>`,
    )
    .join('')
  const photos = (order.photos ?? []).filter((photo) => isQuotePhotoDataUrl(photo.dataUrl))
  const jobPhoto = frontQuotePhoto(photos)
  const photoSection =
    photos.length > 0
      ? `<section class="photos">
        <p class="kicker">Submitted photos</p>
        <p class="photo-note">Included to help give a general overall impression of the job type.</p>
        <div class="photo-grid">
          ${photos
            .map(
              (photo) => `<figure>
            <img src="${photo.dataUrl}" alt="" />
            <figcaption>${escapeHtml(photoSlotLabel(photo.slot))}</figcaption>
          </figure>`,
            )
            .join('')}
        </div>
      </section>`
      : ''

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Work order ${escapeHtml(number)} · ${escapeHtml(siteConfig.name)}</title>
  <style>
    :root {
      --ink: #21222c;
      --muted: #5a5d6a;
      --line: #d9dbe3;
      --paper: #ffffff;
      --wash: #f4f5f8;
    }
    * { box-sizing: border-box; }
    html, body { margin: 0; padding: 0; max-width: 100%; overflow-x: hidden; }
    body {
      background: var(--wash);
      color: var(--ink);
      font-family: "Avenir Next", "Segoe UI", Helvetica, Arial, sans-serif;
    }
    .toolbar {
      position: sticky;
      top: 0;
      z-index: 2;
      display: flex;
      justify-content: flex-end;
      gap: 12px;
      padding: 14px 20px;
      background: var(--ink);
      color: white;
    }
    .toolbar button {
      border: 0;
      border-radius: 999px;
      background: white;
      color: var(--ink);
      font: 600 14px/1 "Avenir Next", "Segoe UI", Helvetica, Arial, sans-serif;
      padding: 12px 18px;
      cursor: pointer;
    }
    .sheet {
      width: auto;
      max-width: 816px;
      margin: 16px auto 32px;
      background: var(--paper);
      box-shadow: 0 18px 50px rgb(33 34 44 / 0.12);
    }
    .sheet-inner { padding: 0.62in 0.7in 0.55in; }
    .brand { text-align: center; }
    .brand img { width: min(248px, 72%); height: auto; }
    .brand-sub {
      margin: 2px 0 0;
      font-size: 11px;
      font-weight: 650;
      letter-spacing: 0.42em;
      text-indent: 0.42em;
    }
    .brand-contact {
      margin: 8px 0 0;
      color: var(--muted);
      font-size: 11px;
      font-weight: 500;
      letter-spacing: 0;
      line-height: 1.45;
    }
    .tagline {
      margin: 8px 0 0;
      color: var(--muted);
      font-size: 12px;
      letter-spacing: 0.01em;
    }
    .title-row {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      gap: 24px;
      margin-top: 28px;
      padding-top: 18px;
      border-top: 2px solid var(--ink);
    }
    h1 {
      margin: 0;
      font-family: "Iowan Old Style", Palatino, Georgia, serif;
      font-size: 34px;
      font-weight: 600;
      letter-spacing: 0.14em;
    }
    .meta { text-align: right; font-size: 13px; line-height: 1.55; }
    .meta strong { display: block; font-size: 15px; letter-spacing: 0.04em; }
    .meta span { color: var(--muted); }
    .cards {
      display: grid;
      grid-template-columns: 1.15fr 0.85fr;
      gap: 16px;
      margin-top: 22px;
    }
    .card {
      border: 1px solid var(--line);
      border-radius: 12px;
      padding: 14px 16px 12px;
    }
    .kicker {
      margin: 0 0 10px;
      color: var(--muted);
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.18em;
      text-transform: uppercase;
    }
    dl { margin: 0; }
    .row { display: grid; grid-template-columns: 92px 1fr; gap: 8px; padding: 6px 0; }
    .row + .row { border-top: 1px solid var(--line); }
    dt { color: var(--muted); font-size: 12px; padding-top: 2px; }
    dd { margin: 0; min-width: 0; font-size: 14px; font-weight: 600; overflow-wrap: anywhere; }
    table { width: 100%; border-collapse: collapse; margin-top: 22px; }
    th {
      padding: 0 0 8px;
      border-bottom: 1px solid var(--ink);
      color: var(--muted);
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.16em;
      text-align: left;
      text-transform: uppercase;
    }
    th.amount, td.amount { text-align: right; }
    td { padding: 12px 0; border-bottom: 1px solid var(--line); vertical-align: top; }
    .line-label { font-size: 14px; font-weight: 600; }
    .line-note { margin-top: 4px; color: var(--muted); font-size: 12px; line-height: 1.4; font-weight: 500; }
    .total {
      display: flex;
      justify-content: flex-end;
      align-items: baseline;
      gap: 28px;
      margin-top: 8px;
      padding: 16px 0 4px;
    }
    .total-label {
      color: var(--muted);
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.16em;
      text-transform: uppercase;
    }
    .total-value {
      font-family: "Iowan Old Style", Palatino, Georgia, serif;
      font-size: 32px;
      letter-spacing: -0.03em;
    }
    .fine {
      margin: 0;
      color: var(--muted);
      font-size: 12px;
      line-height: 1.45;
      text-align: right;
    }
    .reference { margin-top: 22px; }
    .reference img { display: block; width: 100%; height: auto; margin: 12px 0 0; border-radius: 12px; }
    .photo-note {
      margin: 12px 0 0;
      color: var(--muted);
      font-size: 13px;
      line-height: 1.45;
    }
    .photos { margin-top: 22px; }
    .photo-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 12px;
      margin-top: 12px;
    }
    .photo-grid figure { margin: 0; }
    .photo-grid img {
      display: block;
      width: 100%;
      height: 180px;
      object-fit: cover;
      border: 1px solid var(--line);
      border-radius: 12px;
    }
    .photo-grid figcaption {
      margin-top: 6px;
      color: var(--muted);
      font-size: 12px;
    }
    .comments { margin-top: 22px; }
    .comments p {
      margin: 0;
      min-height: 48px;
      border: 1px solid var(--line);
      border-radius: 12px;
      padding: 12px 14px;
      font-size: 14px;
      line-height: 1.5;
      white-space: pre-wrap;
    }
    footer {
      display: flex;
      justify-content: space-between;
      gap: 16px;
      margin-top: 28px;
      padding-top: 14px;
      border-top: 2px solid var(--ink);
      color: var(--muted);
      font-size: 12px;
      line-height: 1.5;
    }
    footer strong { color: var(--ink); font-weight: 700; }
    footer div { min-width: 0; overflow-wrap: anywhere; }
    @media screen and (max-width: 640px) {
      .sheet { width: auto; margin: 12px; }
      .sheet-inner { padding: 22px 16px 20px; }
      .brand-sub { font-size: 10px; letter-spacing: 0.18em; text-indent: 0.18em; }
      .title-row { flex-direction: column; align-items: flex-start; gap: 8px; margin-top: 20px; }
      h1 { font-size: 26px; letter-spacing: 0.06em; }
      .meta { text-align: left; }
      .cards { grid-template-columns: 1fr; }
      .row { grid-template-columns: 72px minmax(0, 1fr); }
      table { table-layout: fixed; }
      .line-label, .line-note { overflow-wrap: anywhere; }
      .total { gap: 12px; }
      .total-value { font-size: 28px; }
      .fine { text-align: left; }
      footer { flex-direction: column; gap: 8px; }
    }
    @page { size: letter; margin: 0.45in; }
    @media print {
      html, body { max-width: none !important; width: auto !important; background: white; }
      .toolbar { display: none; }
      .sheet { width: auto; max-width: none; margin: 0; box-shadow: none; }
      .sheet-inner { padding: 0; }
    }
  </style>
</head>
<body>
  ${
    toolbar
      ? `<div class="toolbar">
    <button type="button" onclick="window.print()">Save as PDF</button>
  </div>`
      : ''
  }
  <article class="sheet">
    <div class="sheet-inner">
      <header class="brand">
        <img src="${escapeHtml(logoUrl)}" alt="${escapeHtml(siteConfig.name)}" />
        <p class="brand-sub">WINDOW CLEANING</p>
        <p class="brand-contact">${escapeHtml(officePhone)} · ${escapeHtml(officeEmail)} · ${escapeHtml(officeWebsite)}</p>
        <p class="tagline">${escapeHtml(workOrderTagline)}</p>
      </header>
      <div class="title-row">
        <h1>WORK ORDER</h1>
        <div class="meta">
          <strong>${escapeHtml(number)}</strong>
          <span>${escapeHtml(issued)}</span>
        </div>
      </div>
      <section class="cards">
        <div class="card">
          <p class="kicker">Customer</p>
          <dl>
            <div class="row"><dt>Name</dt><dd>${escapeHtml(order.name)}</dd></div>
            ${order.businessName?.trim() ? `<div class="row"><dt>Business</dt><dd>${escapeHtml(order.businessName)}</dd></div>` : ''}
            <div class="row"><dt>Phone</dt><dd>${escapeHtml(order.phone)}</dd></div>
            <div class="row"><dt>Email</dt><dd>${escapeHtml(order.email)}</dd></div>
            <div class="row"><dt>Area</dt><dd>${escapeHtml(order.serviceArea)}</dd></div>
            ${order.address?.trim() ? `<div class="row"><dt>Address</dt><dd>${escapeHtml(order.address)}</dd></div>` : ''}
          </dl>
        </div>
        <div class="card">
          <p class="kicker">Service</p>
          <dl>
            <div class="row"><dt>Job</dt><dd>${escapeHtml(order.serviceLabel)}</dd></div>
            <div class="row"><dt>Estimate</dt><dd>${escapeHtml(order.quoteDisplay)}</dd></div>
            <div class="row"><dt>Status</dt><dd>${order.reference ? 'Saved' : 'Draft'}</dd></div>
          </dl>
        </div>
      </section>
      <table>
        <thead>
          <tr>
            <th>Description</th>
            <th class="amount">Amount</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
      <div class="total">
        <span class="total-label">Estimated total</span>
        <span class="total-value">${escapeHtml(order.quoteDisplay)}</span>
      </div>
      <p class="fine">Final price is confirmed on site. This work order is not an invoice.</p>
      ${
        order.photoQuoteNote || jobPhoto
          ? `<section class="reference">
        <p class="kicker">Job image</p>
        ${jobPhoto ? `<img src="${jobPhoto.dataUrl}" alt="" />` : ''}
        ${order.photoQuoteNote ? `<p class="photo-note">${escapeHtml(order.photoQuoteNote)}</p>` : ''}
      </section>`
          : ''
      }
      ${photoSection}
      <section class="comments">
        <p class="kicker">Comments</p>
        <p>${escapeHtml(order.comments.trim() || 'None')}</p>
      </section>
      <footer>
        <div><strong>${escapeHtml(siteConfig.name)}</strong><br />${escapeHtml(officeEmail)}</div>
        <div>${order.reference ? escapeHtml(order.reference) : 'Not saved yet'}</div>
      </footer>
    </div>
  </article>
  <script>
    (function () {
      function fitWorkOrder() {
        var frame = window.frameElement
        var width = frame && frame.clientWidth ? frame.clientWidth : window.innerWidth
        if (!width) return
        var meta = document.querySelector('meta[name="viewport"]')
        if (meta) meta.setAttribute('content', 'width=' + width + ', initial-scale=1, viewport-fit=cover')
        document.documentElement.style.maxWidth = width + 'px'
        document.body.style.maxWidth = width + 'px'
      }
      fitWorkOrder()
      window.addEventListener('resize', fitWorkOrder)
    })()
  </script>
  ${
    toolbar
      ? `<script>
    window.addEventListener('load', function () {
      setTimeout(function () { window.print() }, 350)
    })
  </script>`
      : ''
  }
</body>
</html>`
}

function workOrderNumber(reference?: string) {
  if (!reference) return 'DRAFT'
  return `WO-${reference.replaceAll('-', '').slice(0, 8).toUpperCase()}`
}

function escapeHtml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}
