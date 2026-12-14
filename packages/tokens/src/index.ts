export const colors = {
  ink: '#17212B',
  muted: '#5F6B76',
  surface: '#FFFFFF',
  canvas: '#F5F7F9',
  border: '#DCE3E8',
  primary: '#3867D6',
  primaryPressed: '#2F56B7',
  danger: '#C0392B',
  success: '#177245',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radii = {
  sm: 8,
  md: 12,
  lg: 18,
  pill: 999,
} as const;

export const typography = {
  body: 16,
  caption: 13,
  title: 24,
  button: 16,
} as const;

export const tokens = { colors, spacing, radii, typography } as const;

