import { ServiceQuoteApp } from '@/components/home/ServiceQuoteApp'
import { cn } from '@/lib/utils'

type JobEstimatorProps = {
  id?: string
  compact?: boolean
  className?: string
}

/** @deprecated Use ServiceQuoteApp — kept for legacy imports. */
export function JobEstimator({
  id = 'job-estimator',
  compact,
  className,
}: JobEstimatorProps) {
  return (
    <ServiceQuoteApp
      id={id}
      className={cn(
        compact ? 'max-h-[min(70vh,640px)] overflow-y-auto shadow-none' : '',
        className,
      )}
    />
  )
}