import { describe, expect, it } from 'vitest';
import { defaultWebColors, type WebColors } from '../packages/web/src/index';
// @ts-expect-error plain JS module shared with the preview page
import { calculator, gameting } from '../apps/web-preview/themes.mjs';

type Rgb = [number, number, number];

function parseHex(hex: string): Rgb {
  const value = hex.replace('#', '');
  return [0, 2, 4].map((start) => parseInt(value.slice(start, start + 2), 16)) as Rgb;
}

/** Same math as `color-mix(in srgb, <color> <percent>%, <base>)`. */
function mix(color: Rgb, percent: number, base: Rgb): Rgb {
  return color.map((channel, index) => Math.round(channel * (percent / 100) + base[index] * (1 - percent / 100))) as Rgb;
}

function luminance([r, g, b]: Rgb) {
  const linear = (channel: number) => {
    const value = channel / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
}

function contrast(a: Rgb, b: Rgb) {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

/** Resolves a theme the way the browser does: overrides on top of defaults, soft fill from primary. */
function resolve(overrides: Partial<WebColors>) {
  const merged = { ...defaultWebColors, ...overrides };
  const soft = merged.primarySoft.startsWith('#') ? parseHex(merged.primarySoft) : mix(parseHex(merged.primary), 12, parseHex('#FFFFFF'));
  return { ...Object.fromEntries(Object.entries(merged).filter(([, value]) => value.startsWith('#')).map(([name, value]) => [name, parseHex(value)])), primarySoft: soft } as Record<keyof WebColors, Rgb>;
}

// Every text-on-background pair the component classes draw.
const pairs: Array<[string, keyof WebColors, keyof WebColors]> = [
  ['primary button / brand card text', 'onPrimary', 'primary'],
  ['primary button hover', 'onPrimary', 'primaryPressed'],
  ['secondary button, current tab, emphasized cell', 'primary', 'surface'],
  ['current tab on a canvas page', 'primary', 'canvas'],
  ['body text', 'ink', 'surface'],
  ['body text on canvas', 'ink', 'canvas'],
  ['muted text, table header, nav item', 'muted', 'surface'],
  ['muted text on canvas card', 'muted', 'canvas'],
  ['current pill', 'primaryPressed', 'primarySoft'],
  ['soft notice card', 'ink', 'primarySoft'],
];

const themes: Array<[string, Partial<WebColors>]> = [
  ['기본', {}],
  ['게임팅', gameting.colors],
  ['지원금 계산기', calculator.colors],
];

describe('design-web text contrast (WCAG 1.4.3, 4.5:1)', () => {
  for (const [themeName, overrides] of themes) {
    const theme = resolve(overrides);
    for (const [usage, text, background] of pairs) {
      it(`${themeName}: ${usage}`, () => {
        expect(contrast(theme[text], theme[background])).toBeGreaterThanOrEqual(4.5);
      });
    }
  }
});
