import { BrandLogo } from '@/components/home/BrandLogo'
import { cn } from '@/lib/utils'

type LogoProps = {
  className?: string
  onClick?: () => void
}

export function Logo({ className, onClick }: LogoProps) {
  return (
    <BrandLogo
      linked
      onClick={onClick}
      className={cn(className)}
      imageClassName="w-[9.5rem]"
    />
  )
}