import { useState } from 'react'
import { Minus, Plus } from 'lucide-react'

import {
  COMMERCIAL_MIN_PANES,
  COMMERCIAL_POST_CONSTRUCTION_MULTIPLIER,
  formatCommercialPaneRate,
  RESIDENTIAL_MIN_PANES,
  RESIDENTIAL_INSIDE_PER_PANE,
  RESIDENTIAL_OUTSIDE_PER_PANE,
  RESIDENTIAL_WATER_STAIN_PER_PANE,
  GUTTER_GUARD_MIN_FEET,
  GUTTER_GUARD_PER_FOOT,
  GUTTER_MIN_FEET,
  GUTTER_PER_FOOT,
  GUTTER_WHITENING_PER_FOOT,
  HOLIDAY_LIGHT_MIN_FEET,
  HOLIDAY_LIGHT_PER_FOOT,
  SOLAR_MIN_PANELS,
  SOLAR_PER_PANEL,
  screenRepairTiers,
  type EstimateInput,
  type ScreenRepairCounts,
  type ServiceFrequency,
  type ServiceId,
} from '@/lib/estimatePricing'
import { oasisCheckbox } from '@/components/home/oasis-ui'
import { cn } from '@/lib/utils'

const iconStroke = 1.5

type EstimateQuoteFieldsProps = {
  input: EstimateInput
  onChange: (next: EstimateInput) => void
  variant?: 'overlay' | 'modal'
  /** When set, only this service's options are shown. */
  serviceId?: ServiceId
  /** Photo quotes keep the counted pane total fixed. */
  lockPaneCount?: boolean
}

