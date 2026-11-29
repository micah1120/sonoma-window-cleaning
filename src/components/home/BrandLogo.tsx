import { Link } from 'react-router-dom'

import { siteConfig } from '@/config/site'
import { cn } from '@/lib/utils'

const logoSrc = '/oasis-logo.png'

type BrandLogoProps = {
  className?: string
  imageClassName?: string
  linked?: boolean
  onClick?: () => void
  /** @deprecated Use variant instead */
  onDark?: boolean
  /** light = white logo for photo overlays; dark = charcoal on light pages */
  variant?: 'light' | 'dark'
}

export function BrandLogo({
  className,
  imageClassName,
  linked = false,
  onClick,
  onDark = false,
  variant,
}: BrandLogoProps) {
  const logoVariant =
    variant ?? (onDark ? 'light' : 'dark')
  const image = (
    <img
      src={logoSrc}
      alt={siteConfig.name}
      width={220}
      height={64}
      className={cn(
        'h-auto w-[min(12rem,42vw)] max-w-full',
        logoVariant === 'light' ? 'oasis-brand-logo-white' : 'oasis-brand-logo',
        imageClassName,
      )}
    />
  )

  if (linked) {
    return (
      <Link
        to="/"
        onClick={onClick}
        className={cn('inline-block', className)}
        aria-label={`${siteConfig.name} home`}
      >
        {image}
      </Link>
    )
  }

  return <div className={className}>{image}</div>
}