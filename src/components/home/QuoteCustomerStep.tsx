import { useState } from 'react'

import { siteConfig } from '@/config/site'
import {
  formatEstimateTotal,
  formatLineAmount,
  type EstimateInput,
  type EstimateResult,
} from '@/lib/estimatePricing'
import { parseQuoteCustomer, type QuoteCustomer } from '@/lib/quoteSubmission'
import { openWorkOrder } from '@/lib/workOrder'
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

  const service = siteConfig.services.find((item) => input.services[item.id])
  const quoteDisplay = formatEstimateTotal(result, true)

  function setField<Key extends keyof QuoteCustomer>(key: Key, value: QuoteCustomer[Key]) {
    setCustomer((current) => ({ ...current, [key]: value }))
  }

  function workOrder(id?: string) {
    if (!service) return
    openWorkOrder({
      ...customer,
      serviceLabel: service.title,
      quoteDisplay,
      lines: result.lines.map((line) => ({
        label: line.label,
        amount: formatLineAmount(line),
        note: line.note,
      })),
      reference: id,
    })
  }

  function printWorkOrder() {
    const parsed = parseQuoteCustomer(customer)
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Check the contact details.')
      return
    }
    setError('')
    try {
      workOrder(reference)
    } catch (printError) {
      setError(printError instanceof Error ? printError.message : 'Could not open the work order.')
    }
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
        {service?.title} · {quoteDisplay}. We use this to send the work order and confirm the visit.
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

      <div className="mt-5 flex flex-col gap-2 sm:flex-row">
        <button
          type="button"
          onClick={printWorkOrder}
          className="rounded-full border border-[var(--oasis-navy)] px-5 py-3 font-sans text-sm font-semibold text-[var(--oasis-navy)]"
        >
          Print or save PDF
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
          {sending ? 'Sending…' : 'Submit work order'}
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
