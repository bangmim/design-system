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

import { Card, EmptyState, Input, Text } from '../packages/core/src/index';

describe('core component contracts', () => {
  beforeAll(() => {
    (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  });

  it('applies the default Text style while preserving caller styles and props', () => {
    let renderer!: ReturnType<typeof create>;
    act(() => {
      renderer = create(<Text accessibilityRole="header" style={{ color: 'red' }}>제목</Text>);
    });

    const text = renderer.root.findByType('text');
    expect(text.props.children).toBe('제목');
    expect(text.props.accessibilityRole).toBe('header');
    expect(text.props.style).toEqual([
      expect.objectContaining({ color: '#17212B', fontSize: 16, lineHeight: 24 }),
      { color: 'red' },
    ]);
  });

  it('renders Card with the shared surface contract and caller content', () => {
    let renderer!: ReturnType<typeof create>;
    act(() => {
      renderer = create(<Card testID="summary" style={{ marginTop: 8 }}><Text>요약</Text></Card>);
    });

    const card = renderer.root.findByType('view');
    expect(card.props.testID).toBe('summary');
    expect(card.props.style).toEqual([
      expect.objectContaining({ backgroundColor: '#FFFFFF', borderWidth: 1, borderRadius: 18 }),
      { marginTop: 8 },
    ]);
    expect(card.findByType('text').props.children).toBe('요약');
  });

  it('exposes the Input placeholder, accessibility role, and default contrast color', () => {
    let renderer!: ReturnType<typeof create>;
    act(() => {
      renderer = create(<Input placeholder="메모" value="" onChangeText={() => undefined} />);
    });

    const input = renderer.root.findByType('text-input');
    expect(input.props.placeholder).toBe('메모');
    expect(input.props.accessibilityRole).toBe('text');
    expect(input.props.placeholderTextColor).toBe('#5F6B76');
    expect(input.props.style).toEqual([
      expect.objectContaining({ borderColor: '#DCE3E8', minHeight: 48 }),
      undefined,
    ]);
  });

  it('renders EmptyState title with the shared empty surface contract', () => {
    let renderer!: ReturnType<typeof create>;
    act(() => {
      renderer = create(<EmptyState title="아직 기록이 없습니다" />);
    });

    const emptyState = renderer.root.findByType('view');
    expect(emptyState.props.style).toEqual([
      expect.objectContaining({ backgroundColor: '#F5F7F9', minHeight: 120 }),
      undefined,
    ]);
    expect(emptyState.findByType('text').props.children).toBe('아직 기록이 없습니다');
  });
});
