import { useRef, useState } from 'react'
import { createPortal } from 'react-dom'

import { siteConfig } from '@/config/site'
import {
  formatEstimateTotal,
  formatLineAmount,
  type EstimateInput,
  type EstimateResult,
} from '@/lib/estimatePricing'
import { parseQuoteCustomer, type QuoteCustomer } from '@/lib/quoteSubmission'
import { renderWorkOrderHtml } from '@/lib/workOrder'
import { cn } from '@/lib/utils'

const emptyCustomer: QuoteCustomer = {
  name: '',
  phone: '',
  email: '',
  serviceArea: '',
  comments: '',
}

type QuoteCustomerStepProps = {
  input: EstimateInput
  result: EstimateResult
  onBack: () => void
}

export function QuoteCustomerStep({ input, result, onBack }: QuoteCustomerStepProps) {
  const [customer, setCustomer] = useState<QuoteCustomer>(emptyCustomer)
  const [honeypot, setHoneypot] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [reference, setReference] = useState<string>()
  const [sending, setSending] = useState(false)
  const [preview, setPreview] = useState<string>()
  const previewFrame = useRef<HTMLIFrameElement>(null)

  const service = siteConfig.services.find((item) => input.services[item.id])
  const quoteDisplay = formatEstimateTotal(result, true)

  function setField<Key extends keyof QuoteCustomer>(key: Key, value: QuoteCustomer[Key]) {
    setCustomer((current) => ({ ...current, [key]: value }))
  }

  function printWorkOrder() {
    const parsed = parseQuoteCustomer(customer)
    if (!parsed.success || !service) {
      setError(parsed.success ? 'Choose a service first.' : parsed.error.issues[0]?.message ?? 'Check the contact details.')
      return
    }
    setError('')
    const logoUrl = new URL(siteConfig.logo, window.location.origin).href
    setPreview(
      renderWorkOrderHtml(
        {
          ...parsed.data,
          serviceLabel: service.title,
          quoteDisplay,
          lines: result.lines.map((line) => ({
            label: line.label,
            amount: formatLineAmount(line),
            note: line.note,
          })),
          reference,
        },
        logoUrl,
        { toolbar: false },
      ),
    )
  }

  function savePdf() {
    previewFrame.current?.contentWindow?.focus()
    previewFrame.current?.contentWindow?.print()
  }

  async function submit() {
    const parsed = parseQuoteCustomer(customer)
    if (!parsed.success || !service) {
      setError(parsed.success ? 'Choose a service first.' : parsed.error.issues[0]?.message ?? 'Check the contact details.')
      return
    }

    setSending(true)
    setError('')
    setNotice('')
    try {
      const response = await fetch('/api/quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...parsed.data,
          serviceId: service.id,
          serviceLabel: service.title,
          quoteTotal: result.total,
          quoteTotalHigh: result.totalHigh,
          quoteDisplay,
          lines: result.lines.map((line) => ({
            label: line.label,
            amount: formatLineAmount(line),
            note: line.note,
          })),
          estimateInput: input,
          companyWebsite: honeypot,
        }),
      })
      const body = (await response.json()) as { ok?: boolean; id?: string; message?: string }
      if (!response.ok && response.status !== 202) {
        setError(body.message ?? 'The work order could not be sent.')
        return
      }
      setReference(body.id)
      setNotice(body.message ?? 'Work order sent.')
    } catch {
      setError('The work order could not be sent. You can still print or save it.')
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="mt-6">
      <div className="flex items-center justify-between gap-3">
        <p className="font-sans text-[11px] uppercase tracking-[0.22em] text-[var(--oasis-navy-muted)]">
          Your details
        </p>
        <button
          type="button"
          onClick={onBack}
          className="font-sans text-xs text-[var(--oasis-navy-muted)] transition-colors hover:text-[var(--oasis-navy)]"
        >
          Back to quote
        </button>
      </div>
      <p className="mt-2 font-sans text-sm leading-relaxed text-[var(--oasis-navy-muted)]">
        {service?.title} · {quoteDisplay}. Save the quote, or open a work order to print or save as a PDF.
      </p>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <Field label="Name" value={customer.name} onChange={(value) => setField('name', value)} />
        <Field label="Phone" value={customer.phone} onChange={(value) => setField('phone', value)} type="tel" />
        <Field label="Email" value={customer.email} onChange={(value) => setField('email', value)} type="email" />
        <Field
          label="Service area"
          value={customer.serviceArea}
          onChange={(value) => setField('serviceArea', value)}
          placeholder="City or neighborhood"
        />
      </div>
      <label className="mt-3 block">
        <span className="font-sans text-[11px] uppercase tracking-[0.18em] text-[var(--oasis-navy-muted)]">
          Comments
        </span>
        <textarea
          value={customer.comments}
          onChange={(event) => setField('comments', event.target.value)}
          rows={3}
          className="mt-1 w-full rounded-xl border border-[color-mix(in_srgb,var(--oasis-navy)_16%,transparent)] px-3 py-2 font-sans text-sm text-[var(--oasis-ink)] outline-none focus-visible:border-[var(--oasis-navy)]"
        />
      </label>
      <input
        tabIndex={-1}
        autoComplete="off"
        aria-hidden
        value={honeypot}
        onChange={(event) => setHoneypot(event.target.value)}
        className="hidden"
      />

      {error ? <p className="mt-3 font-sans text-sm text-red-700">{error}</p> : null}
      {notice ? <p className="mt-3 font-sans text-sm text-[var(--oasis-navy)]">{notice}</p> : null}

      {preview
        ? createPortal(
            <div className="fixed inset-0 z-[80] flex max-w-full flex-col overflow-hidden bg-[#f4f5f8]">
              <div className="flex w-full shrink-0 items-center justify-end gap-2 bg-[#21222c] px-4 py-3">
                <button
                  type="button"
                  onClick={() => setPreview(undefined)}
                  className="rounded-full px-4 py-2.5 font-sans text-sm font-semibold text-white"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={savePdf}
                  className="rounded-full bg-white px-4 py-2.5 font-sans text-sm font-semibold text-[#21222c]"
                >
                  Save as PDF
                </button>
              </div>
              <iframe
                ref={previewFrame}
                title="Work order"
                srcDoc={preview}
                className="min-h-0 w-full min-w-0 max-w-full flex-1 border-0 bg-white"
              />
            </div>,
            document.body,
          )
        : null}

      <div className="mt-5 flex flex-col gap-2 sm:flex-row">
        <button
          type="button"
          onClick={printWorkOrder}
          className="rounded-full border border-[var(--oasis-navy)] px-5 py-3 font-sans text-sm font-semibold text-[var(--oasis-navy)]"
        >
          Work order PDF
        </button>
        <button
          type="button"
          disabled={sending}
          onClick={() => void submit()}
          className={cn(
            'rounded-full bg-[var(--oasis-navy)] px-5 py-3 font-sans text-sm font-semibold text-white',
            sending && 'opacity-60',
          )}
        >
          {sending ? 'Saving…' : 'Save quote'}
        </button>
      </div>
    </div>
  )
}

function Field({
  label,
  value,
  onChange,
  type = 'text',
  placeholder,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  type?: string
  placeholder?: string
}) {
  return (
    <label className="block">
      <span className="font-sans text-[11px] uppercase tracking-[0.18em] text-[var(--oasis-navy-muted)]">
        {label}
      </span>
      <input
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className="mt-1 w-full rounded-xl border border-[color-mix(in_srgb,var(--oasis-navy)_16%,transparent)] px-3 py-2 font-sans text-sm text-[var(--oasis-ink)] outline-none focus-visible:border-[var(--oasis-navy)]"
      />
    </label>
  )
}
