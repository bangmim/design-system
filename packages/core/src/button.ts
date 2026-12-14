import type { AccessibilityState } from 'react-native';

export type ButtonVariant = 'primary' | 'secondary' | 'plain';

export type ButtonTextContent = string;

export type ButtonContentProps =
  | { label: string; children?: never }
  | { label?: never; children: ButtonTextContent };

export function getButtonContent(children: ButtonTextContent | undefined, label: string | undefined) {
  return children ?? label;
}

export function getButtonAccessibilityLabel(content: ButtonTextContent | undefined, accessibilityLabel: string | undefined) {
  return accessibilityLabel ?? (typeof content === 'string' ? content : undefined);
}

export function getButtonAccessibilityState(
  accessibilityState: AccessibilityState | undefined,
  disabled: boolean | null | undefined,
  loading: boolean,
): AccessibilityState {
  return {
    ...accessibilityState,
    disabled: Boolean(disabled || loading),
    busy: loading,
  };
}
