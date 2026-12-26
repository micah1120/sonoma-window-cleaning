import { useRef, useState } from 'react'
import { createPortal } from 'react-dom'

import { PhotoIncludeChoice } from '@/components/home/PhotoIncludeChoice'
import { siteConfig } from '@/config/site'
import {
  formatEstimateTotal,
  formatLineAmount,
  type EstimateInput,
  type EstimateResult,
} from '@/lib/estimatePricing'
import {
  parseQuoteCustomer,
  quoteFieldMessage,
  type QuoteCustomer,
  type QuotePhotoQuotePayload,
} from '@/lib/quoteSubmission'
import {
  frontQuotePhoto,
  parsePhotoAttachments,
  photoSlotLabel,
  photosForSubmission,
} from '@/lib/quotePhotos'
import { renderWorkOrderHtml } from '@/lib/workOrder'
import { cn } from '@/lib/utils'

const emptyCustomer: QuoteCustomer = {
  name: '',
  businessName: '',
  phone: '',
  email: '',
  serviceArea: '',
  address: '',
  comments: '',
}

type QuoteCustomerStepProps = {
  input: EstimateInput
  result: EstimateResult
  onBack: () => void
  onSubmitted?: (result: { customerEmailed: boolean }) => void
  photoQuote?: QuotePhotoQuotePayload
  photoQuoteComments?: string
}

