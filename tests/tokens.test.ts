import { describe, expect, it } from 'vitest';
import { colors, radii, spacing, typography } from '../packages/tokens/src/index';

describe('design tokens', () => {
  it('exposes stable semantic color names', () => {
    expect(colors.primary).toBe('#3867D6');
    expect(colors.surface).toBe('#FFFFFF');
  });

  it('keeps spacing and typography values usable by React Native styles', () => {
    expect(spacing.md).toBeGreaterThan(0);
    expect(radii.md).toBeGreaterThan(0);
    expect(typography.body).toBeGreaterThan(0);
  });
});
