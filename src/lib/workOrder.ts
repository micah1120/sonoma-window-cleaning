import type { QuoteLinePayload } from '@/lib/quoteSubmission'
import { siteConfig } from '@/config/site'

export type WorkOrderDocument = {
  name: string
  phone: string
  email: string
  serviceArea: string
  comments: string
  serviceLabel: string
  quoteDisplay: string
  lines: QuoteLinePayload[]
  reference?: string
}

export function openWorkOrder(order: WorkOrderDocument) {
  const popup = window.open('', '_blank', 'noopener,noreferrer,width=820,height=1000')
  if (!popup) {
    throw new Error('Allow pop-ups to print or save the work order.')
  }

  const issued = new Intl.DateTimeFormat('en-US', {
    dateStyle: 'long',
  }).format(new Date())

  const rows = order.lines
    .map(
      (line) => `
        <tr>
          <td>${escapeHtml(line.label)}${line.note ? `<div class="note">${escapeHtml(line.note)}</div>` : ''}</td>
          <td class="amount">${escapeHtml(line.amount)}</td>
        </tr>`,
    )
    .join('')

  popup.document.write(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Work order · ${escapeHtml(order.serviceLabel)}</title>
  <style>
    body { font-family: Georgia, "Times New Roman", serif; color: #21222c; margin: 40px; }
    h1 { font-size: 28px; letter-spacing: 0.08em; margin: 0; }
    h2 { font-size: 14px; letter-spacing: 0.18em; text-transform: uppercase; margin: 28px 0 8px; }
    p { margin: 0; line-height: 1.45; }
    .muted { color: #5a5d6a; font-family: Helvetica, Arial, sans-serif; font-size: 12px; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 24px; font-family: Helvetica, Arial, sans-serif; font-size: 14px; }
    table { width: 100%; border-collapse: collapse; font-family: Helvetica, Arial, sans-serif; font-size: 14px; }
    td { border-bottom: 1px solid #e4e6ec; padding: 10px 0; vertical-align: top; }
    .amount { text-align: right; white-space: nowrap; }
    .note { color: #5a5d6a; font-size: 12px; margin-top: 4px; }
    .total { display: flex; justify-content: space-between; font-size: 22px; margin-top: 16px; }
    @media print { body { margin: 24px; } }
  </style>
</head>
<body>
  <p class="muted">${escapeHtml(siteConfig.name)}</p>
  <h1>WORK ORDER</h1>
  <p class="muted" style="margin-top:8px;">${escapeHtml(issued)}${order.reference ? ` · ${escapeHtml(order.reference)}` : ''}</p>
  <h2>Customer</h2>
  <div class="grid">
    <p><strong>Name</strong><br />${escapeHtml(order.name)}</p>
    <p><strong>Phone</strong><br />${escapeHtml(order.phone)}</p>
    <p><strong>Email</strong><br />${escapeHtml(order.email)}</p>
    <p><strong>Service area</strong><br />${escapeHtml(order.serviceArea)}</p>
  </div>
  <h2>${escapeHtml(order.serviceLabel)}</h2>
  <table>
    <tbody>${rows}</tbody>
  </table>
  <div class="total"><span>Estimated total</span><span>${escapeHtml(order.quoteDisplay)}</span></div>
  <p class="muted" style="margin-top:8px;">Final price confirmed on site. This is not an invoice.</p>
  ${
    order.comments
      ? `<h2>Comments</h2><p>${escapeHtml(order.comments)}</p>`
      : ''
  }
</body>
</html>`)
  popup.document.close()
  popup.focus()
  popup.print()
}

function escapeHtml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}
