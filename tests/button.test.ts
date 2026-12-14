import { describe, expect, it } from 'vitest';
import {
  getButtonAccessibilityLabel,
  getButtonAccessibilityState,
  getButtonContent,
} from '../packages/core/src/button';

describe('Button contract helpers', () => {
  it('keeps label compatibility and prefers children when provided', () => {
    expect(getButtonContent(undefined, '확인')).toBe('확인');
    expect(getButtonContent('저장', '확인')).toBe('저장');
  });

  it('uses an explicit accessibility label before string content', () => {
    expect(getButtonAccessibilityLabel('저장', undefined)).toBe('저장');
    expect(getButtonAccessibilityLabel('저장', '저장 버튼')).toBe('저장 버튼');
    expect(getButtonAccessibilityLabel(42, undefined)).toBeUndefined();
  });

  it('merges caller state and marks loading buttons disabled and busy', () => {
    expect(getButtonAccessibilityState({ expanded: true }, false, true)).toEqual({
      expanded: true,
      disabled: true,
      busy: true,
    });
    expect(getButtonAccessibilityState(undefined, true, false)).toEqual({ disabled: true, busy: false });
  });
});
