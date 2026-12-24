import React from 'react';
import { act, create, type ReactTestInstance } from 'react-test-renderer';
import { beforeAll, describe, expect, it, vi } from 'vitest';

vi.mock('react-native', () => {
  const host = (name: string) => ({ children, ...props }: { children?: React.ReactNode; [key: string]: unknown }) => (
    React.createElement(name, props, children)
  );
  return {
    ActivityIndicator: host('activity-indicator'),
    KeyboardAvoidingView: host('keyboard-avoiding-view'),
    Modal: ({ visible, children, ...props }: { visible: boolean; children?: React.ReactNode }) => (visible ? React.createElement('modal', props, children) : null),
    Platform: { OS: 'android' },
    Pressable: host('pressable'),
    ScrollView: host('scroll-view'),
    StyleSheet: { create: (styles: unknown) => styles },
    Text: host('text'),
    TextInput: host('text-input'),
    View: host('view'),
  };
});

import { BottomSheet, DesignThemeProvider, Dialog, Screen, Text } from '../packages/core/src/index';

const flatten = (style: unknown): Record<string, unknown> =>
  Array.isArray(style) ? Object.assign({}, ...style.filter(Boolean).map(flatten)) : ((style || {}) as Record<string, unknown>);
const render = (element: React.ReactElement) => {
  let renderer!: ReturnType<typeof create>;
  act(() => { renderer = create(element); });
  return renderer.root;
};
const panel = (root: ReactTestInstance) => root.find((node) => node.type === ('view' as never) && node.props.testID === 'panel');

beforeAll(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
});

describe.each([['Dialog', Dialog], ['BottomSheet', BottomSheet]] as const)('%s', (_name, Overlay) => {
  it('renders nothing while hidden', () => {
    expect(render(<Overlay visible={false} onClose={() => undefined}><Text>내용</Text></Overlay>).findAllByType('modal' as never)).toHaveLength(0);
  });

  it('closes from the back button and from a press outside', () => {
    const onClose = vi.fn();
    const root = render(<Overlay visible onClose={onClose}><Text>내용</Text></Overlay>);
    root.findByType('modal' as never).props.onRequestClose();
    root.findByType('pressable' as never).props.onPress();
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('can ignore a press outside while the back button still closes', () => {
    const onClose = vi.fn();
    const root = render(<Overlay visible closeOnBackdrop={false} backdropLabel="닫기" onClose={onClose}><Text>내용</Text></Overlay>);
    const backdrop = root.findByType('pressable' as never);
    expect(backdrop.props.onPress).toBeUndefined();
    expect(backdrop.props.accessible).toBe(false);
    root.findByType('modal' as never).props.onRequestClose();
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('names the outside area only when the app asks for it', () => {
    const plain = render(<Overlay visible onClose={() => undefined} />).findByType('pressable' as never);
    expect(plain.props).toMatchObject({ accessible: false, focusable: false, importantForAccessibility: 'no' });
    const named = render(<Overlay visible backdropLabel="닫기" onClose={() => undefined} />).findByType('pressable' as never);
    expect(named.props).toMatchObject({ accessible: true, accessibilityLabel: '닫기', accessibilityRole: 'button' });
  });

  it('uses app colors and lets the app change the frame', () => {
    const root = render(
      <DesignThemeProvider theme={{ colors: { surface: '#1C1C1E', scrim: 'rgba(16,39,32,.38)' } }}>
        <Overlay visible testID="panel" style={{ maxWidth: 410 }} onClose={() => undefined} />
      </DesignThemeProvider>,
    );
    expect(flatten(panel(root).props.style)).toMatchObject({ backgroundColor: '#1C1C1E', maxWidth: 410 });
    expect(panel(root).props.accessibilityViewIsModal).toBe(true);
    expect(flatten(root.findByType('pressable' as never).props.style).backgroundColor).toBe('rgba(16,39,32,.38)');
  });
});

it('keeps the dialog clear of system bars', () => {
  const root = render(<Dialog visible insets={{ top: 40, bottom: 34 }} onClose={() => undefined} />);
  expect(flatten(root.findByType('keyboard-avoiding-view' as never).props.style)).toMatchObject({ paddingTop: 64, paddingBottom: 58, paddingLeft: 24 });
});

it('adds the bottom inset to the sheet and shows the handle on request', () => {
  const root = render(<BottomSheet visible handle height="80%" testID="panel" insets={{ bottom: 34 }} onClose={() => undefined} />);
  expect(flatten(panel(root).props.style)).toMatchObject({ height: '80%', paddingBottom: 50 });
  expect(panel(root).findAll((node) => node.type === ('view' as never) && node.props['aria-hidden'] === true)).toHaveLength(1);
});

describe('Screen', () => {
  it('fills the background and pads only the given edges', () => {
    const root = render(<Screen testID="panel" insets={{ top: 40 }}><Text>내용</Text></Screen>);
    expect(flatten(panel(root).props.style)).toEqual({ flex: 1, backgroundColor: '#F5F7F9', paddingTop: 40, paddingBottom: 0, paddingLeft: 0, paddingRight: 0 });
    expect(root.findAllByType('scroll-view' as never)).toHaveLength(0);
  });

  it('scrolls and limits the width when asked', () => {
    const root = render(<Screen scroll maxWidth={480} contentStyle={{ padding: 20 }}><Text>내용</Text></Screen>);
    expect(flatten(root.findByType('scroll-view' as never).props.contentContainerStyle)).toEqual({ flexGrow: 1, alignSelf: 'center', maxWidth: 480, width: '100%', padding: 20 });
  });
});