export function EstimateQuoteFields({
  input,
  onChange,
  variant = 'overlay',
  serviceId,
  lockPaneCount = false,
}: EstimateQuoteFieldsProps) {
  function setField<K extends keyof EstimateInput>(
    key: K,
    value: EstimateInput[K],
  ) {
    onChange({ ...input, [key]: value })
  }

  function setScreenCount(
    key: keyof ScreenRepairCounts,
    value: number,
  ) {
    onChange({
      ...input,
      screenCounts: { ...input.screenCounts, [key]: Math.max(0, value) },
    })
  }

  const dense = variant === 'overlay'

  function showService(id: ServiceId) {
    if (serviceId && serviceId !== id) return false
    return input.services[id]
  }

  return (
    <div
      className={cn(
        dense
          ? 'mt-6 divide-y divide-[color-mix(in_srgb,var(--oasis-navy)_10%,transparent)] border-y border-[color-mix(in_srgb,var(--oasis-navy)_10%,transparent)]'
          : 'mt-6 space-y-4',
      )}
    >
      {showService('commercial') ? (
        <FieldBlock dense={dense}>
          {lockPaneCount ? null : (
          <StepperRow
            dense={dense}
            editableValue
            label="Commercial window panes"
            hint={`${formatCommercialPaneRate()} outside · ${COMMERCIAL_MIN_PANES} minimum`}
            value={input.commercialPanes}
            min={0}
            max={500}
            onChange={(value) => setField('commercialPanes', value)}
          />
          )}
          <AddInsideOption
            dense={dense}
            added={input.commercialSide === 'in'}
            insideHintAdded={`Adds ${formatCommercialPaneRate()} per pane`}
            insideHintIdle={`Outside is included. Add interior glass at ${formatCommercialPaneRate()}/pane.`}
            onChange={(added) => setField('commercialSide', added ? 'in' : 'out')}
          />
          <ServiceFrequencyOptions
            dense={dense}
            disabled={input.commercialPostConstruction}
            value={input.serviceFrequency}
            onChange={(value) => setField('serviceFrequency', value)}
          />
          <PostConstructionOption
            dense={dense}
            checked={input.commercialPostConstruction}
            onChange={(checked) =>
              onChange({
                ...input,
                commercialPostConstruction: checked,
                serviceFrequency: checked ? 'bimonthly' : input.serviceFrequency,
              })
            }
          />
        </FieldBlock>
      ) : null}

      {showService('residential') ? (
        <FieldBlock dense={dense}>
          {lockPaneCount ? null : (
          <StepperRow
            dense={dense}
            editableValue
            label="Residential window panes"
            hint={`$${RESIDENTIAL_OUTSIDE_PER_PANE}/pane · $${RESIDENTIAL_MIN_PANES * RESIDENTIAL_OUTSIDE_PER_PANE} minimum (${RESIDENTIAL_MIN_PANES} panes) · $${RESIDENTIAL_INSIDE_PER_PANE}/pane inside add-on`}
            value={input.residentialPanes}
            min={0}
            max={500}
            onChange={(value) => setField('residentialPanes', value)}
          />
          )}
          <AddInsideOption
            dense={dense}
            added={input.residentialInside}
            insideLabel="Inside glass"
            insideHintAdded={`Adds $${RESIDENTIAL_INSIDE_PER_PANE} per pane`}
            insideHintIdle={`Outside is included. Add interior glass at $${RESIDENTIAL_INSIDE_PER_PANE}/pane.`}
            onChange={(added) => setField('residentialInside', added)}
          />
          <WaterStainOption
            dense={dense}
            enabled={input.residentialWaterStain}
            panes={input.residentialWaterStainPanes}
            onEnabledChange={(enabled) =>
              onChange({
                ...input,
                residentialWaterStain: enabled,
                residentialWaterStainPanes: enabled
                  ? 0
                  : input.residentialWaterStainPanes,
              })
            }
            onPanesChange={(panes) => setField('residentialWaterStainPanes', panes)}
          />
          <PostConstructionOption
            dense={dense}
            checked={input.residentialPostConstruction}
            onChange={(checked) => setField('residentialPostConstruction', checked)}
            description="Extra debris and film removal. Adds 50% to the window total (outside and inside)."
          />
        </FieldBlock>
      ) : null}

      {showService('gutters') ? (
        <FieldBlock dense={dense}>
          <StepperRow
            dense={dense}
            editableValue
            label="Gutter linear feet"
            hint={`$${GUTTER_PER_FOOT}/ft · ${GUTTER_MIN_FEET} ft minimum`}
            value={input.gutterLinearFeet}
            min={0}
            max={600}
            step={10}
            onChange={(value) => setField('gutterLinearFeet', value)}
          />
          <GutterWhiteningOption
            dense={dense}
            checked={input.gutterWhitening}
            onChange={(checked) => setField('gutterWhitening', checked)}
          />
        </FieldBlock>
      ) : null}

      {showService('gutter-guards') ? (
        <FieldBlock dense={dense}>
          <StepperRow
            dense={dense}
            editableValue
            label="Guard linear feet"
            hint={`$${GUTTER_GUARD_PER_FOOT}/ft · ${GUTTER_GUARD_MIN_FEET} ft minimum · micro-mesh panels`}
            value={input.gutterGuardLinearFeet}
            min={0}
            max={600}
            step={10}
            onChange={(value) => setField('gutterGuardLinearFeet', value)}
          />
        </FieldBlock>
      ) : null}

      {showService('solar') ? (
        <FieldBlock dense={dense}>
          <StepperRow
            dense={dense}
            editableValue
            label="Solar panels"
            hint={`$${SOLAR_PER_PANEL}/panel · ${SOLAR_MIN_PANELS} panel minimum`}
            value={input.solarPanels}
            min={0}
            max={400}
            onChange={(value) => setField('solarPanels', value)}
          />
        </FieldBlock>
      ) : null}

      {showService('holiday-lights') ? (
        <FieldBlock dense={dense}>
          <StepperRow
            dense={dense}
            editableValue
            label="Roofline, door & window feet"
            hint={`$${HOLIDAY_LIGHT_PER_FOOT}/ft · materials & labor · ${HOLIDAY_LIGHT_MIN_FEET} ft minimum · book by Oct 1`}
            value={input.holidayLightingLinearFeet}
            min={0}
            max={800}
            step={10}
            onChange={(value) => setField('holidayLightingLinearFeet', value)}
          />
          <p
            className={cn(
              'font-sans text-black/55',
              dense ? 'pb-2 text-xs leading-relaxed' : 'text-sm leading-relaxed',
            )}
          >
            Shrubs, trees, and accent decor are quoted per project after a
            walk-through. A deposit is required for supplies; you own the
            materials.
          </p>
        </FieldBlock>
      ) : null}

      {showService('screens') ? (
        <FieldBlock dense={dense} className={dense ? 'py-2' : ''}>
          <p
            className={cn(
              'font-sans text-black/55',
              dense
                ? 'py-2 text-xs'
                : 'mb-3 text-[10px] uppercase tracking-[0.28em] text-[var(--est-muted)]',
            )}
          >
            {dense
              ? 'Count repairs by screen size'
              : 'Screen repairs by size'}
          </p>
          <div
            className={
              dense
                ? 'grid gap-x-8 sm:grid-cols-2'
                : 'space-y-3'
            }
          >
            {screenRepairTiers.map((tier) => (
              <StepperRow
                key={tier.key}
                dense={dense}
                compact={dense}
                label={tier.label}
                hint={
                  tier.min === tier.max
                    ? formatUsd(tier.min)
                    : `${formatUsd(tier.min)} – ${formatUsd(tier.max)}`
                }
                value={input.screenCounts[tier.key]}
                min={0}
                max={99}
                onChange={(value) => setScreenCount(tier.key, value)}
              />
            ))}
          </div>
        </FieldBlock>
      ) : null}

    </div>
  )
}

