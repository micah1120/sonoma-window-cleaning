import { useEffect, useState } from 'react'

import { CompanyHistory } from '@/components/home/CompanyHistory'
import { ScrollImagePanel } from '@/components/home/ScrollImagePanel'
import { ServiceCards } from '@/components/home/ServiceCards'

const panels = [
  {
    id: 'commercial',
    kicker: 'Commercial',
    caption: 'High-rise, retail, and professional properties.',
    image:
      'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1400&q=80',
    align: 'left' as const,
  },
  {
    id: 'residential',
    kicker: 'Residential',
    caption: 'Detailed care for homes you are proud to show off.',
    image:
      'https://images.unsplash.com/photo-1600596542815-ffad4c69b3a0?auto=format&fit=crop&w=1400&q=80',
    align: 'left' as const,
  },
] as const

const closingPanel = {
  kicker: 'Craft',
  caption: 'Three generations of spotless glass.',
  image:
    'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1400&q=80',
}

export function ScrollStage() {
  const [heroProgress, setHeroProgress] = useState(0)

  useEffect(() => {
    function onScroll() {
      const y = window.scrollY
      const fadeEnd = window.innerHeight * 0.65
      setHeroProgress(Math.min(1, y / fadeEnd))
    }

    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const heroOpacity = 1 - heroProgress
  const heroShift = heroProgress * -56

  return (
    <>
      <section className="relative flex min-h-[92vh] items-center pb-16 pt-16 lg:min-h-[88vh] lg:pb-24 lg:pt-8">
        <div
          className="w-full will-change-transform"
          style={{
            opacity: heroOpacity,
            transform: `translate3d(0, ${heroShift}px, 0)`,
          }}
        >
          <div className="oasis-hero-rule mb-8" aria-hidden />
          <h1 className="max-w-2xl font-serif text-[clamp(2.75rem,6.5vw,5.25rem)] uppercase leading-[0.92] tracking-[-0.03em] text-oasis-ink">
            Please enjoy
            <br />
            the view.
          </h1>
          <p className="oasis-body mt-10 max-w-md font-sans text-[13px] leading-[1.9] tracking-[0.04em] lg:mt-12">
            For nearly five decades our family has delivered crystal-clear
            windows across commercial and residential properties—plus meticulous
            screen cleaning and repair when the details matter most.
          </p>
        </div>
      </section>

      {panels.map((panel) => (
        <ScrollImagePanel
          key={panel.id}
          kicker={panel.kicker}
          caption={panel.caption}
          image={panel.image}
          align={panel.align}
        />
      ))}

      <ServiceCards />

      <CompanyHistory />

      <ScrollImagePanel
        kicker={closingPanel.kicker}
        caption={closingPanel.caption}
        image={closingPanel.image}
        align="right"
      />

      <section className="min-h-[30vh] pb-24" aria-hidden />
    </>
  )
}