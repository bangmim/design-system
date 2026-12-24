import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text as NativeText,
  TextInput,
  View,
  type ColorValue,
  type PressableProps,
  type TextInputProps,
  type TextProps,
  type ViewProps,
} from 'react-native';
import type { ReactNode } from 'react';
import { useDesignTheme, type DesignTheme } from './theme';
import {
  getButtonAccessibilityLabel,
  getButtonAccessibilityState,
  getButtonContent,
  type ButtonContentProps,
  type ButtonVariant,
} from './button';

export type { ButtonContentProps, ButtonTextContent, ButtonVariant } from './button';
export { BottomSheet, Dialog } from './overlay';
export type { BottomSheetProps, DialogProps, ScreenInsets } from './overlay';
export { Screen } from './screen';
export type { ScreenProps } from './screen';
export { createDesignTheme, defaultDesignTheme, DesignThemeProvider, useDesignTheme } from './theme';
export type { DesignColors, DesignSizes, DesignTheme, DesignThemeOverrides, DesignThemeProviderProps, DesignTypography } from './theme';

const styleCache = new WeakMap<DesignTheme, ReturnType<typeof createStyles>>();

function useStyles() {
  const theme = useDesignTheme();
  let styles = styleCache.get(theme);
  if (!styles) {
    styles = createStyles(theme);
    styleCache.set(theme, styles);
  }
  return { styles, theme };
}

export function Text({ style, ...props }: TextProps) {
  const { styles } = useStyles();
  return <NativeText {...props} style={[styles.text, style]} />;
}

export function Card({ style, ...props }: ViewProps) {
  const { styles } = useStyles();
  return <View {...props} style={[styles.card, style]} />;
}

export type ButtonIconProps = { color: ColorValue; size: number };

export type ButtonProps = PressableProps & ButtonContentProps & {
  /** Decorative icon before the label. The app draws it with the given color and size. */
  icon?: (props: ButtonIconProps) => ReactNode;
  variant?: ButtonVariant;
  small?: boolean;
  loading?: boolean;
};

export function Button({ label, children, variant = 'primary', small = false, loading = false, icon, disabled, style, accessibilityLabel, accessibilityState, ...props }: ButtonProps) {
  const { styles, theme } = useStyles();
  const content = getButtonContent(children, label);
  const contentColor = variant === 'primary' ? theme.colors.onPrimary : theme.colors.ink;

  return (
    <Pressable
      {...props}
      accessibilityLabel={getButtonAccessibilityLabel(content, accessibilityLabel)}
      accessibilityRole="button"
      accessibilityState={getButtonAccessibilityState(accessibilityState, disabled, loading)}
      disabled={disabled || loading}
      style={(state) => [
        styles.button,
        small && styles.buttonSmall,
        icon && styles.buttonWithIcon,
        variant === 'secondary' && styles.buttonSecondary,
        variant === 'plain' && styles.buttonPlain,
        state.pressed && (variant === 'primary' ? styles.buttonPressed : styles.buttonSecondaryPressed),
        (disabled || loading) && styles.buttonDisabled,
        typeof style === 'function' ? style(state) : style,
      ]}
    >
      {loading ? <ActivityIndicator color={contentColor} /> : (
        <>
          {icon && <View accessibilityElementsHidden aria-hidden importantForAccessibility="no-hide-descendants">{icon({ color: contentColor, size: small ? theme.sizes.iconSmall : theme.sizes.icon })}</View>}
          <Text style={[styles.buttonLabel, variant !== 'primary' && styles.buttonLabelSecondary, small && styles.buttonLabelSmall, icon && styles.buttonLabelWithIcon]}>{content}</Text>
        </>
      )}
    </Pressable>
  );
}

export function Input({ style, ...props }: TextInputProps) {
  const { styles, theme } = useStyles();
  return <TextInput {...props} accessibilityRole="text" placeholderTextColor={props.placeholderTextColor ?? theme.colors.muted} style={[styles.input, style]} />;
}

export function EmptyState({ title = '내용이 없습니다', style, ...props }: ViewProps & { title?: string }) {
  const { styles } = useStyles();
  return <View {...props} style={[styles.emptyState, style]}><Text style={styles.emptyTitle}>{title}</Text></View>;
}

function createStyles({ colors, radii, sizes, spacing, typography }: DesignTheme) {
  return StyleSheet.create({
    text: { color: colors.ink, fontSize: typography.body, lineHeight: typography.bodyLineHeight },
    card: { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radii.lg, borderWidth: 1, padding: spacing.lg },
    button: { alignItems: 'center', backgroundColor: colors.primary, borderRadius: radii.md, justifyContent: 'center', minHeight: sizes.controlHeight, paddingHorizontal: spacing.xl },
    buttonSmall: { minHeight: sizes.controlHeightSmall, paddingHorizontal: spacing.lg },
    buttonWithIcon: { flexDirection: 'row', gap: spacing.sm },
    buttonPressed: { backgroundColor: colors.primaryPressed },
    buttonSecondary: { backgroundColor: colors.subtle },
    buttonSecondaryPressed: { opacity: 0.76 },
    buttonPlain: { backgroundColor: 'transparent' },
    buttonDisabled: { opacity: 0.5 },
    buttonLabel: { color: colors.onPrimary, fontSize: typography.button, fontWeight: typography.buttonWeight },
    buttonLabelSecondary: { color: colors.ink },
    buttonLabelWithIcon: { flexShrink: 1 },
    buttonLabelSmall: { fontSize: typography.caption },
    input: { borderColor: colors.border, borderRadius: radii.md, borderWidth: 1, color: colors.ink, fontSize: typography.body, minHeight: sizes.controlHeight, paddingHorizontal: spacing.md },
    emptyState: { alignItems: 'center', backgroundColor: colors.subtle, borderRadius: radii.md, justifyContent: 'center', minHeight: 120, padding: spacing.lg },
    emptyTitle: { color: colors.muted },
  });
}
