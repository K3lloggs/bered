export const colors = {
  bg: '#0C0B0F',
  surface: 'rgba(255,255,255,0.04)',
  surfaceHover: 'rgba(255,255,255,0.07)',
  glass: 'rgba(255,255,255,0.06)',
  glassBorder: 'rgba(255,255,255,0.08)',
  gold: '#C9A96E',
  goldLight: '#E2C992',
  goldDim: 'rgba(201,169,110,0.15)',
  goldGlow: 'rgba(201,169,110,0.25)',
  text: '#F0EDE6',
  textDim: 'rgba(240,237,230,0.5)',
  textMid: 'rgba(240,237,230,0.7)',
  border: 'rgba(255,255,255,0.06)',
  danger: '#E85D5D',
  success: '#6BCB77',
} as const;

export const fonts = {
  display: 'CormorantGaramond',
  body: 'Inter',
} as const;

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 } as const;
export const radii = { sm: 8, md: 10, lg: 16, pill: 100 } as const;
