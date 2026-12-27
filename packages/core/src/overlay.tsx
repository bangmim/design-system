import { useEffect, useState, type ReactNode } from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  type DimensionValue,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useDesignTheme, type DesignTheme } from './theme';

/** Space taken by system bars. Apps pass the value of `useSafeAreaInsets()`. */
export type ScreenInsets = { top?: number; right?: number; bottom?: number; left?: number };

type OverlayProps = {
  visible: boolean;
  /** Called by the Android back button, Escape on Web, and a press outside the panel. */
  onClose: () => void;
  onShow?: () => void;
  /** Set to false when a press outside must not close the panel. The back button still calls `onClose`. */
  closeOnBackdrop?: boolean;
  /** Names the area outside the panel for assistive technology. Leave out when the panel has its own close button. */
  backdropLabel?: string;
  insets?: ScreenInsets;
  /** Panel frame: color, corners, border, width. */
  style?: StyleProp<ViewStyle>;
  testID?: string;
  children?: ReactNode;
};

export type DialogProps = OverlayProps & {
  /** Inside of the panel: padding and gap. */
  contentStyle?: StyleProp<ViewStyle>;
  accessibilityRole?: 'alert' | 'none';
};

export type BottomSheetProps = OverlayProps & {
  /** Fixed panel height. Follows the content when not set. */
  height?: DimensionValue;
  /** Small bar at the top of the panel. It is a visual hint only; the sheet does not follow drags. */
  handle?: boolean;
};

const styleCache = new WeakMap<DesignTheme, ReturnType<typeof createStyles>>();

function useOverlayStyles() {
  const theme = useDesignTheme();
  let styles = styleCache.get(theme);
  if (!styles) {
    styles = createStyles(theme);
    styleCache.set(theme, styles);
  }
  return { styles, theme };
}

function Backdrop({ label, onPress }: { label?: string; onPress?: () => void }) {
  const { styles } = useOverlayStyles();
  const named = Boolean(label && onPress);
  return (
    <Pressable
      accessibilityLabel={named ? label : undefined}
      accessibilityRole={named ? 'button' : undefined}
      accessible={named}
      focusable={named}
      importantForAccessibility={named ? 'auto' : 'no'}
      onPress={onPress}
      style={styles.backdrop}
    />
  );
}

/**
 * Height of the window area covered by the Android keyboard.
 * In React Native 0.83 (fixed by 0.86.3) KeyboardAvoidingView treats `keyboardDidHide` as a keyboard at the bottom of the visible area. A modal that also covers
 * the system bars is taller than that, so its `height` behavior keeps switching between two heights and never settles.
 */
function useAndroidKeyboardOverlap(visible: boolean) {
  const [keyboardTop, setKeyboardTop] = useState<number>();
  const [windowHeight, setWindowHeight] = useState(0);

  useEffect(() => {
    if (Platform.OS !== 'android' || !visible) return undefined;
    setKeyboardTop(Keyboard.isVisible() ? Keyboard.metrics()?.screenY : undefined);
    const shown = Keyboard.addListener('keyboardDidShow', (event) => setKeyboardTop(event.endCoordinates.screenY));
    const hidden = Keyboard.addListener('keyboardDidHide', () => setKeyboardTop(undefined));
    return () => {
      shown.remove();
      hidden.remove();
      setKeyboardTop(undefined);
    };
  }, [visible]);

  return { overlap: keyboardTop === undefined ? 0 : Math.max(0, windowHeight - keyboardTop), setWindowHeight };
}

/** Panel in the middle of the screen. Long content scrolls inside the panel. */
export function Dialog({ visible, onClose, onShow, closeOnBackdrop = true, backdropLabel, insets, style, contentStyle, accessibilityRole, testID, children }: DialogProps) {
  const { styles, theme } = useOverlayStyles();
  const { overlap, setWindowHeight } = useAndroidKeyboardOverlap(visible);
  const gap = theme.spacing.xl;
  return (
    <Modal animationType="fade" navigationBarTranslucent onRequestClose={onClose} onShow={onShow} statusBarTranslucent transparent visible={visible}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        onLayout={(event) => setWindowHeight(event.nativeEvent.layout.height)}
        style={[styles.center, {
          paddingBottom: gap + Math.max(overlap, insets?.bottom ?? 0),
          paddingLeft: gap + (insets?.left ?? 0),
          paddingRight: gap + (insets?.right ?? 0),
          paddingTop: gap + (insets?.top ?? 0),
        }]}
      >
        <Backdrop label={backdropLabel} onPress={closeOnBackdrop ? onClose : undefined} />
        <View accessibilityRole={accessibilityRole} accessibilityViewIsModal style={[styles.dialog, style]} testID={testID}>
          <ScrollView contentContainerStyle={[styles.dialogContent, contentStyle]} keyboardShouldPersistTaps="handled" style={styles.dialogScroll}>
            {children}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

/** Panel attached to the bottom edge. Put a ScrollView or FlatList inside when the content can be long. */
export function BottomSheet({ visible, onClose, onShow, closeOnBackdrop = true, backdropLabel, insets, height, handle = false, style, testID, children }: BottomSheetProps) {
  const { styles, theme } = useOverlayStyles();
  return (
    <Modal animationType="slide" navigationBarTranslucent onRequestClose={onClose} onShow={onShow} statusBarTranslucent transparent visible={visible}>
      <View style={[styles.bottom, { paddingTop: insets?.top ?? 0 }]}>
        <Backdrop label={backdropLabel} onPress={closeOnBackdrop ? onClose : undefined} />
        <View
          accessibilityViewIsModal
          style={[styles.sheet, { paddingBottom: theme.spacing.lg + (insets?.bottom ?? 0) }, height !== undefined && { height }, style]}
          testID={testID}
        >
          {handle && <View accessibilityElementsHidden aria-hidden importantForAccessibility="no-hide-descendants" style={styles.handle} />}
          {children}
        </View>
      </View>
    </Modal>
  );
}

function createStyles({ colors, radii, spacing }: DesignTheme) {
  return StyleSheet.create({
    backdrop: { backgroundColor: colors.scrim, bottom: 0, left: 0, position: 'absolute', right: 0, top: 0 },
    center: { alignItems: 'center', flex: 1, justifyContent: 'center' },
    dialog: { backgroundColor: colors.surface, borderRadius: radii.lg, flexShrink: 1, maxWidth: 480, overflow: 'hidden', width: '100%' },
    dialogScroll: { flexGrow: 0 },
    dialogContent: { padding: spacing.xl },
    bottom: { flex: 1, justifyContent: 'flex-end' },
    sheet: { alignSelf: 'center', backgroundColor: colors.surface, borderTopLeftRadius: radii.lg, borderTopRightRadius: radii.lg, flexShrink: 1, maxWidth: 640, paddingHorizontal: spacing.lg, paddingTop: spacing.lg, width: '100%' },
    handle: { alignSelf: 'center', backgroundColor: colors.border, borderRadius: radii.pill, height: 4, marginBottom: spacing.md, width: 32 },
  });
}
