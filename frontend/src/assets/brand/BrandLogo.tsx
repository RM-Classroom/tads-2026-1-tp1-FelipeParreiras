import { brandConfig, type BrandLogoSize, type BrandLogoVariant } from './brand.config'

type BrandLogoProps = {
  className?: string
  size?: BrandLogoSize
  variant?: BrandLogoVariant
}

export function BrandLogo({ className = '', size = 'md', variant = 'official' }: BrandLogoProps) {
  const dimensions = brandConfig.logoSizes[size]

  return (
    <img
      alt={brandConfig.name}
      className={`brand-logo brand-logo--${size} ${className}`}
      height={dimensions.height}
      src={brandConfig.logos[variant]}
      width={dimensions.width}
    />
  )
}
