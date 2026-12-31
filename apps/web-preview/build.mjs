// Builds a static preview page of @bangmim/design-web: dist/index.html + dist/styles.css.
// Run with `npm run web-preview` from the repository root (packages must be built first).
import { copyFile, mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { createElement as h, Fragment } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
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
  tableCellClassName,
  themeVariables,
} from '@bangmim/design-web';
import { calculator, gameting } from './themes.mjs';

const require = createRequire(import.meta.url);
const out = new URL('dist/', import.meta.url);

const section = (title, description, ...children) =>
  h('section', { className: 'preview-section', 'aria-labelledby': `h-${title}` },
    h('h2', { id: `h-${title}` }, title),
    h('p', { className: 'preview-note' }, description),
    ...children);

const row = (...children) => h('div', { className: 'preview-row' }, ...children);
const field = (id, label, help, control) =>
  h('div', { className: 'preview-field' },
    h('label', { htmlFor: id }, label),
    control,
    help && h('p', { id: `${id}-help`, className: 'preview-help' }, help));

const siteItems = [
  { href: '#buttons', label: '버튼' },
  { href: '#inputs', label: '입력' },
  { href: '#cards', label: '카드' },
  { href: '#tables', label: '표' },
];

const page = h(Fragment, null,
  h('header', { className: 'preview-header' },
    h('a', { href: '#top', className: 'preview-brand' }, 'design-web 미리보기'),
    h('nav', { 'aria-label': '바로 가기', className: 'preview-row' },
      ...siteItems.map((item) => h('a', { key: item.href, href: item.href, className: buttonClassName({ variant: 'secondary', size: 'sm' }) }, item.label)))),
  h('main', { id: 'top', className: 'preview-main' },
    h('h1', null, '@bangmim/design-web'),
    h('p', { className: 'preview-note' }, '사이트 색 바꾸기: 아래 단추를 누르면 CSS 변수만 바꿔 같은 부품이 그 사이트 색으로 보입니다.'),
    h('div', { className: 'preview-themes', role: 'group', 'aria-label': '사이트 색' },
      h(Button, { 'data-theme-button': 'default', 'aria-pressed': 'true', variant: 'secondary', size: 'sm' }, '기본(토큰)'),
      h(Button, { 'data-theme-button': 'gameting', 'aria-pressed': 'false', variant: 'secondary', size: 'sm' }, '게임팅'),
      h(Button, { 'data-theme-button': 'calculator', 'aria-pressed': 'false', variant: 'secondary', size: 'sm' }, '지원금 계산기')),

    section('Nav', '지금 보고 있는 화면은 aria-current="page"로 표시합니다. 탭(게임팅)과 알약(계산기) 두 모양.',
      h(Nav, {
        label: '게임 메뉴',
        items: [
          { href: '/tempal/gacha/', label: '뽑기 확률 계산기' },
          { href: '/tempal/coupon/', label: '쿠폰 모음' },
          { href: '/tempal/beginner/', label: '초반 가이드' },
        ],
        current: '/tempal/coupon/',
        match: 'prefix',
      }),
      h(Nav, {
        label: '계산기',
        variant: 'pills',
        items: [
          { href: '/childbirth/', label: '출산지원금' },
          { href: '/unemployment/', label: '실업급여' },
        ],
        current: '/unemployment',
      })),

    h('div', { id: 'buttons' },
      section('Button', '기본·보조·작은 버튼, 쓸 수 없음, 링크를 버튼 모양으로(buttonClassName).',
        row(
          h(Button, null, '계산하기'),
          h(Button, { variant: 'secondary' }, '공식 쿠폰 입력 페이지로 이동'),
          h(Button, { size: 'sm', variant: 'secondary' }, '복사'),
          h(Button, { disabled: true }, '쓸 수 없음')),
        row(h('a', { href: '#cards', className: buttonClassName() }, '링크 버튼 ↗')))),

    h('div', { id: 'inputs' },
      section('Input', '기본(48px·16px 글자), 작게(40px), 틀린 값, select 에도 같은 클래스.',
        h('div', { className: 'preview-grid' },
          field('wage', '평균 월급(만 원)', '세금을 떼기 전 금액', h(Input, { id: 'wage', inputMode: 'numeric', placeholder: '예: 250', 'aria-describedby': 'wage-help' })),
          field('rate', '뽑기 확률 (%)', null, h(Input, { id: 'rate', compact: true, type: 'number', defaultValue: '1.5' })),
          field('pity', '천장', '1 이상의 정수를 넣어 주세요.', h(Input, { id: 'pity', 'aria-invalid': 'true', 'aria-describedby': 'pity-help', defaultValue: '0' })),
          field('hours', '하루 일하는 시간', null,
            h('select', { id: 'hours', className: inputClassName(), defaultValue: '8' },
              h('option', { value: '4' }, '4시간'), h('option', { value: '8' }, '8시간'))),
          field('off', '쓸 수 없는 칸', null, h(Input, { id: 'off', disabled: true, defaultValue: '고정 값' }))))),

    h('div', { id: 'cards' },
      section('Card', '흰 상자, 회색 숫자 상자, 안내 상자, 대표 색 링크 카드, 빈 상태(점선).',
        h('div', { className: 'preview-grid' },
          h(Card, null, h('strong', null, '쿠폰 코드'), h('p', null, '보상: 다이아 300개')),
          h(Card, { tone: 'canvas', compact: true }, h('p', { className: 'preview-help' }, '10회에서 한 번도 안 나올 확률'), h('strong', { className: 'preview-big' }, '85.97%')),
          h(Card, { tone: 'soft', compact: true }, h('strong', null, '해를 넘겨 받아도 금액은 그대로입니다')),
          h('a', { href: '#tables', className: cardClassName({ tone: 'brand' }) }, h('strong', null, '실업급여 계산기'), h('p', null, '계산하기 →')),
          h(Card, { dashed: true }, h('p', null, '아직 수집된 쿠폰이 없습니다.'))))),

    h('div', { id: 'tables' },
      section('Table', '줄만 있는 표(계산기)와 테두리 상자 표(게임팅). 숫자는 오른쪽 정렬, 강조 값은 대표 색.',
        h(Table, { scrollLabel: '자세히 비교 표' },
          h('caption', null, '자세히 비교'),
          h('thead', null, h('tr', null,
            h('th', { scope: 'col' }, '구분'),
            h('th', { scope: 'col', className: tableCellClassName.number }, '2026년'),
            h('th', { scope: 'col', className: tableCellClassName.number }, '2027년'))),
          h('tbody', null,
            ...[['하루 받는 돈', '66,000원', '68,100원'], ['받는 날 수', '150일', '150일'], ['모두 합치면', '9,900,000원', '10,215,000원']].map(([label, a, b]) =>
              h('tr', { key: label },
                h('th', { scope: 'row' }, label),
                h('td', { className: tableCellClassName.number }, a),
                h('td', { className: `${tableCellClassName.number} ${tableCellClassName.emphasis}` }, b))))),
        h(Table, { boxed: true },
          h('thead', null, h('tr', null, h('th', { scope: 'col' }, '목표'), h('th', { scope: 'col' }, '필요 횟수'))),
          h('tbody', null,
            ...[['50%', '46회'], ['90%', '153회'], ['99%', '306회']].map(([goal, need]) =>
              h('tr', { key: goal }, h('td', null, goal), h('td', { className: tableCellClassName.emphasis }, need))))))),

    section('CSS 변수', 'design-tokens 값을 --ds-* 변수로 씁니다. 사이트는 이 변수만 바꿉니다.',
      h('ul', { className: 'preview-vars' },
        ...Object.entries(defaultCssVariables()).map(([name, value]) =>
          h('li', { key: name }, h('code', null, name), ' ', h('span', null, value)))))));

