import { photoSlotLabel, type QuotePhotoAttachment } from '@/lib/quotePhotos'

type PhotoIncludeChoiceProps = {
  photos: QuotePhotoAttachment[]
}

export function PhotoIncludeChoice({ photos }: PhotoIncludeChoiceProps) {
  if (photos.length === 0) return null

  return (
    <div className="mt-4 rounded-2xl border border-[color-mix(in_srgb,var(--oasis-navy)_12%,transparent)] bg-[var(--oasis-surface)] p-4">
      <p className="font-sans text-sm leading-relaxed text-[var(--oasis-ink)]">
        These photos will be included with your submission to help give a general overall impression
        of the job type.
      </p>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {photos.map((photo, index) => (
          <figure
            key={`${photo.slot}-${index}`}
            className="overflow-hidden rounded-xl border border-[color-mix(in_srgb,var(--oasis-navy)_12%,transparent)]"
          >
            <img src={photo.dataUrl} alt="" className="aspect-square w-full object-cover" />
            <figcaption className="px-2 py-1 font-sans text-[11px] text-[var(--oasis-navy-muted)]">
              {photoSlotLabel(photo.slot)}
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  )
}