const serviceFrequencyOptions: Array<{
  id: ServiceFrequency
  label: string
  hint: string
}> = [
  {
    id: 'weekly',
    label: 'Weekly',
    hint: 'No credit · price stays the same',
  },
  {
    id: 'bimonthly',
    label: 'Bi-monthly',
    hint: 'No credit · price stays the same',
  },
  {
    id: 'monthly',
    label: 'Monthly',
    hint: 'Adds 10% to the total',
  },
  {
    id: 'quarterly',
    label: 'Quarterly',
    hint: 'Adds 30% to the total',
  },
]

function ServiceFrequencyOptions({
  dense,
  disabled,
  value,
  onChange,
}: {
  dense: boolean
  disabled?: boolean
  value: ServiceFrequency | null
  onChange: (value: ServiceFrequency | null) => void
}) {
  return (
    <fieldset
      disabled={disabled}
      className={cn(
        dense ? 'py-3.5' : 'mt-2',
        disabled && 'opacity-45',
      )}
    >
      <legend
        className={cn(
          'font-sans text-[var(--oasis-ink)]',
          dense ? 'text-sm' : 'text-xs',
        )}
      >
        Service frequency
      </legend>
      {disabled ? (
        <p className="mt-1 font-sans text-[11px] text-black/45">
          Not available with post construction cleaning.
        </p>
      ) : null}
      <ul className="mt-3 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:gap-x-5 sm:gap-y-3">
        {serviceFrequencyOptions.map((option) => {
          const checked = value === option.id
          return (
            <li key={option.id} className="min-w-0 sm:flex-1 sm:basis-[min(100%,8.5rem)]">
              <label
                className={cn(
                  'flex items-start gap-2.5 sm:gap-2',
                  disabled ? 'cursor-not-allowed' : 'cursor-pointer',
                )}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  disabled={disabled}
                  onChange={() => onChange(checked ? null : option.id)}
                  className={cn('mt-0.5', oasisCheckbox)}
                />
                <span className="min-w-0">
                  <span className="block font-sans text-sm leading-snug text-[var(--oasis-ink)]">
                    {option.label}
                  </span>
                  <span className="mt-0.5 block font-sans text-[10px] leading-snug text-black/45 sm:text-[11px]">
                    {option.hint}
                  </span>
                </span>
              </label>
            </li>
          )
        })}
      </ul>
    </fieldset>
  )
}

function formatUsd(value: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value)
}

function FieldBlock({
  dense,
  className,
  children,
}: {
  dense: boolean
  className?: string
  children: React.ReactNode
}) {
  if (dense) {
    return <div className={className}>{children}</div>
  }
  return (
    <div className={cn('rounded-xl border border-[var(--est-line)] p-4', className)}>
      {children}
    </div>
  )
}

