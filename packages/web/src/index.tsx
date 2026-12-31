import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  ElementType,
  HTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
  TableHTMLAttributes,
} from 'react';

export {
  cssRule,
  defaultCssVariables,
  defaultWebColors,
  defaultWebSizes,
  themeVariables,
  type WebColors,
  type WebSizes,
  type WebThemeOverrides,
} from './theme';

const join = (...names: Array<string | false | null | undefined>) => names.filter(Boolean).join(' ');

/* Button ------------------------------------------------------------------ */

export type ButtonVariant = 'primary' | 'secondary';
export type ButtonSize = 'md' | 'sm';
export type ButtonStyleOptions = { variant?: ButtonVariant; size?: ButtonSize; className?: string };

/** Class names of a Button, for links that should look like one (`<Link className={buttonClassName()}>`). */
export function buttonClassName({ variant = 'primary', size = 'md', className }: ButtonStyleOptions = {}) {
  return join('ds-button', `ds-button--${variant}`, size === 'sm' && 'ds-button--sm', className);
}

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

export function Button({ variant, size, className, type = 'button', ...props }: ButtonProps) {
  return <button type={type} className={buttonClassName({ variant, size, className })} {...props} />;
}

/* Input ------------------------------------------------------------------- */

export type InputStyleOptions = { compact?: boolean; className?: string };

/** Class names of an Input. Also fits `<select>` and `<textarea>`. */
export function inputClassName({ compact = false, className }: InputStyleOptions = {}) {
  return join('ds-input', compact && 'ds-input--compact', className);
}

export type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  /** Smaller field (40px, 14px text). Text under 16px makes iPhone Safari zoom in on focus. */
  compact?: boolean;
};

export function Input({ compact, className, ...props }: InputProps) {
  return <input className={inputClassName({ compact, className })} {...props} />;
}

/* Card -------------------------------------------------------------------- */

export type CardTone = 'surface' | 'canvas' | 'soft' | 'brand';
export type CardStyleOptions = {
  /** `surface` white box with a line (default), `canvas` grey stat box, `soft` light notice, `brand` filled with the primary color. */
  tone?: CardTone;
  /** Dashed line, for empty states. */
  dashed?: boolean;
  /** Smaller inner space (12px). */
  compact?: boolean;
  className?: string;
};

/** Class names of a Card, for links that should look like one. */
export function cardClassName({ tone = 'surface', dashed = false, compact = false, className }: CardStyleOptions = {}) {
  return join('ds-card', `ds-card--${tone}`, dashed && 'ds-card--dashed', compact && 'ds-card--compact', className);
}

export type CardProps = HTMLAttributes<HTMLElement> & Omit<CardStyleOptions, 'className'> & {
  /** Element to render, e.g. `section` or `li`. Default `div`. */
  as?: 'div' | 'section' | 'article' | 'li' | 'aside';
};

export function Card({ as: Element = 'div', tone, dashed, compact, className, ...props }: CardProps) {
  return <Element className={cardClassName({ tone, dashed, compact, className })} {...props} />;
}

/* Table ------------------------------------------------------------------- */

/** Class names for table cells: right-aligned numbers and the highlighted value. */
export const tableCellClassName = {
  number: 'ds-table__number',
  emphasis: 'ds-table__emphasis',
} as const;

export type TableProps = TableHTMLAttributes<HTMLTableElement> & {
  /** Line around the table and a filled header row. */
  boxed?: boolean;
  /**
   * Name of the scroll area. When given, a table wider than the screen can be
   * scrolled with the keyboard (the area gets focus with Tab).
   */
  scrollLabel?: string;
};

export function Table({ boxed = false, scrollLabel, className, ...props }: TableProps) {
  const region = scrollLabel ? { role: 'region', 'aria-label': scrollLabel, tabIndex: 0 } : {};
  return (
    <div className={join('ds-table-wrap', boxed && 'ds-table-wrap--boxed')} {...region}>
      <table className={join('ds-table', boxed && 'ds-table--boxed', className)} {...props} />
    </div>
  );
}

/* Nav --------------------------------------------------------------------- */

export type NavItem = { href: string; label: ReactNode };
export type NavMatch = 'exact' | 'prefix';
export type NavVariant = 'tabs' | 'pills';

function normalizePath(path: string) {
  const bare = path.split(/[?#]/)[0] || '/';
  return bare.endsWith('/') ? bare : `${bare}/`;
}

/**
 * Whether `href` is the page being shown. Trailing slashes, `?query` and `#hash` are ignored.
 * `prefix` also marks the item current on its sub pages (`/a/b/` under `/a/`).
 */
export function isCurrentPath(current: string | null | undefined, href: string, match: NavMatch = 'exact') {
  if (current == null) return false;
  const path = normalizePath(current);
  const target = normalizePath(href);
  return match === 'prefix' ? path.startsWith(target) : path === target;
}

type NavLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & { href: string };

export type NavProps = Omit<HTMLAttributes<HTMLElement>, 'children'> & {
  items: NavItem[];
  /** Path of the page being shown, e.g. `usePathname()` in Next.js. */
  current?: string | null;
  match?: NavMatch;
  /** `tabs` underline (default) or `pills` filled. */
  variant?: NavVariant;
  /** Name read by screen readers, e.g. "계산기". */
  label: string;
  /** Link element, e.g. Next.js `Link`. Default `a`. */
  linkComponent?: ElementType<NavLinkProps>;
};

export function Nav({ items, current, match = 'exact', variant = 'tabs', label, linkComponent: Link = 'a', className, ...props }: NavProps) {
  return (
    <nav aria-label={label} className={join('ds-nav', `ds-nav--${variant}`, className)} {...props}>
      <ul className="ds-nav__list">
        {items.map((item) => {
          const active = isCurrentPath(current, item.href, match);
          return (
            <li key={item.href} className="ds-nav__entry">
              <Link href={item.href} className="ds-nav__item" aria-current={active ? 'page' : undefined}>
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
