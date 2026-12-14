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
import { colors, radii, spacing, typography } from '@bangmim/design-tokens';
import {
  getButtonAccessibilityLabel,
  getButtonAccessibilityState,
  getButtonContent,
  type ButtonContentProps,
  type ButtonVariant,
} from './button';

export type { ButtonContentProps, ButtonTextContent, ButtonVariant } from './button';
export function Text({ style, ...props }: TextProps) {
  return <NativeText {...props} style={[styles.text, style]} />;
}

export function Card({ style, ...props }: ViewProps) {
  return <View {...props} style={[styles.card, style]} />;
}

export type ButtonProps = PressableProps & ButtonContentProps & {
  variant?: ButtonVariant;
  small?: boolean;
  loading?: boolean;
};

export function Button({ label, children, variant = 'primary', small = false, loading = false, disabled, style, accessibilityLabel, accessibilityState, ...props }: ButtonProps) {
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
      {loading ? <ActivityIndicator color={variant === 'primary' ? colors.surface : colors.ink} /> : <Text style={[styles.buttonLabel, variant !== 'primary' && styles.buttonLabelSecondary, small && styles.buttonLabelSmall]}>{content}</Text>}
    </Pressable>
  );
}

export function Input({ style, ...props }: TextInputProps) {
  return <TextInput {...props} accessibilityRole="text" placeholderTextColor={props.placeholderTextColor ?? colors.muted} style={[styles.input, style]} />;
}

export function EmptyState({ title = '내용이 없습니다', style, ...props }: ViewProps & { title?: string }) {
  return <View {...props} style={[styles.emptyState, style]}><Text style={styles.emptyTitle}>{title}</Text></View>;
}

const styles = StyleSheet.create({
  text: { color: colors.ink, fontSize: typography.body, lineHeight: 24 },
  card: { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radii.lg, borderWidth: 1, padding: spacing.lg },
  button: { alignItems: 'center', backgroundColor: colors.primary, borderRadius: radii.md, justifyContent: 'center', minHeight: 48, paddingHorizontal: spacing.xl },
  buttonSmall: { minHeight: 38, paddingHorizontal: spacing.lg },
  buttonPressed: { backgroundColor: colors.primaryPressed },
  buttonSecondary: { backgroundColor: colors.canvas },
  buttonSecondaryPressed: { opacity: 0.76 },
  buttonPlain: { backgroundColor: 'transparent' },
  buttonDisabled: { opacity: 0.5 },
  buttonLabel: { color: colors.surface, fontSize: typography.button, fontWeight: '700' },
  buttonLabelSecondary: { color: colors.ink },
  buttonLabelSmall: { fontSize: typography.caption },
  input: { borderColor: colors.border, borderRadius: radii.md, borderWidth: 1, color: colors.ink, fontSize: typography.body, minHeight: 48, paddingHorizontal: spacing.md },
  emptyState: { alignItems: 'center', backgroundColor: colors.canvas, borderRadius: radii.md, justifyContent: 'center', minHeight: 120, padding: spacing.lg },
  emptyTitle: { color: colors.muted },
});

