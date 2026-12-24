import { createContext, useContext, useMemo, type ReactNode } from 'react';
import type { TextStyle } from 'react-native';
import { colors, radii, spacing, typography } from '@bangmim/design-tokens';

export type DesignColors = {
  ink: string;
  muted: string;
  surface: string;
  /** Screen background. */
  canvas: string;
  /** Soft fill for secondary buttons and empty states. Follows `canvas` when an app does not set it. */
  subtle: string;
  border: string;
  primary: string;
  primaryPressed: string;
  onPrimary: string;
  danger: string;
  /** Translucent color behind dialogs and sheets. */
  scrim: string;
  success: string;
};

export type DesignTypography = {
  body: number;
  bodyLineHeight: number;
  caption: number;
  title: number;
  button: number;
  buttonWeight: TextStyle['fontWeight'];
};

export type DesignSizes = {
  controlHeight: number;
  controlHeightSmall: number;
  icon: number;
  iconSmall: number;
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
    subtle: colors.canvas,
    border: colors.border,
    primary: colors.primary,
    primaryPressed: colors.primaryPressed,
    onPrimary: colors.surface,
    danger: colors.danger,
    scrim: 'rgba(0, 0, 0, 0.42)',
    success: colors.success,
  },
  typography: {
    body: typography.body,
    bodyLineHeight: 24,
    caption: typography.caption,
    title: typography.title,
    button: typography.button,
    buttonWeight: '700',
  },
  sizes: {
    controlHeight: 48,
    controlHeightSmall: 38,
    icon: 20,
    iconSmall: 16,
  },
  spacing,
  radii,
};

export function createDesignTheme(overrides: DesignThemeOverrides = {}): DesignTheme {
  const canvas = overrides.colors?.canvas ?? defaultDesignTheme.colors.canvas;
  return {
    colors: { ...defaultDesignTheme.colors, subtle: canvas, ...overrides.colors },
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
