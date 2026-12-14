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
    StyleSheet: { create: (styles: unknown) => styles },
    Text: host('text'),
    TextInput: host('text-input'),
    View: host('view'),
  };
});

import { Button, Card, createDesignTheme, defaultDesignTheme, DesignThemeProvider, Input, Text } from '../packages/core/src/index';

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
});
