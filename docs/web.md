# 웹 부품 (`@bangmim/design-web`)

Next.js 같은 React 웹사이트에서 쓰는 부품입니다. React Native 변환 설정이 필요 없습니다.
모양은 모두 CSS 변수(`--ds-*`)와 CSS 클래스(`ds-*`)로 만들어서, React 가 아닌 사이트(예: Vue)도 `styles.css` 와 클래스 이름만으로 같은 모양을 쓸 수 있습니다.

## 설치

```bash
npm install @bangmim/design-tokens@0.4.1 @bangmim/design-web@0.4.1
```

```tsx
// app/layout.tsx
import '@bangmim/design-web/styles.css';
```

- `styles.css` = CSS 변수 + 부품 클래스. 변수만 필요하면 `tokens.css`.
- `react` 는 사이트가 설치한 것을 씁니다(19.2 이상). 부품은 훅을 쓰지 않아 서버 컴포넌트에서도 됩니다.

## 부품

| 부품 | 주요 props | 링크에 같은 모양 |
| --- | --- | --- |
| `Button` | `variant`(`primary` · `secondary`), `size`(`md` · `sm`). 기본 `type="button"` | `buttonClassName()` |
| `Input` | `compact`(40px·14px). `aria-invalid="true"` 면 빨간 테두리 | `<select>` 에 `inputClassName()` |
| `Card` | `tone`(`surface` · `canvas` · `soft` · `brand`), `dashed`, `compact`, `as` | `cardClassName()` |
| `Table` | `boxed`(테두리 상자), `scrollLabel`(넓은 표를 키보드로 넘기기) | 칸: `tableCellClassName.number` · `.emphasis` |
| `Nav` | `items`, `current`, `match`(`exact` · `prefix`), `variant`(`tabs` · `pills`), `label`, `linkComponent` | — |

```tsx
'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Nav } from '@bangmim/design-web';

export function SiteNav() {
  return (
    <Nav
      label="계산기"
      variant="pills"
      linkComponent={Link}
      current={usePathname()}
      items={[
        { href: '/childbirth/', label: '출산지원금' },
        { href: '/unemployment/', label: '실업급여' },
      ]}
    />
  );
}
```

`current` 와 같은 주소의 항목에만 `aria-current="page"` 를 붙입니다(끝 `/`·`?`·`#` 무시). `match="prefix"` 면 하위 주소에서도 표시합니다. 맞는 항목이 없으면 아무것도 표시하지 않습니다.

## 사이트 색 바꾸기

변수만 바꿉니다. 바꾸지 않은 값은 토큰 기본값을 씁니다.

```css
/* 사이트 CSS (레이어 밖에 쓰면 패키지 기본값보다 우선) */
:root {
  --ds-color-primary: #3442c4;
  --ds-color-primary-pressed: #1c1f4a;
  --ds-control-radius: 6px;
}
```

또는 React 에서:

```tsx
import { themeVariables } from '@bangmim/design-web';

<html style={themeVariables({ colors: { primary: '#3442c4' }, sizes: { controlRadius: '6px' } })}>
```

- 색: `ink` `muted` `surface` `canvas` `border` `primary` `primaryPressed` `onPrimary` `primarySoft` `danger` `success` → `--ds-color-<이름>`(예: `--ds-color-primary-pressed`).
- 크기: `controlHeight` `controlHeightSmall` `inputHeight` `inputHeightSmall` `inputFontSizeSmall` `controlRadius` `cardRadius` `cardPadding` `buttonFontSize` `navFontSize` → `--ds-<이름>`.
- 고정 토큰: `--ds-space-*` `--ds-radius-*` `--ds-font-size-*`.
- `primarySoft` 는 기본으로 `primary` 를 12% 섞은 색이라 `primary` 만 바꿔도 따라갑니다. `:root`(또는 `html`)에서 바꿀 때 그렇습니다.
- 사이트 색 묶음은 패키지에 넣지 않고 각 사이트가 갖습니다. 미리보기의 게임팅·계산기 색은 `apps/web-preview/themes.mjs` 에 있습니다.

### Tailwind 4 와 함께

부품 클래스는 `@layer components` 에 있어 Tailwind 유틸리티(`w-full sm:w-auto` 등)가 이깁니다. Tailwind 이름으로도 쓰려면:

```css
@theme inline {
  --color-brand: var(--ds-color-primary);
  --color-line: var(--ds-color-border);
}
```

`@theme` 안에서 `--ds-*` 값을 직접 정하면 패키지 기본값(`@layer base`)에 지므로, 색을 바꾸는 `:root { --ds-… }` 는 레이어 밖에 씁니다.

## 접근성 기준

- 글자 대비 4.5:1: 기본·게임팅·계산기 색에서 부품이 그리는 글자·바탕 조합 10가지를 `tests/web.contrast.test.ts` 가 계산합니다. 사이트 색을 새로 정하면 이 표에 넣어 확인합니다.
- 키보드: 모든 부품이 기본 HTML 요소라 Tab 으로 이동하고, 초점에 2px 테두리가 보입니다.
- 320px: 부품은 화면 폭에 맞춰 줄고, 넓은 표는 표 상자 안에서만 가로로 넘깁니다.
