import iconLogo from '../ParreirasAuto-icon.svg'
import officialLogo from '../ParreirasAuto-logo-oficial.svg'
import compactLogo from '../ParreirasAuto-logo.svg'

export type BrandLogoVariant = 'official' | 'compact' | 'icon'

export type BrandLogoSize = 'sm' | 'md' | 'lg'

export const brandConfig = {
  name: 'Parreiras Auto',
  figmaUrl: 'https://www.figma.com/design/neWpjKRHHXibZ0Xf4qjEls/ParreirasAuto?node-id=3-15&t=n7OIruTCetOg2uPZ-0',
  logos: {
    official: officialLogo,
    compact: compactLogo,
    icon: iconLogo,
  },
  logoSizes: {
    sm: {
      height: 40,
      width: 128,
    },
    md: {
      height: 58,
      width: 174,
    },
    lg: {
      height: 80,
      width: 240,
    },
  },
} as const
