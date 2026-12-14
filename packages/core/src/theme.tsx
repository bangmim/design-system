import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { colors, radii, spacing, typography } from '@bangmim/design-tokens';

export type DesignColors = {
  ink: string;
  muted: string;
  surface: string;
  canvas: string;
  border: string;
  primary: string;
  primaryPressed: string;
  onPrimary: string;
  danger: string;
  success: string;
};

export type DesignTypography = {
  body: number;
  bodyLineHeight: number;
  caption: number;
  title: number;
  button: number;
};

export type DesignSizes = {
  controlHeight: number;
  controlHeightSmall: number;
};

export type DesignTheme = {
  colors: DesignColors;
  typography: DesignTypography;
  sizes: DesignSizes;
  spacing: typeof spacing;
  radii: typeof radii;
};

export type DesignThemeOverrides = {
  colors?: Partial<DesignColors>;
  typography?: Partial<DesignTypography>;
  sizes?: Partial<DesignSizes>;
};

export const defaultDesignTheme: DesignTheme = {
  colors: {
    ink: colors.ink,
    muted: colors.muted,
    surface: colors.surface,
    canvas: colors.canvas,
    border: colors.border,
    primary: colors.primary,
    primaryPressed: colors.primaryPressed,
    onPrimary: colors.surface,
    danger: colors.danger,
    success: colors.success,
  },
  typography: {
    body: typography.body,
    bodyLineHeight: 24,
    caption: typography.caption,
    title: typography.title,
    button: typography.button,
  },
  sizes: {
    controlHeight: 48,
    controlHeightSmall: 38,
  },
  spacing,
  radii,
};

export function createDesignTheme(overrides: DesignThemeOverrides = {}): DesignTheme {
  return {
    colors: { ...defaultDesignTheme.colors, ...overrides.colors },
    typography: { ...defaultDesignTheme.typography, ...overrides.typography },
    sizes: { ...defaultDesignTheme.sizes, ...overrides.sizes },
    spacing: defaultDesignTheme.spacing,
    radii: defaultDesignTheme.radii,
  };
}

const DesignThemeContext = createContext<DesignTheme>(defaultDesignTheme);

export type DesignThemeProviderProps = {
  theme?: DesignThemeOverrides;
  children?: ReactNode;
};

export function DesignThemeProvider({ theme, children }: DesignThemeProviderProps) {
  const value = useMemo(() => createDesignTheme(theme), [theme]);
  return <DesignThemeContext.Provider value={value}>{children}</DesignThemeContext.Provider>;
}

export function useDesignTheme(): DesignTheme {
  return useContext(DesignThemeContext);
}