export function QuoteCustomerStep({
  input,
  result,
  onBack,
  onSubmitted,
  photoQuote,
  photoQuoteComments,
}: QuoteCustomerStepProps) {
  const [customer, setCustomer] = useState<QuoteCustomer>({
    ...emptyCustomer,
    comments: photoQuoteComments ?? '',
  })
  const [honeypot, setHoneypot] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [reference, setReference] = useState<string>()
  const [sending, setSending] = useState(false)
  const [preview, setPreview] = useState<string>()
  const [touched, setTouched] = useState({
    name: false,
    phone: false,
    email: false,
    serviceArea: false,
  })
  const [showFieldErrors, setShowFieldErrors] = useState(false)
  const previewFrame = useRef<HTMLIFrameElement>(null)
  const availablePhotos = parsePhotoAttachments(photoQuote?.photos)
  const submittedPhotos = photosForSubmission(availablePhotos.length > 0, availablePhotos)
  const jobPhoto = frontQuotePhoto(availablePhotos)

  const selectedServices = siteConfig.services.filter((item) => input.services[item.id])
  const service = selectedServices[0]
  const serviceLabel = selectedServices.map((item) => item.title).join(' · ')
  const quoteDisplay = formatEstimateTotal(result, true)

  function setField<Key extends keyof QuoteCustomer>(key: Key, value: QuoteCustomer[Key]) {
    setCustomer((current) => ({ ...current, [key]: value }))
  }

  function fieldError(field: 'name' | 'phone' | 'email' | 'serviceArea') {
    if (!showFieldErrors && !touched[field]) return ''
    return quoteFieldMessage(customer, field)
  }

  function readyCustomer() {
    setShowFieldErrors(true)
    const parsed = parseQuoteCustomer(customer)
    if (!parsed.success || !service) {
      setError(parsed.success ? 'Choose a service first.' : '')
      return null
    }
    setError('')
    return parsed.data
  }

  function submissionPhotoQuote() {
    if (!photoQuote) return undefined
    return {
      ...photoQuote,
      includePhotos: submittedPhotos.length > 0,
      photos: submittedPhotos,
    }
  }

  function printWorkOrder() {
    const parsed = readyCustomer()
    if (!parsed || !service) return
    const logoUrl = new URL(siteConfig.logo, window.location.origin).href
    setPreview(
      renderWorkOrderHtml(
        {
          ...parsed,
          serviceLabel,
          quoteDisplay,
          lines: result.lines.map((line) => ({
            label: line.label,
            amount: formatLineAmount(line),
            note: line.note,
          })),
          reference,
          photoQuoteNote: [
            photoQuote ? `${photoQuote.paneCount} panes` : null,
            photoQuote?.frenchPaneNotice,
            photoQuote?.obstructionNotice,
            submittedPhotos.length > 0
              ? 'Photos included to help give a general overall impression of the job type.'
              : null,
          ]
            .filter(Boolean)
            .join(' ') || undefined,
          photos: submittedPhotos,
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
    const parsed = readyCustomer()
    if (!parsed || !service) return

    setSending(true)
    setError('')
    setNotice('')
    try {
      const response = await fetch('/api/quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...parsed,
          serviceId: selectedServices.map((item) => item.id).join(','),
          serviceLabel,
          quoteTotal: result.total,
          quoteTotalHigh: result.totalHigh,
          quoteDisplay,
          lines: result.lines.map((line) => ({
            label: line.label,
            amount: formatLineAmount(line),
            note: line.note,
          })),
          estimateInput: photoQuote ? { ...input, photoQuote: submissionPhotoQuote() } : input,
          photoQuote: submissionPhotoQuote(),
          companyWebsite: honeypot,
        }),
      })
      const body = (await response.json()) as {
        ok?: boolean
        id?: string
        message?: string
        customerEmailed?: boolean
      }
      if (!response.ok && response.status !== 202) {
        setError(body.message ?? 'The work order could not be sent.')
        return
      }
      setReference(body.id)
      if (onSubmitted) {
        onSubmitted({ customerEmailed: body.customerEmailed === true })
        return
      }
      setNotice(body.message ?? 'Work order sent to admin@sonomawindowcleaning.com.')
    } catch {
      setError('The work order could not be sent. You can still print or save it.')
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="mt-6">
      <div className="mb-[35px] flex items-center justify-between gap-3">
        <p className="font-sans text-[11px] uppercase tracking-[0.22em] text-[var(--oasis-navy-muted)]">
          Your details
        </p>
        <button
          type="button"
          onClick={onBack}
          className="rounded-full border border-[var(--oasis-navy)] px-5 py-2.5 font-sans text-sm font-semibold text-[var(--oasis-navy)]"
        >
          Back
        </button>
      </div>
      <p className="font-sans text-sm leading-relaxed text-[var(--oasis-navy-muted)]">
        {serviceLabel} · {quoteDisplay}. Download a copy, or submit the work order PDF to admin@sonomawindowcleaning.com.
      </p>
      {photoQuote ? (
        <div className="mt-4 overflow-hidden rounded-2xl border border-[color-mix(in_srgb,var(--oasis-navy)_12%,transparent)] bg-[var(--oasis-surface)] p-3">
          {jobPhoto ? (
            <figure className="mb-3 overflow-hidden rounded-xl">
              <img
                src={jobPhoto.dataUrl}
                alt={
                  jobPhoto.slot === 'front'
                    ? photoQuote.propertyKind === 'home'
                      ? 'Front of the home'
                      : 'Front of the storefront'
                    : photoSlotLabel(jobPhoto.slot)
                }
                className="aspect-[4/3] w-full object-cover"
              />
              <figcaption className="mt-2 font-sans text-xs text-[var(--oasis-navy-muted)]">
                Job image ·{' '}
                {jobPhoto.slot === 'front'
                  ? photoQuote.propertyKind === 'home'
                    ? 'Home front'
                    : 'Storefront front'
                  : photoSlotLabel(jobPhoto.slot)}
              </figcaption>
            </figure>
          ) : null}
          <p className="font-sans text-sm text-[var(--oasis-ink)]">
            {photoQuote.paneCount} {photoQuote.paneCount === 1 ? 'pane' : 'panes'} · {photoQuote.stories}-story
          </p>
          {photoQuote.frenchPaneNotice ? (
            <p className="mt-2 font-sans text-sm leading-relaxed text-[var(--oasis-ink)]">
              {photoQuote.frenchPaneNotice}
            </p>
          ) : null}
          {photoQuote.obstructionNotice ? (
            <p className="mt-2 font-sans text-sm leading-relaxed text-[var(--oasis-ink)]">
              {photoQuote.obstructionNotice}
            </p>
          ) : null}
        </div>
      ) : null}
      <PhotoIncludeChoice photos={availablePhotos} />

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <Field
          label="Name"
          required
          value={customer.name}
          onChange={(value) => setField('name', value)}
          onBlur={() => setTouched((current) => ({ ...current, name: true }))}
          autoComplete="name"
          error={fieldError('name')}
        />
        <Field
          label="Business name"
          value={customer.businessName}
          onChange={(value) => setField('businessName', value)}
          placeholder="Optional"
          autoComplete="organization"
        />
        <Field
          label="Phone"
          required
          value={customer.phone}
          onChange={(value) => setField('phone', value)}
          onBlur={() => setTouched((current) => ({ ...current, phone: true }))}
          type="tel"
          autoComplete="tel"
          error={fieldError('phone')}
        />
        <Field
          label="Email"
          required
          value={customer.email}
          onChange={(value) => setField('email', value)}
          onBlur={() => setTouched((current) => ({ ...current, email: true }))}
          type="email"
          autoComplete="email"
          error={fieldError('email')}
        />
        <Field
          label="Service area"
          required
          value={customer.serviceArea}
          onChange={(value) => setField('serviceArea', value)}
          onBlur={() => setTouched((current) => ({ ...current, serviceArea: true }))}
          placeholder="City or neighborhood"
          error={fieldError('serviceArea')}
        />
        <Field
          label="Address"
          value={customer.address}
          onChange={(value) => setField('address', value)}
          placeholder="Street address, optional"
          autoComplete="street-address"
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
          className="mt-1 w-full rounded-xl border border-[color-mix(in_srgb,var(--oasis-navy)_16%,transparent)] px-3 py-2 font-sans text-base text-[var(--oasis-ink)] outline-none focus-visible:border-[var(--oasis-navy)] sm:text-sm"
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
            <div className="fixed inset-0 z-[120] flex max-w-full flex-col overflow-hidden bg-[#21222c] pt-[env(safe-area-inset-top)]">
              <div className="relative z-10 flex w-full shrink-0 items-center justify-end gap-2 bg-[#21222c] px-4 py-3">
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
              <div className="relative z-0 min-h-0 flex-1 overflow-hidden bg-[#f4f5f8]">
                <iframe
                  ref={previewFrame}
                  title="Work order"
                  srcDoc={preview}
                  className="absolute inset-0 size-full border-0 bg-white"
                />
              </div>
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
          Download work order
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
          {sending ? 'Submitting…' : 'Submit work order'}
        </button>
      </div>
    </div>
  )
}

function Field({
  label,
  value,
  onChange,
  onBlur,
  type = 'text',
  placeholder,
  autoComplete,
  required = false,
  error,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  onBlur?: () => void
  type?: string
  placeholder?: string
  autoComplete?: string
  required?: boolean
  error?: string
}) {
  return (
    <label className="block">
      <span className="font-sans text-[11px] uppercase tracking-[0.18em] text-[var(--oasis-navy-muted)]">
        {label}
        {required ? (
          <span className="ml-2 text-[10px] tracking-[0.14em] text-[var(--oasis-navy)]">
            Required
          </span>
        ) : null}
      </span>
      <input
        type={type}
        required={required}
        value={value}
        placeholder={placeholder}
        autoComplete={autoComplete}
        aria-invalid={error ? true : undefined}
        onBlur={onBlur}
        onChange={(event) => onChange(event.target.value)}
        className={cn(
          'mt-1 w-full rounded-xl border px-3 py-2 font-sans text-base text-[var(--oasis-ink)] outline-none focus-visible:border-[var(--oasis-navy)] sm:text-sm',
          error
            ? 'border-red-700'
            : 'border-[color-mix(in_srgb,var(--oasis-navy)_16%,transparent)]',
        )}
      />
      {error ? <span className="mt-1 block font-sans text-xs text-red-700">{error}</span> : null}
    </label>
  )
}
