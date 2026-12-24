import { ScrollView, StyleSheet, View, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';
import type { ScreenInsets } from './overlay';
import { useDesignTheme } from './theme';

export type ScreenProps = ViewProps & {
  /** Keeps content clear of system bars. Leave out the edges a header or tab bar already covers. */
  insets?: ScreenInsets;
  /** Lets the content scroll. Leave it off when the screen holds its own list. */
  scroll?: boolean;
  /** Widest content on tablets and Web. The background still fills the screen. */
  maxWidth?: number;
  /** Content area: padding and gap. */
  contentStyle?: StyleProp<ViewStyle>;
};

/** Fills the screen with the app background and places the content inside the safe area. */
export function Screen({ insets, scroll = false, maxWidth, style, contentStyle, children, ...props }: ScreenProps) {
  const { colors } = useDesignTheme();
  const safeArea = { paddingBottom: insets?.bottom ?? 0, paddingLeft: insets?.left ?? 0, paddingRight: insets?.right ?? 0, paddingTop: insets?.top ?? 0 };
  const width = maxWidth !== undefined && { alignSelf: 'center' as const, maxWidth, width: '100%' as const };
  return (
    <View {...props} style={[styles.fill, { backgroundColor: colors.canvas }, safeArea, style]}>
      {scroll ? (
        <ScrollView contentContainerStyle={[styles.grow, width, contentStyle]} keyboardShouldPersistTaps="handled" style={styles.fill}>{children}</ScrollView>
      ) : (
        <View style={[styles.fill, width, contentStyle]}>{children}</View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  grow: { flexGrow: 1 },
});