function PostConstructionOption({
  dense,
  checked,
  onChange,
  description,
}: {
  dense: boolean
  checked: boolean
  onChange: (checked: boolean) => void
  description?: string
}) {
  const percent = Math.round((COMMERCIAL_POST_CONSTRUCTION_MULTIPLIER - 1) * 100)
  const hint =
    description ??
    `Extra debris and film removal. Priced at outside rate plus ${percent}%.`
  return (
    <label
      className={cn(
        'flex cursor-pointer items-start gap-3',
        dense ? 'py-3.5' : 'mt-4',
      )}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className={cn('mt-1', oasisCheckbox)}
      />
      <span className="min-w-0">
        <span
          className={cn(
            'block font-sans text-[var(--oasis-ink)]',
            dense ? 'text-sm' : 'text-xs',
          )}
        >
          Post construction cleaning
        </span>
        <span className="mt-0.5 block font-sans text-[11px] text-black/45">
          {hint}
        </span>
      </span>
    </label>
  )
}

function WaterStainOption({
  dense,
  enabled,
  panes,
  onEnabledChange,
  onPanesChange,
}: {
  dense: boolean
  enabled: boolean
  panes: number
  onEnabledChange: (enabled: boolean) => void
  onPanesChange: (panes: number) => void
}) {
  return (
    <div className={cn(dense ? 'py-1' : 'mt-2')}>
      <label
        className={cn(
          'flex cursor-pointer items-start gap-3',
          dense ? 'py-3' : 'py-2',
        )}
      >
        <input
          type="checkbox"
          checked={enabled}
          onChange={(event) => onEnabledChange(event.target.checked)}
          className={cn('mt-1', oasisCheckbox)}
        />
        <span className="min-w-0">
          <span
            className={cn(
              'block font-sans text-[var(--oasis-ink)]',
              dense ? 'text-sm' : 'text-xs',
            )}
          >
            Water stain removal
          </span>
          <span className="mt-0.5 block font-sans text-[11px] text-black/45">
            ${RESIDENTIAL_WATER_STAIN_PER_PANE}/pane. Count panes that need stain
            treatment.
          </span>
        </span>
      </label>
      {enabled ? (
        <StepperRow
          dense={dense}
          editableValue
          label="Water stain panes"
          hint={`$${RESIDENTIAL_WATER_STAIN_PER_PANE} per pane`}
          value={Math.max(0, panes)}
          min={0}
          max={500}
          onChange={onPanesChange}
        />
      ) : null}
    </div>
  )
}

function GutterWhiteningOption({
  dense,
  checked,
  onChange,
}: {
  dense: boolean
  checked: boolean
  onChange: (checked: boolean) => void
}) {
  return (
    <label
      className={cn(
        'flex cursor-pointer items-start gap-3',
        dense ? 'py-3.5' : 'mt-4',
      )}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className={cn('mt-1', oasisCheckbox)}
      />
      <span className="min-w-0">
        <span
          className={cn(
            'block font-sans text-[var(--oasis-ink)]',
            dense ? 'text-sm' : 'text-xs',
          )}
        >
          Gutter whitening
        </span>
        <span className="mt-0.5 block font-sans text-[11px] text-black/45">
          Brighten exterior gutter faces. Adds ${GUTTER_WHITENING_PER_FOOT}/ft to
          the total.
        </span>
      </span>
    </label>
  )
}

function AddInsideOption({
  dense,
  added,
  onChange,
  insideLabel = 'Inside',
  insideHintAdded = 'Added at 2× the outside rate, plus 30%',
  insideHintIdle = 'Outside is included. Add interior glass if you need it.',
}: {
  dense: boolean
  added: boolean
  onChange: (added: boolean) => void
  insideLabel?: string
  insideHintAdded?: string
  insideHintIdle?: string
}) {
  return (
    <div
      className={cn(
        'flex items-center justify-between gap-4',
        dense ? 'py-3.5' : 'mt-4',
      )}
    >
      <div className="min-w-0">
        <span
          className={cn(
            'block font-sans text-[var(--oasis-ink)]',
            dense ? 'text-sm' : 'text-xs',
          )}
        >
          {insideLabel}
        </span>
        <span className="mt-0.5 block font-sans text-[11px] text-black/45">
          {added ? insideHintAdded : insideHintIdle}
        </span>
      </div>
      <button
        type="button"
        aria-pressed={added}
        onClick={() => onChange(!added)}
        className={cn(
          'shrink-0 rounded-full px-4 py-2 font-sans text-sm transition-colors',
          added
            ? 'bg-[var(--oasis-navy)] text-white'
            : 'border border-[color-mix(in_srgb,var(--oasis-navy)_22%,transparent)] text-[var(--oasis-navy)] hover:bg-[var(--oasis-fill-idle)]',
        )}
      >
        {added ? 'Added' : 'Add inside'}
      </button>
    </div>
  )
}

