import React from 'react';
import { act, create } from 'react-test-renderer';
import { beforeAll, describe, expect, it, vi } from 'vitest';

vi.mock('react-native', () => {
  const host = (name: string) => ({ children, ...props }: { children?: React.ReactNode; [key: string]: unknown }) => (
    React.createElement(name, props, children)
  );

  return {
    ActivityIndicator: host('activity-indicator'),
    Pressable: host('pressable'),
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

import { Button, Card, createDesignTheme, defaultDesignTheme, DesignThemeProvider, EmptyState, Input, Text } from '../packages/core/src/index';

const flatten = (style: unknown): Record<string, unknown> =>
  Array.isArray(style) ? Object.assign({}, ...style.filter(Boolean).map(flatten)) : ((style as Record<string, unknown>) ?? {});

describe('design theme', () => {
  beforeAll(() => {
    (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  });

  it('keeps the default theme when no provider is used', () => {
    expect(createDesignTheme()).toEqual(defaultDesignTheme);
    expect(defaultDesignTheme.colors.onPrimary).toBe('#FFFFFF');
    expect(defaultDesignTheme.sizes.controlHeight).toBe(48);
  });

  it('merges partial overrides without dropping other tokens', () => {
    const theme = createDesignTheme({ colors: { primary: '#78977F' }, typography: { body: 20 } });
    expect(theme.colors.primary).toBe('#78977F');
    expect(theme.colors.ink).toBe(defaultDesignTheme.colors.ink);
    expect(theme.typography.body).toBe(20);
    expect(theme.typography.caption).toBe(defaultDesignTheme.typography.caption);
  });

  it('applies dark colors and larger sizes from the provider to every component', () => {
    const dark = {
      colors: { ink: '#FFFFFF', surface: '#1C1C1E', border: '#38383A', primary: '#78977F', onPrimary: '#000000', muted: '#8E8E93' },
      typography: { body: 20, bodyLineHeight: 28, button: 22 },
      sizes: { controlHeight: 72 },
    };
    let renderer!: ReturnType<typeof create>;
    act(() => {
      renderer = create(
        <DesignThemeProvider theme={dark}>
          <Card testID="card"><Text>본문</Text></Card>
          <Button label="저장" onPress={() => undefined} />
          <Input placeholder="메모" />
        </DesignThemeProvider>,
      );
    });

    const card = renderer.root.findByType('view');
    expect(flatten(card.props.style)).toMatchObject({ backgroundColor: '#1C1C1E', borderColor: '#38383A' });

    const body = renderer.root.findAllByType('text').find((node) => node.props.children === '본문')!;
    expect(flatten(body.props.style)).toMatchObject({ color: '#FFFFFF', fontSize: 20, lineHeight: 28 });

    const button = renderer.root.findByType('pressable');
    const buttonStyle = flatten((button.props.style as (state: { pressed: boolean }) => unknown)({ pressed: false }));
    expect(buttonStyle).toMatchObject({ backgroundColor: '#78977F', minHeight: 72 });
    const label = renderer.root.findAllByType('text').find((node) => node.props.children === '저장')!;
    expect(flatten(label.props.style)).toMatchObject({ color: '#000000', fontSize: 22 });

    const input = renderer.root.findByType('text-input');
    expect(input.props.placeholderTextColor).toBe('#8E8E93');
    expect(flatten(input.props.style)).toMatchObject({ color: '#FFFFFF', minHeight: 72, fontSize: 20 });
  });

  const render = (element: React.ReactElement) => {
    let renderer!: ReturnType<typeof create>;
    act(() => { renderer = create(element); });
    return renderer.root;
  };
  const pressableStyle = (root: ReturnType<typeof render>, pressed = false) =>
    flatten((root.findByType('pressable').props.style as (state: { pressed: boolean }) => unknown)({ pressed }));

  it('keeps the 0.2.0 look when an app passes nothing new', () => {
    const base = { alignItems: 'center', borderRadius: 12, justifyContent: 'center', minHeight: 48, paddingHorizontal: 24 };
    const label = { color: '#17212B', fontSize: 16, lineHeight: 24, fontWeight: '700' };
    const primary = render(<Button label="저장" />);
    expect(pressableStyle(primary)).toEqual({ ...base, backgroundColor: '#3867D6' });
    expect(pressableStyle(primary, true)).toEqual({ ...base, backgroundColor: '#2F56B7' });
    expect(flatten(primary.findByType('text').props.style)).toEqual({ ...label, color: '#FFFFFF' });

    const secondary = render(<Button label="취소" variant="secondary" small />);
    expect(pressableStyle(secondary)).toEqual({ ...base, minHeight: 38, paddingHorizontal: 16, backgroundColor: '#F5F7F9' });
    expect(flatten(secondary.findByType('text').props.style)).toEqual({ ...label, fontSize: 13 });

    const empty = render(<EmptyState title="없음" />);
    expect(flatten(empty.findByType('view').props.style)).toEqual({ alignItems: 'center', backgroundColor: '#F5F7F9', borderRadius: 12, justifyContent: 'center', minHeight: 120, padding: 16 });
  });

  it('uses canvas for subtle fills until the app sets subtle', () => {
    expect(createDesignTheme({ colors: { canvas: '#111111' } }).colors.subtle).toBe('#111111');
    const colors = { canvas: '#F6F7F2', subtle: '#E8EEE5' };
    expect(createDesignTheme({ colors }).colors).toMatchObject(colors);
    const root = render(<DesignThemeProvider theme={{ colors }}><Button label="취소" variant="secondary" /></DesignThemeProvider>);
    expect(pressableStyle(root).backgroundColor).toBe('#E8EEE5');
  });

  it('gives button icons the label color and size, and hides them from assistive technology', () => {
    const icon = vi.fn(() => null);
    const root = render(<Button label="공유" icon={icon} />);
    expect(icon).toHaveBeenLastCalledWith({ color: '#FFFFFF', size: 20 });
    expect(root.findByType('view').props['aria-hidden']).toBe(true);
    expect(root.findByType('pressable').props.accessibilityLabel).toBe('공유');
    expect(pressableStyle(root)).toMatchObject({ flexDirection: 'row', gap: 8 });

    render(<Button label="공유" small variant="plain" icon={icon} />);
    expect(icon).toHaveBeenLastCalledWith({ color: '#17212B', size: 16 });

    icon.mockClear();
    render(<Button label="공유" loading icon={icon} />);
    expect(icon).not.toHaveBeenCalled();
  });

  it('keeps default text readable (WCAG 4.5:1)', () => {
    const luminance = (hex: string) => [1, 3, 5]
      .map((start) => parseInt(hex.slice(start, start + 2), 16) / 255)
      .map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4))
      .reduce((sum, value, index) => sum + value * [0.2126, 0.7152, 0.0722][index], 0);
    const contrast = (a: string, b: string) => {
      const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
      return (light + 0.05) / (dark + 0.05);
    };
    const { colors } = defaultDesignTheme;
    for (const [text, background] of [[colors.ink, colors.surface], [colors.ink, colors.subtle], [colors.muted, colors.surface], [colors.muted, colors.subtle], [colors.onPrimary, colors.primary], [colors.onPrimary, colors.primaryPressed]]) {
      expect(contrast(text, background)).toBeGreaterThanOrEqual(4.5);
    }
  });
});
