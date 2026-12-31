import React from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { beforeAll, describe, expect, it } from 'vitest';
import { colors, radii, spacing, typography } from '../packages/tokens/src/index';
import {
  Button,
  Card,
  Input,
  Nav,
  Table,
  buttonClassName,
  cardClassName,
  cssRule,
  defaultCssVariables,
  inputClassName,
  isCurrentPath,
  themeVariables,
} from '../packages/web/src/index';

function render(element: React.ReactElement) {
  let renderer: ReactTestRenderer | undefined;
  act(() => {
    renderer = create(element);
  });
  return renderer!;
}

describe('design-web CSS variables', () => {
  beforeAll(() => {
    (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  });

  it('carries every design token as a --ds-* variable', () => {
    const vars = defaultCssVariables();
    expect(vars['--ds-color-primary']).toBe(colors.primary);
    expect(vars['--ds-color-primary-pressed']).toBe(colors.primaryPressed);
    for (const name of Object.keys(colors)) {
      const kebab = name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
      expect(vars[`--ds-color-${kebab}`]).toBe(colors[name as keyof typeof colors]);
    }
    for (const [name, value] of Object.entries(spacing)) expect(vars[`--ds-space-${name}`]).toBe(`${value}px`);
    for (const [name, value] of Object.entries(radii)) expect(vars[`--ds-radius-${name}`]).toBe(`${value}px`);
    for (const [name, value] of Object.entries(typography)) expect(vars[`--ds-font-size-${name}`]).toBe(`${value}px`);
  });

  it('returns only the values a site overrides', () => {
    expect(themeVariables({ colors: { primary: '#3442C4', primaryPressed: '#1C1F4A' }, sizes: { controlRadius: '6px' } })).toEqual({
      '--ds-color-primary': '#3442C4',
      '--ds-color-primary-pressed': '#1C1F4A',
      '--ds-control-radius': '6px',
    });
    expect(themeVariables({})).toEqual({});
    expect(cssRule(':root', { '--ds-color-primary': '#000' })).toBe(':root {\n  --ds-color-primary: #000;\n}\n');
  });
});

describe('design-web components', () => {
  it('renders a native button that does not submit forms by default', () => {
    const tree = render(<Button>계산하기</Button>).toJSON() as { type: string; props: Record<string, unknown> };
    expect(tree.type).toBe('button');
    expect(tree.props.type).toBe('button');
    expect(tree.props.className).toBe('ds-button ds-button--primary');
  });

  it('keeps button variants, sizes and site classes, and shares them with links', () => {
    const tree = render(<Button type="submit" variant="secondary" size="sm" className="w-full" disabled>복사</Button>).toJSON() as {
      props: Record<string, unknown>;
    };
    expect(tree.props).toMatchObject({ type: 'submit', disabled: true, className: 'ds-button ds-button--secondary ds-button--sm w-full' });
    expect(buttonClassName({ variant: 'secondary' })).toBe('ds-button ds-button--secondary');
  });

  it('renders inputs with a compact option and a class for select', () => {
    const tree = render(<Input compact aria-invalid="true" defaultValue="0" />).toJSON() as { type: string; props: Record<string, unknown> };
    expect(tree.type).toBe('input');
    expect(tree.props).toMatchObject({ className: 'ds-input ds-input--compact', 'aria-invalid': 'true' });
    expect(inputClassName()).toBe('ds-input');
  });

  it('renders card tones on the chosen element', () => {
    const tree = render(<Card as="li" tone="canvas" dashed compact>내용</Card>).toJSON() as { type: string; props: Record<string, unknown> };
    expect(tree.type).toBe('li');
    expect(tree.props.className).toBe('ds-card ds-card--canvas ds-card--dashed ds-card--compact');
    expect(cardClassName({ tone: 'brand' })).toBe('ds-card ds-card--brand');
    expect(cardClassName()).toBe('ds-card ds-card--surface');
  });

  it('wraps tables for narrow screens and makes the scroll area reachable by keyboard only when named', () => {
    const plain = render(<Table><tbody><tr><td>1</td></tr></tbody></Table>).toJSON() as {
      props: Record<string, unknown>;
      children: Array<{ type: string; props: Record<string, unknown> }>;
    };
    expect(plain.props).toEqual({ className: 'ds-table-wrap' });
    expect(plain.children[0]).toMatchObject({ type: 'table', props: { className: 'ds-table' } });

    const named = render(<Table boxed scrollLabel="비교 표"><tbody /></Table>).toJSON() as { props: Record<string, unknown> };
    expect(named.props).toEqual({ className: 'ds-table-wrap ds-table-wrap--boxed', role: 'region', 'aria-label': '비교 표', tabIndex: 0 });
  });
});

describe('design-web Nav', () => {
  const items = [
    { href: '/childbirth/', label: '출산지원금' },
    { href: '/unemployment/', label: '실업급여' },
  ];

  it('marks only the page being shown with aria-current', () => {
    const renderer = render(<Nav label="계산기" variant="pills" items={items} current="/unemployment" />);
    const links = renderer.root.findAllByType('a');
    expect(links.map((link) => link.props['aria-current'])).toEqual([undefined, 'page']);
    expect(renderer.root.findByType('nav').props).toMatchObject({ 'aria-label': '계산기', className: 'ds-nav ds-nav--pills' });
  });

  it('marks nothing when no item matches, like the game landing page', () => {
    const renderer = render(<Nav label="게임 메뉴" items={[{ href: '/tempal/coupon/', label: '쿠폰' }]} current="/tempal/" match="prefix" />);
    expect(renderer.root.findByType('a').props['aria-current']).toBeUndefined();
  });

  it('uses the site link component, such as Next.js Link', () => {
    const SiteLink = ({ href, children, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => (
      <a data-site-link href={href} {...props}>{children}</a>
    );
    const renderer = render(<Nav label="메뉴" items={items} current="/childbirth/" linkComponent={SiteLink} />);
    const link = renderer.root.findAllByType(SiteLink)[0];
    expect(link.props).toMatchObject({ href: '/childbirth/', className: 'ds-nav__item', 'aria-current': 'page' });
  });

  it('compares paths without trailing slash, query or hash', () => {
    expect(isCurrentPath('/unemployment', '/unemployment/')).toBe(true);
    expect(isCurrentPath('/unemployment/?a=1#top', '/unemployment/')).toBe(true);
    expect(isCurrentPath('/tempal/coupon/', '/tempal/')).toBe(false);
    expect(isCurrentPath('/tempal/coupon/', '/tempal/', 'prefix')).toBe(true);
    expect(isCurrentPath(null, '/')).toBe(false);
  });
});
