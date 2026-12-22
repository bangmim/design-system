# 🎨 Bangmim Design System

[![design-tokens](https://img.shields.io/npm/v/@bangmim/design-tokens?style=flat-square&label=design-tokens&logo=npm&logoColor=white&color=CB3837)](https://www.npmjs.com/package/@bangmim/design-tokens)
[![design-core](https://img.shields.io/npm/v/@bangmim/design-core?style=flat-square&label=design-core&logo=npm&logoColor=white&color=CB3837)](https://www.npmjs.com/package/@bangmim/design-core)
![React Native](https://img.shields.io/badge/React_Native_0.86-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![Expo](https://img.shields.io/badge/Expo_SDK_57-000020?style=flat-square&logo=expo&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript_6-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-6E9F18?style=flat-square&logo=vitest&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)

여러 React Native 앱에서 함께 쓰려고 만든 **React Native + Web 공용 디자인 시스템**입니다. 출시 앱 「살뜰」의 코드에서 설정 화면에 시범 적용했습니다.

디자인 토큰(`@bangmim/design-tokens`)과 공통 컴포넌트(`@bangmim/design-core`)를 npm 공개 레지스트리에 배포하며, 출시 앱 「살뜰」의 코드가 두 패키지 `0.2.0`을 고정해 설정 화면에 시범 적용했습니다(스토어판 반영 여부는 미확인).

<br>

## 📖 소개

**앱마다 버튼·입력창·카드를 다시 만들지 않도록, 화면의 가장 작은 단위를 한 저장소에서 관리합니다.**

- 현재는 tokens 와 기본 컴포넌트(core) 두 단계이며, patterns 는 이후 확장 방향입니다.
- 공통 패키지는 비즈니스 로직, 저장소, 분석, 광고, 결제를 직접 호출하지 않습니다.
- 앱별 차이(브랜드 색, 다크 모드, 큰 글씨 모드)는 공통 패키지를 고치지 않고 앱의 테마와 앱 코드에 남깁니다.
- 실제 컴포넌트 확인은 Storybook이 아닌 Expo 기반 `component-gallery`에서 합니다.
- 지원 버전을 명시하고, 앱에서는 정확한 버전과 lockfile로 고정해 사용합니다.

<br>

## 📌 프로젝트 정보

| 항목 | 내용 |
| --- | --- |
| 형태 | 개인 프로젝트 (오픈소스, MIT) |
| 패키지 | `@bangmim/design-tokens`, `@bangmim/design-core` |
| 최신 버전 | `0.2.0` (npm public registry) |
| 지원 범위 | React `>=19.2.0 <20`, React Native `>=0.86.0 <0.87` (`peerDependencies`) |
| 검증 환경 | Expo SDK 57, React Native Web 0.21, TypeScript 6 |
| 사용처 | 「살뜰」 설정 화면 시범 적용 (두 패키지 `0.2.0` 고정) |
| 개발 방식 | Claude Code와 함께 개발 (커밋 `Co-Authored-By` 기록) |

<br>

## 👩‍💻 담당 역할

- 디자인 토큰(색·여백·모서리·글자 크기) 설계와 공통 컴포넌트 5종 구현
- 앱이 색·글자 크기·컨트롤 높이를 바꿔 끼울 수 있는 테마 Provider 설계
- 버튼의 접근성 이름·`disabled`·`busy` 상태 계약 정의와 테스트 작성
- ESM·CJS·타입 선언을 함께 내는 패키지 빌드 구성
- 배포 전 임시 소비자 프로젝트에 설치해 보는 검증 스크립트 작성
- GitHub Actions 품질 검사와 npm trusted publishing(OIDC) 자동 배포 구성
- 공개 API·배포 절차·기여·보안 정책 문서화

<br>

## 🛠️ Tech Stack

| Category | Stack |
| --- | --- |
| Core | React 19, React Native 0.86, TypeScript 6 |
| Gallery | Expo SDK 57, Expo Router, React Native Web 0.21 |
| Build | tsup (ESM + CJS + d.ts), npm workspaces |
| Test | Vitest, react-test-renderer |
| CI / Release | GitHub Actions, npm trusted publishing (OIDC) |

<br>

## 📦 설치

```bash
npm install @bangmim/design-tokens@0.2.0 @bangmim/design-core@0.2.0
```

- 두 패키지는 항상 같은 버전으로 배포합니다. `design-core`는 정확히 같은 버전의 `design-tokens`를 dependency로 사용합니다.
- 앱에서는 정확한 버전과 lockfile을 사용합니다.
- `react`와 `react-native`는 앱이 설치한 것을 사용합니다(`peerDependencies`).

<br>

## 🚀 사용 예시

### 컴포넌트

```tsx
import { View } from 'react-native';
import { Button, Card, EmptyState, Input, Text } from '@bangmim/design-core';
import { spacing } from '@bangmim/design-tokens';

export function SettingsScreen({ save }: { save: () => void }) {
  return (
    <View style={{ gap: spacing.lg, padding: spacing.xl }}>
      <Text accessibilityRole="header">설정</Text>

      <Card>
        <Text>요약 내용</Text>
      </Card>

      <Text>금액</Text>
      <Input accessibilityLabel="금액" placeholder="금액을 입력하세요" />

      <Button label="저장" accessibilityLabel="변경사항 저장" onPress={save} />
      <Button label="취소" variant="secondary" onPress={() => undefined} />
      <Button label="불러오는 중" loading onPress={() => undefined} />

      <EmptyState accessible accessibilityLabel="아직 기록이 없습니다" title="아직 기록이 없습니다" />
    </View>
  );
}
```

### 앱 테마 적용 (`0.2.0`부터)

다크 모드·큰 글씨 모드처럼 앱이 자기 테마를 가질 때, 공통 컴포넌트의 색·글자 크기·컨트롤 높이를 앱 값으로 바꿉니다. Provider가 없으면 기본 테마를 쓰므로 기존 화면은 그대로입니다.

```tsx
import { useMemo, type ReactNode } from 'react';
import { DesignThemeProvider, type DesignThemeOverrides } from '@bangmim/design-core';

export function AppTheme({ children }: { children: ReactNode }) {
  const theme = useMemo<DesignThemeOverrides>(
    () => ({
      colors: { ink: '#FFFFFF', surface: '#1C1C1E', primary: '#78977F', onPrimary: '#FFFFFF' },
      typography: { body: 20, bodyLineHeight: 28, button: 22 },
      sizes: { controlHeight: 72 },
    }),
    [],
  );

  return <DesignThemeProvider theme={theme}>{children}</DesignThemeProvider>;
}
```

- 넘기지 않은 값은 기본 테마 값을 씁니다(그룹별 부분 덮어쓰기).
- `theme` 객체는 `useMemo` 등으로 고정해 넘깁니다. 매 렌더 새 객체를 넘기면 스타일을 매번 다시 만듭니다.
- 모드 선택(라이트/다크/시스템)과 저장은 앱이 합니다. 공통 패키지는 OS 설정을 직접 읽지 않습니다.

<br>

## 🔌 공개 API

### `@bangmim/design-core` — 컴포넌트

| 컴포넌트 | 받는 props | 설명 |
| --- | --- | --- |
| `Text` | `TextProps` | 기본 글자 크기·줄 높이·색상을 적용한 텍스트 |
| `Button` | `PressableProps` + `label` 또는 `children` + `variant` · `small` · `loading` | 버튼. `loading`이면 누를 수 없고 `busy` 상태를 전달 |
| `Input` | `TextInputProps` | 기본 테두리·색상·최소 높이를 적용한 입력창 |
| `Card` | `ViewProps` | 표시용 컨테이너 |
| `EmptyState` | `ViewProps` + `title` | 빈 상태 표시 컨테이너 (`title` 기본값 `내용이 없습니다`) |

`Button` 주요 props:

| prop | 타입 | 설명 |
| --- | --- | --- |
| `label` | `string` | 버튼 표시 문구 |
| `children` | `string` | `label` 대신 사용하는 표시 문구 (둘 중 하나만) |
| `variant` | `primary \| secondary \| plain` | 시각적 변형 (기본 `primary`) |
| `small` | `boolean` | 작은 버튼 스타일 |
| `loading` | `boolean` | 진행 중 상태. 버튼을 비활성화하고 busy 상태를 전달 |
| `disabled` | `boolean` | 사용자 입력 비활성화 |
| `accessibilityLabel` | `string` | 표시 문구와 다른 보조기술용 이름 |
| `accessibilityState` | `AccessibilityState` | 소비 앱이 추가하는 접근성 상태 |

### `@bangmim/design-core` — 테마

| export | 종류 | 설명 |
| --- | --- | --- |
| `DesignThemeProvider` | 컴포넌트 | `theme`(부분 덮어쓰기)을 받아 하위 컴포넌트에 적용 |
| `useDesignTheme()` | 훅 | 현재 테마 값 |
| `createDesignTheme(overrides)` | 함수 | 기본 테마와 병합한 결과 |
| `defaultDesignTheme` | 값 | Provider가 없을 때 쓰는 기본 테마 |

| 테마 그룹 | 바꿀 수 있는 값 |
| --- | --- |
| `colors` | `ink`, `muted`, `surface`, `canvas`, `border`, `primary`, `primaryPressed`, `onPrimary`, `danger`, `success` |
| `typography` | `body`, `bodyLineHeight`, `caption`, `title`, `button` |
| `sizes` | `controlHeight`(Button·Input 최소 높이, 기본 48), `controlHeightSmall`(small Button, 기본 38) |
| `spacing`, `radii` | 바꾸지 않음 (토큰 값 고정) |

타입 export: `ButtonProps`, `ButtonContentProps`, `ButtonTextContent`, `ButtonVariant`, `DesignTheme`, `DesignThemeOverrides`, `DesignThemeProviderProps`, `DesignColors`, `DesignTypography`, `DesignSizes`

### `@bangmim/design-tokens` — 토큰

```ts
import { colors, radii, spacing, typography, tokens } from '@bangmim/design-tokens';
```

| 토큰 | 값 |
| --- | --- |
| `colors` | ![ink](https://img.shields.io/badge/ink-17212B-17212B?style=flat-square) ![muted](https://img.shields.io/badge/muted-5F6B76-5F6B76?style=flat-square) ![surface](https://img.shields.io/badge/surface-FFFFFF-FFFFFF?style=flat-square) ![canvas](https://img.shields.io/badge/canvas-F5F7F9-F5F7F9?style=flat-square) ![border](https://img.shields.io/badge/border-DCE3E8-DCE3E8?style=flat-square) ![primary](https://img.shields.io/badge/primary-3867D6-3867D6?style=flat-square) ![primaryPressed](https://img.shields.io/badge/primaryPressed-2F56B7-2F56B7?style=flat-square) ![danger](https://img.shields.io/badge/danger-C0392B-C0392B?style=flat-square) ![success](https://img.shields.io/badge/success-177245-177245?style=flat-square) |
| `spacing` | `xs` 4 · `sm` 8 · `md` 12 · `lg` 16 · `xl` 24 · `xxl` 32 |
| `radii` | `sm` 8 · `md` 12 · `lg` 18 · `pill` 999 |
| `typography` | `body` 16 · `caption` 13 · `title` 24 · `button` 16 |
| `tokens` | 위 네 가지를 묶은 객체 |

앱 브랜드 값은 tokens를 직접 바꾸지 않고 앱 테마에서 매핑합니다.

컴포넌트별 목적, 접근성 사용 기준과 예시는 문서에 정리했습니다.

[공개 API 문서 보기↗️](./docs/public-api.md) (문서는 공개 배포 전 작성된 초안)

<br>

## ✨ 주요 구현

### 앱 테마를 부분만 덮어쓰기

**문제** 공통 컴포넌트가 토큰 색을 그대로 쓰면, 다크 모드나 큰 글씨 모드를 가진 앱은 컴포넌트를 쓸 수 없거나 `style`을 매번 덮어써야 합니다.

**해결** `DesignThemeProvider`가 `colors`·`typography`·`sizes`를 그룹별로 부분 병합합니다. 넘기지 않은 값은 기본 테마를 유지하고, `spacing`·`radii`는 바꾸지 못하게 고정했습니다. 스타일은 테마 객체를 키로 한 `WeakMap`에 한 번만 만들어 재사용합니다.

근거: [`packages/core/src/theme.tsx`](./packages/core/src/theme.tsx) · [`packages/core/src/index.tsx`](./packages/core/src/index.tsx) · [`tests/theme.render.test.tsx`](./tests/theme.render.test.tsx)

### 버튼의 접근성 계약

**문제** 로딩 중인 버튼이 눌리거나, 화면 낭독기가 진행 중 상태를 알 수 없으면 앱마다 같은 처리를 반복해야 합니다.

**해결** `loading`이면 접근성 상태에 `disabled`와 `busy`를 함께 전달하고, `Pressable`에도 `disabled`로 넘겨 누를 수 없게 합니다. 접근성 이름은 `accessibilityLabel`이 있으면 그 값을, 없으면 표시 문구를 씁니다. 표시 문구는 `label` 또는 `children` 중 하나만 받도록 타입으로 막았습니다. 이 규칙은 React Native 없이도 검증할 수 있게 순수 함수로 분리했습니다.

근거: [`packages/core/src/button.ts`](./packages/core/src/button.ts) · [`tests/button.test.ts`](./tests/button.test.ts) · [`tests/button.render.test.tsx`](./tests/button.render.test.tsx)

### 배포 전에 「설치하는 쪽」에서 검증

**문제** 저장소 안에서는 workspace 링크로 동작해도, 실제로 내려받은 패키지는 `exports`·타입 선언·의존 버전이 어긋날 수 있습니다.

**해결** `npm pack`으로 만든 두 tarball을 임시 소비자 디렉터리에 설치한 뒤 두 패키지 manifest의 이름·버전, `design-tokens`의 ESM `import`·CJS `require`, `design-core`의 CJS 경로 해석과 `dist/index.d.ts` 존재를 확인합니다. `npm run verify`가 build → typecheck → test → pack → 소비자 설치 검증을 한 번에 실행합니다.

근거: [`scripts/verify-package-consumer.mjs`](./scripts/verify-package-consumer.mjs) · [`package.json`](./package.json)

### 토큰 없이 배포하는 릴리스 흐름

**문제** npm 토큰을 저장소 Secret에 두면 유출 위험이 생기고, 두 패키지의 버전이 어긋난 채 배포될 수 있습니다.

**해결** `v<버전>` tag가 push되면 tokens·core 버전이 같은지, tag와 패키지 버전이 같은지 먼저 확인하고 `npm run verify`를 통과한 경우에만 tokens → core 순서로 publish합니다. npm 인증은 GitHub Actions OIDC(trusted publishing)를 사용해 저장소에 npm token을 두지 않습니다.

근거: [`.github/workflows/publish-packages.yml`](./.github/workflows/publish-packages.yml) · [`docs/npm-publishing.md`](./docs/npm-publishing.md)

<br>

## 📁 프로젝트 구조

```text
packages
├── tokens                     # @bangmim/design-tokens — 디자인 토큰
│   └── src/index.ts           # colors · spacing · radii · typography · tokens
└── core                       # @bangmim/design-core — React Native 공통 컴포넌트
    └── src
        ├── index.tsx          # Text · Card · Button · Input · EmptyState
        ├── button.ts          # Button 표시 문구·접근성 계약 (순수 함수)
        └── theme.tsx          # DesignThemeProvider · useDesignTheme · createDesignTheme

apps
└── component-gallery          # Android/Web 시각 확인 앱 (Expo Router)

tests                          # Vitest — 토큰 · Button · 컴포넌트 · 테마
scripts
├── verify-package-consumer.mjs   # tarball을 임시 소비자 디렉터리에 설치해 검증
└── verify-release-artifact.mjs   # 릴리스 산출물 SHA256 대조

docs
├── public-api.md              # 공개 API · 접근성 기준
└── npm-publishing.md          # npm 배포 절차

.github/workflows
├── quality.yml                # PR·push 품질 검사
└── publish-packages.yml       # tag push 시 npm 배포
```

<br>

## ▶️ 개발 환경에서 실행

```bash
git clone https://github.com/bangmim/design-system.git
cd design-system

npm install
npm run build:packages
npm run gallery
```

Web은 Expo 개발 서버에서 `w`로 열어 확인합니다. 현재 단계에서는 실제 Android/iOS 기기와 ADB를 사용하지 않습니다.

### 현재 지원 기준

- Expo SDK 57
- React 19
- React Native 0.86
- React Native Web 0.21
- React Native Reanimated 4.5, Worklets 0.10 (갤러리 의존성)
- TypeScript 6

위 조합을 기준선으로 검증합니다. 패키지가 `peerDependencies`로 강제하는 범위는 React와 React Native뿐이며, 다른 React Native·Expo 버전은 호환성 검증 전 공식 지원 대상으로 간주하지 않습니다.

<br>

## ✅ 검증

```bash
npm run typecheck
npm test
npm run verify
npm run gallery:export
```

| 명령 | 하는 일 |
| --- | --- |
| `npm run typecheck` | 갤러리 앱 TypeScript 검사(패키지 타입은 빌드의 d.ts 생성 때 검사) |
| `npm test` | Vitest 실행 (토큰 · Button 계약 · 컴포넌트 · 테마) |
| `npm run verify` | build → typecheck → test → pack → 임시 소비자 디렉터리 설치 검증 |
| `npm run gallery:export` | 갤러리 앱 Expo Web 번들 생성 |

CI(`quality.yml`)는 `develop`·`main` 대상 PR과 push에서 Node.js 20 기준으로 `npm run verify`와 `npm run gallery:export`를 실행합니다.

패키지 산출물은 다음 명령으로 확인합니다.

```bash
npm run build:packages
npm run pack:packages
```

생성된 tarball(`.tgz`)과 `dist`는 저장소에 커밋하지 않습니다. tarball은 workspace·CI의 소비자 설치 검증 전용이며, 앱의 실제 설치는 위 [설치](#-설치) 절의 npm 명령을 사용합니다.

현재 테스트는 토큰 기본값과 핵심 계약을 확인합니다. 기기 검증은 현재 단계의 범위에 포함하지 않습니다.

<br>

## 🚀 배포

- 레지스트리: `https://registry.npmjs.org/` (public)
- `v<major>.<minor>.<patch>` tag가 push되면 `publish-packages.yml`이 버전 확인 → `npm run verify` → tokens publish → core publish 순서로 실행합니다.
- tag push와 publish는 외부 상태를 바꾸므로 관리자 승인 후 실행합니다. 이미 배포한 버전은 덮어쓰지 않고 새 patch 버전을 만듭니다.
- `0.1.0`은 GitHub Packages(private)에만 있고, `0.1.1`부터 npm public registry를 사용합니다.

[배포 절차 자세히 보기↗️](./docs/npm-publishing.md)

<br>

## 🤝 기여

- `develop`에서 `<type>/<kebab-case-description>` 브랜치를 만들어 작업합니다 (`feat`, `fix`, `chore`, `test`, `docs`, `refactor`).
- 커밋 메시지는 [Conventional Commits](https://www.conventionalcommits.org/) 형식을 사용합니다.
- `develop` 대상 Pull Request를 열고, `quality` 검사가 통과해야 병합할 수 있습니다.
- 보안 취약점은 이슈로 올리지 말고 [SECURITY.md](./SECURITY.md)의 절차를 따릅니다.

[기여 안내 보기↗️](./CONTRIBUTING.md)

<br>

<details>
<summary><strong>🗒️ 의존성 보안 메모와 초기 검증 기록</strong></summary>

### 의존성 보안 메모

2026-12-09 기준 `npm audit --omit=dev`에서 Expo SDK 57 의존성 트리에 High 3건, Moderate 3건이 보고되었습니다. 자동 수정은 Expo/Router major 업그레이드를 제안하므로 호환성 검증 없이 실행하지 않습니다. Expo SDK 호환 범위 안에서 수정 버전과 완화 방안을 재검토합니다.

### 초기 검증 기록

- 과거 참고 기록: Expo SDK 57 + React Native 0.86.3 조합으로 SM_F711N 실기기 설치·실행 확인
- 과거 화면 확인 기록: Button 기본/비활성/로딩, Input, Card, EmptyState
- 이후 단계부터는 실제 Android/iOS 기기를 사용하지 않으며, Web export와 정적 검증만 수행합니다.

</details>

<br>

## 📚 Documentation

| Document | Description |
| --- | --- |
| [Public API](./docs/public-api.md) | 컴포넌트 props, 테마, 접근성 검증 기준 (문서는 공개 배포 전 작성된 초안) |
| [npm Publishing](./docs/npm-publishing.md) | 설치, 자동 배포, 첫 배포와 문제 대응 |
| [Contributing](./CONTRIBUTING.md) | 브랜치·커밋 규칙과 작업 흐름 |
| [Security](./SECURITY.md) | 지원 버전과 취약점 신고 절차 |

<br>

## 📄 라이선스

[MIT](./LICENSE)