const themeCss = [
  cssRule(':root[data-theme="gameting"]', themeVariables(gameting)),
  cssRule(':root[data-theme="calculator"]', themeVariables(calculator)),
].join('\n');

// Preview-only layout. Components themselves only use the package classes.
const layoutCss = `
body { margin: 0; background: var(--ds-color-canvas); color: var(--ds-color-ink); font-family: Pretendard, -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Noto Sans KR", "Malgun Gothic", system-ui, sans-serif; word-break: keep-all; overflow-wrap: anywhere; }
.preview-header { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; max-width: 760px; margin: 0 auto; padding: 12px 16px; }
.preview-brand { color: var(--ds-color-primary); font-weight: 800; text-decoration: none; padding: 8px 0; }
.preview-brand:focus-visible { outline: 2px solid var(--ds-color-primary); outline-offset: 2px; }
.preview-main { max-width: 760px; margin: 0 auto; padding: 0 16px 64px; }
.preview-main h1 { font-size: 28px; margin: 16px 0 8px; }
.preview-section { margin-top: 24px; padding: 20px; background: var(--ds-color-surface); border: 1px solid var(--ds-color-border); border-radius: var(--ds-card-radius); display: grid; gap: 16px; }
.preview-section h2 { margin: 0; font-size: 20px; }
.preview-note, .preview-help { margin: 0; color: var(--ds-color-muted); font-size: 14px; }
.preview-row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
.preview-grid { display: grid; gap: 16px; grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr)); }
.preview-field { display: grid; gap: 6px; }
.preview-field label { font-weight: 700; }
.preview-big { font-size: 22px; }
.preview-themes { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
.preview-themes [aria-pressed="true"] { background: var(--ds-color-primary); color: var(--ds-color-on-primary); }
.preview-vars { margin: 0; padding: 0; list-style: none; display: grid; gap: 4px; font-size: 13px; grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr)); }
.preview-vars code { color: var(--ds-color-ink); }
.preview-vars span { color: var(--ds-color-muted); }
.ds-card p { margin: 4px 0 0; }
`;

// Theme buttons only switch data-theme on <html>; the page works without it.
const script = `
document.querySelectorAll('[data-theme-button]').forEach(function (button) {
  button.addEventListener('click', function () {
    var theme = button.getAttribute('data-theme-button');
    if (theme === 'default') document.documentElement.removeAttribute('data-theme');
    else document.documentElement.setAttribute('data-theme', theme);
    document.querySelectorAll('[data-theme-button]').forEach(function (other) {
      other.setAttribute('aria-pressed', String(other === button));
    });
  });
});
var initial = new URLSearchParams(location.search).get('theme');
if (initial) { var b = document.querySelector('[data-theme-button="' + initial + '"]'); if (b) b.click(); }
`;

const html = `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>@bangmim/design-web 미리보기</title>
<link rel="stylesheet" href="styles.css">
<style>${themeCss}${layoutCss}</style>
</head>
<body>
${renderToStaticMarkup(page)}
<script>${script}</script>
</body>
</html>
`;

await mkdir(out, { recursive: true });
await copyFile(require.resolve('@bangmim/design-web/styles.css'), fileURLToPath(new URL('styles.css', out)));
await writeFile(fileURLToPath(new URL('index.html', out)), html);
console.log(`Web preview written to ${fileURLToPath(new URL('index.html', out))}`);
