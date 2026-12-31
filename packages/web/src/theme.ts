import { colors, radii, spacing, typography } from '@bangmim/design-tokens';

/** Colors a site can change. Every name becomes `--ds-color-<kebab-name>`. */
export type WebColors = {
  ink: string;
  muted: string;
  surface: string;
  canvas: string;
  border: string;
  primary: string;
  /** Hover and pressed fill of primary buttons and brand cards. */
  primaryPressed: string;
  /** Text on primary fills. */
  onPrimary: string;
  /** Light fill for the current pill in Nav and for notice cards. */
  primarySoft: string;
  danger: string;
  success: string;
};

/** Sizes a site can change. Every name becomes `--ds-<kebab-name>`. */
export type WebSizes = {
  /** Minimum height of Button and Nav items. */
  controlHeight: string;
  controlHeightSmall: string;
  /** Minimum height of Input. */
  inputHeight: string;
  inputHeightSmall: string;
  /** Text of a compact Input. Under 16px makes iPhone Safari zoom in on focus. */
  inputFontSizeSmall: string;
  /** Corner of Button, Input, Nav pills and boxed Table. */
  controlRadius: string;
  cardRadius: string;
  cardPadding: string;
  buttonFontSize: string;
  navFontSize: string;
};

export type WebThemeOverrides = {
  colors?: Partial<WebColors>;
  sizes?: Partial<WebSizes>;
};

const px = (value: number) => `${value}px`;

export const defaultWebColors: WebColors = {
  ink: colors.ink,
  muted: colors.muted,
  surface: colors.surface,
  canvas: colors.canvas,
  border: colors.border,
  primary: colors.primary,
  primaryPressed: colors.primaryPressed,
  onPrimary: '#FFFFFF',
  // Follows the site's primary color, so changing primary is enough.
  primarySoft: 'color-mix(in srgb, var(--ds-color-primary) 12%, #FFFFFF)',
  danger: colors.danger,
  success: colors.success,
};

export const defaultWebSizes: WebSizes = {
  controlHeight: '44px',
  controlHeightSmall: '32px',
  inputHeight: '48px',
  inputHeightSmall: '40px',
  inputFontSizeSmall: '14px',
  controlRadius: px(radii.sm),
  cardRadius: px(radii.lg),
  cardPadding: '20px',
  buttonFontSize: px(typography.button),
  navFontSize: px(typography.body),
};

const kebab = (name: string) => name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);

function entries<T extends Record<string, string | number>>(prefix: string, group: T, unit: (value: T[keyof T]) => string) {
  return Object.entries(group).map(([name, value]) => [`--ds-${prefix}${kebab(name)}`, unit(value as T[keyof T])] as const);
}

/**
 * Every CSS variable the package defines, with its default value.
 * `styles.css` and `tokens.css` are generated from this list.
 */
export function defaultCssVariables(): Record<string, string> {
  return Object.fromEntries([
    ...entries('color-', defaultWebColors, String),
    ...entries('space-', spacing, (value) => px(Number(value))),
    ...entries('radius-', radii, (value) => px(Number(value))),
    ...entries('font-size-', typography, (value) => px(Number(value))),
    ...entries('', defaultWebSizes, String),
  ]);
}

/**
 * Turns site overrides into CSS variables, e.g. for `<html style={...}>`.
 * Only the values you pass are returned; the rest keep the package defaults.
 */
export function themeVariables(overrides: WebThemeOverrides): Record<string, string> {
  return Object.fromEntries([
    ...entries('color-', (overrides.colors ?? {}) as Record<string, string>, String),
    ...entries('', (overrides.sizes ?? {}) as Record<string, string>, String),
  ]);
}

/** Writes CSS variables as a rule, e.g. `cssRule(':root', vars)` for a site stylesheet. */
export function cssRule(selector: string, variables: Record<string, string>): string {
  const body = Object.entries(variables)
    .map(([name, value]) => `  ${name}: ${value};`)
    .join('\n');
  return `${selector} {\n${body}\n}\n`;
}
