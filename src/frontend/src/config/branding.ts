// Centralized branding configuration for W.A.I.T logo assets
export const BRANDING = {
  logo: {
    // Primary horizontal logo for headers and general use
    default: '/assets/generated/wait-logo-horizontal.dim_640x160.png',
    // Logo mark (icon only) for compact spaces
    mark: '/assets/generated/wait-logo-mark.dim_256x256.png',
    // Favicon for browser tab
    favicon: '/assets/generated/wait-favicon.dim_32x32.png',
    // Alt text for accessibility
    alt: 'W.A.I.T Hospital logo',
  },
} as const;
