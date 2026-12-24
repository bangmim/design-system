import React from 'react';
import { act, create } from 'react-test-renderer';
import { beforeEach, beforeAll, describe, expect, it, vi } from 'vitest';

vi.mock('react-native', () => {
  const host = (name: string) => ({ children, ...props }: { children?: React.ReactNode; [key: string]: unknown }) => (
    React.createElement(name, props, children)
  );

  return {
    ActivityIndicator: host('activity-indicator'),
    Pressable: ({ children, style, ...props }: { children?: React.ReactNode; style?: unknown; [key: string]: unknown }) => (
      React.createElement('pressable', {
        ...props,
        style: typeof style === 'function' ? style({ pressed: false }) : style,
      }, children)
    ),
    KeyboardAvoidingView: host('keyboard-avoiding-view'),
    Modal: host('modal'),
    Platform: { OS: 'android' },
    ScrollView: host('scroll-view'),
    StyleSheet: { create: (styles: unknown) => styles },
    Text: host('text'),
    TextInput: host('text-input'),
    View: host('view'),
  };
});

import { Button } from '../packages/core/src/index';

describe('Button component', () => {
  beforeAll(() => {
    (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  });

  beforeEach(() => vi.clearAllMocks());

  it('renders label content and button accessibility props', () => {
    const onPress = () => undefined;
    let renderer!: ReturnType<typeof create>;
    act(() => {
      renderer = create(<Button label="저장" onPress={onPress} />);
    });

    const pressable = renderer.root.findByType('pressable');
    const text = renderer.root.findByType('text');

    expect(text.props.children).toBe('저장');
    expect(pressable.props.accessibilityRole).toBe('button');
    expect(pressable.props.accessibilityLabel).toBe('저장');
    expect(pressable.props.accessibilityState).toEqual({ disabled: false, busy: false });
    expect(pressable.props.onPress).toBe(onPress);
    expect(pressable.props.style).toEqual(
      expect.arrayContaining([expect.objectContaining({ backgroundColor: '#3867D6' })]),
    );
  });

  it('renders loading state and merges caller accessibility state', () => {
    let renderer!: ReturnType<typeof create>;
    act(() => {
      renderer = create(
        <Button label="저장" loading accessibilityState={{ expanded: true }} onPress={() => undefined} />,
      );
    });

    const pressable = renderer.root.findByType('pressable');
    expect(renderer.root.findByType('activity-indicator')).toBeTruthy();
    expect(pressable.props.disabled).toBe(true);
    expect(pressable.props.accessibilityState).toEqual({ expanded: true, disabled: true, busy: true });
  });

  it('applies small secondary style to children content', () => {
    let renderer!: ReturnType<typeof create>;
    act(() => {
      renderer = create(
        <Button variant="secondary" small accessibilityLabel="더 보기" onPress={() => undefined}>
          더 보기
        </Button>,
      );
    });

    const pressable = renderer.root.findByType('pressable');
    const text = renderer.root.findByType('text');
    expect(text.props.children).toBe('더 보기');
    expect(pressable.props.accessibilityLabel).toBe('더 보기');
    expect(pressable.props.style).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ backgroundColor: '#F5F7F9' }),
        expect.objectContaining({ minHeight: 38 }),
      ]),
    );
  });

  it('keeps explicit labels and disabled state for plain buttons', () => {
    let renderer!: ReturnType<typeof create>;
    act(() => {
      renderer = create(
        <Button variant="plain" disabled accessibilityLabel="닫기" onPress={() => undefined}>
          닫기
        </Button>,
      );
    });

    const pressable = renderer.root.findByType('pressable');
    expect(pressable.props.accessibilityLabel).toBe('닫기');
    expect(pressable.props.disabled).toBe(true);
    expect(pressable.props.accessibilityState).toEqual({ disabled: true, busy: false });
    expect(pressable.props.style).toEqual(
      expect.arrayContaining([expect.objectContaining({ opacity: 0.5 })]),
    );
  });
});
