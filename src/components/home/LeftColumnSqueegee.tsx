import { cn } from '@/lib/utils'

type LeftColumnSqueegeeProps = {
  className?: string
}

/** Desktop left-column decoration; fixed from viewport top (overlaps nav band). */
export function LeftColumnSqueegee({ className }: LeftColumnSqueegeeProps) {
  return (
    <div
      className={cn(
        'pointer-events-none fixed top-[-100px] z-[72] hidden left-[50px] w-[min(60vw,28rem)] max-w-[calc(50vw-5rem)] lg:block',
        className,
      )}
      aria-hidden
    >
      <img
        src="/images/oasis-squeegee.png"
        alt=""
        className="w-full rotate-180 object-contain object-top opacity-100"
      />
    </div>
  )
}