import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text as NativeText,
  TextInput,
  View,
  type PressableProps,
  type TextInputProps,
  type TextProps,
  type ViewProps,
} from 'react-native';
import { useDesignTheme, type DesignTheme } from './theme';
import {
  getButtonAccessibilityLabel,
  getButtonAccessibilityState,
  getButtonContent,
  type ButtonContentProps,
  type ButtonVariant,
} from './button';

export type { ButtonContentProps, ButtonTextContent, ButtonVariant } from './button';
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

export type ButtonProps = PressableProps & ButtonContentProps & {
  variant?: ButtonVariant;
  small?: boolean;
  loading?: boolean;
};

export function Button({ label, children, variant = 'primary', small = false, loading = false, disabled, style, accessibilityLabel, accessibilityState, ...props }: ButtonProps) {
  const { styles, theme } = useStyles();
  const content = getButtonContent(children, label);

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
        variant === 'secondary' && styles.buttonSecondary,
        variant === 'plain' && styles.buttonPlain,
        state.pressed && (variant === 'primary' ? styles.buttonPressed : styles.buttonSecondaryPressed),
        (disabled || loading) && styles.buttonDisabled,
        typeof style === 'function' ? style(state) : style,
      ]}
    >
      {loading ? <ActivityIndicator color={variant === 'primary' ? theme.colors.onPrimary : theme.colors.ink} /> : <Text style={[styles.buttonLabel, variant !== 'primary' && styles.buttonLabelSecondary, small && styles.buttonLabelSmall]}>{content}</Text>}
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
    buttonPressed: { backgroundColor: colors.primaryPressed },
    buttonSecondary: { backgroundColor: colors.canvas },
    buttonSecondaryPressed: { opacity: 0.76 },
    buttonPlain: { backgroundColor: 'transparent' },
    buttonDisabled: { opacity: 0.5 },
    buttonLabel: { color: colors.onPrimary, fontSize: typography.button, fontWeight: '700' },
    buttonLabelSecondary: { color: colors.ink },
    buttonLabelSmall: { fontSize: typography.caption },
    input: { borderColor: colors.border, borderRadius: radii.md, borderWidth: 1, color: colors.ink, fontSize: typography.body, minHeight: sizes.controlHeight, paddingHorizontal: spacing.md },
    emptyState: { alignItems: 'center', backgroundColor: colors.canvas, borderRadius: radii.md, justifyContent: 'center', minHeight: 120, padding: spacing.lg },
    emptyTitle: { color: colors.muted },
  });
}