function clampStepperValue(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value))
}

function StepperRow({
  dense,
  compact,
  label,
  hint,
  value,
  onChange,
  disabled,
  editableValue,
  min = 0,
  max = 99,
  step = 1,
}: {
  dense: boolean
  compact?: boolean
  label: string
  hint?: string
  value: number
  onChange: (value: number) => void
  disabled?: boolean
  /** Allow typing the value (e.g. square footage). */
  editableValue?: boolean
  min?: number
  max?: number
  step?: number
}) {
  const [draft, setDraft] = useState<string | null>(null)

  function commit(next: number) {
    setDraft(null)
    onChange(next)
  }

  return (
    <div
      className={cn(
        'flex items-center justify-between gap-4',
        dense
          ? compact
            ? 'py-2.5'
            : 'py-3.5'
          : 'rounded-lg bg-[var(--est-line)]/10 px-3 py-2',
        disabled && 'opacity-35',
      )}
    >
      <div className="min-w-0">
        <span
          className={cn(
            'block font-sans text-[var(--oasis-ink)]',
            dense ? 'text-sm' : 'text-xs',
          )}
        >
          {label}
        </span>
        {hint ? (
          <span className="mt-0.5 block font-sans text-[11px] text-black/45">
            {hint}
          </span>
        ) : null}
      </div>
      <div className="flex shrink-0 items-center gap-3">
        <StepperButton
          ariaLabel={`Decrease ${label}`}
          disabled={disabled || value <= min}
          onClick={() => commit(Math.max(min, value - step))}
        >
          <Minus className="size-3.5" strokeWidth={iconStroke} />
        </StepperButton>
        {editableValue ? (
          <input
            type="number"
            inputMode="numeric"
            aria-label={label}
            disabled={disabled}
            min={min}
            max={max}
            step={step}
            value={draft ?? String(value)}
            onChange={(event) => {
              const raw = event.target.value
              if (raw === '') {
                setDraft('')
                onChange(min)
                return
              }
              const next = Number(raw)
              if (!Number.isFinite(next)) return
              const clamped = clampStepperValue(Math.round(next), min, max)
              setDraft(String(clamped))
              onChange(clamped)
            }}
            onBlur={() => setDraft(null)}
            className="h-8 w-[5.25rem] rounded-lg border border-[color-mix(in_srgb,var(--oasis-navy)_18%,transparent)] bg-white px-1 text-center font-sans text-base tabular-nums text-[var(--oasis-navy)] outline-none focus-visible:border-[var(--oasis-navy)] focus-visible:ring-2 focus-visible:ring-[color-mix(in_srgb,var(--oasis-navy)_18%,transparent)] sm:text-sm"
          />
        ) : (
          <span className="w-12 text-center font-sans text-sm tabular-nums text-[var(--oasis-ink)]">
            {value.toLocaleString()}
          </span>
        )}
        <StepperButton
          ariaLabel={`Increase ${label}`}
          disabled={disabled || value >= max}
          onClick={() => commit(Math.min(max, value + step))}
        >
          <Plus className="size-3.5" strokeWidth={iconStroke} />
        </StepperButton>
      </div>
    </div>
  )
}

function StepperButton({
  children,
  onClick,
  disabled,
  ariaLabel,
}: {
  children: React.ReactNode
  onClick: () => void
  disabled?: boolean
  ariaLabel: string
}) {
  return (
    <button
      type="button"
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={onClick}
      className="flex size-8 items-center justify-center rounded-full border border-[color-mix(in_srgb,var(--oasis-navy)_18%,transparent)] text-[var(--oasis-navy)] transition-colors hover:border-[color-mix(in_srgb,var(--oasis-navy)_35%,transparent)] hover:bg-[var(--oasis-fill-hover)] disabled:opacity-30"
    >
      {children}
    </button>
  )
}