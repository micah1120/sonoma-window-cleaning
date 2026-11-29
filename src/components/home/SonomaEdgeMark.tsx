const edgeSubtitle = 'WINDOW CLEANING'

/** Vertical wordmark on the service hero. Subtitle runs along SONOMA, on its outer side. */
export function SonomaEdgeMark() {
  return (
    <div
      className="pointer-events-none absolute top-[40%] left-[1.15em] z-[44] hidden origin-left -translate-y-1/2 rotate-90 text-[min(9.5rem,max(5.5rem,8cqw),calc((100cqh-5.5rem)/5.6))] lg:block"
      aria-hidden
    >
      <span className="block font-sans font-black uppercase leading-none tracking-[0.22em] whitespace-nowrap text-white drop-shadow-[0_4px_28px_rgba(0,0,0,0.55)]">
        SONOMA
      </span>
      <span className="absolute top-full left-[21px] mt-[0.14em] flex w-[calc(100%-42px)] justify-between font-sans text-[0.26em] font-semibold uppercase leading-none text-white drop-shadow-[0_3px_16px_rgba(0,0,0,0.5)]">
        {edgeSubtitle.split('').map((character, index) => (
          <span key={`${character}-${index}`}>{character === ' ' ? '\u00a0' : character}</span>
        ))}
      </span>
    </div>
  )
}
