# Bangmim Design System

여러 React Native 앱에서 함께 사용하는 React Native + Web 디자인 시스템입니다.

## 방향

- `tokens → primitives → patterns → app adapters` 순서로 확장합니다.
- 실제 컴포넌트 확인은 Storybook이 아닌 Expo 기반 `component-gallery`에서 합니다.
- 공통 패키지는 비즈니스 로직, 저장소, 분석, 광고, 결제를 직접 호출하지 않습니다.
- 앱별 차이는 테마와 앱 코드에 남깁니다.
- 지원 버전은 명시하고, SemVer와 lockfile로 호환성을 관리합니다. 현재 공식 검증 기준은 Expo SDK 57 / React Native 0.86이며, 다른 RN 버전은 호환성 검증 전 지원 대상으로 간주하지 않습니다.

## 구조

```text
packages/tokens              디자인 토큰
packages/core                React Native 공통 컴포넌트
apps/component-gallery       Android/Web 시각 확인 앱
```

## 공개 API

컴포넌트의 목적, 주요 props, 접근성 사용 예시는 [`docs/public-api.md`](./docs/public-api.md)에 정리합니다.
패키지는 npm public registry로 배포합니다. 배포 절차와 설치 방법은 [`docs/npm-publishing.md`](./docs/npm-publishing.md)를 따릅니다.

## 실행

```bash
npm install
npm run gallery
```

Web은 Expo 개발 서버에서 `w`로 열어 확인합니다. 현재 단계에서는 실제 Android/iOS 기기와 ADB를 사용하지 않습니다.

## 현재 지원 기준

- Expo SDK 57
- React 19
- React Native 0.86
- React Native Web 0.21
- React Native Reanimated 4.5
- React Native Worklets 0.10
- TypeScript 6

위 조합을 첫 기준선으로 검증합니다. 패키지는 `dist`, declaration, `exports`를 생성할 수 있으며, 현재는 `private` 설정을 유지합니다. `npm pack`으로 생성한 tarball은 workspace·CI consumer smoke test 전용입니다. 공개 패키지 registry와 설치 명령은 공개 전환 검토가 끝난 뒤 확정합니다.

`@bangmim/design-core`는 `@bangmim/design-tokens`를 dependency로 사용하므로 두 tarball을 함께 설치합니다.

```bash
# 저장소 내부/CI smoke test 예시
npm install ./bangmim-design-tokens-0.1.1.tgz ./bangmim-design-core-0.1.1.tgz
```

위 명령은 앱의 실제 dependency 설치 절차가 아닙니다. 실제 설치 경로는 공개 registry를 확정한 뒤 문서에 기록합니다.

## 검증

```bash
npm run typecheck
npm test
npm run verify
npm run gallery:export
```

`npm run verify`는 TypeScript·unit test·package build/pack과 임시 consumer 디렉터리의 두 tarball 설치 검증을 함께 실행합니다. CI는 Node.js 20 기준으로 동일한 검증을 수행합니다.

패키지 산출물은 다음 명령으로 확인합니다.

```bash
npm run build:packages
npm run pack:packages
```

생성된 tarball은 저장소에 커밋하지 않습니다.

현재 테스트는 토큰 기본값과 핵심 계약을 확인합니다. 기기 검증은 현재 단계의 범위에 포함하지 않습니다.

## 의존성 보안 메모

2026-12-09 기준 `npm audit --omit=dev`에서 Expo SDK 57 의존성 트리에 High 3건, Moderate 3건이 보고되었습니다. 자동 수정은 Expo/Router major 업그레이드를 제안하므로 호환성 검증 없이 실행하지 않습니다. 공개 배포 전에 Expo SDK 호환 범위 안에서 수정 버전과 완화 방안을 재검토합니다.

현재 단계는 저장소 골격, 첫 시각 확인 가능한 컴포넌트 집합, 외부 소비용 package artifact 기준을 정리하는 초기 단계입니다.

## 초기 검증 결과

- `npm run typecheck`: 통과
- `npm test`: 통과 (Vitest 9 tests)
- `npm run gallery:export`: 통과 (Expo Web bundle)
- 과거 참고 기록: Expo SDK 57 + React Native 0.86.3 조합으로 SM_F711N 실기기 설치·실행 확인
- 과거 화면 확인 기록: Button 기본/비활성/로딩, Input, Card, EmptyState
- 주의: `npm audit --omit=dev`는 Expo SDK 57 의존성 트리의 High 3건·Moderate 3건을 보고하며, Expo major 변경을 포함한 강제 수정은 보류 중입니다.
- 이번 단계부터는 실제 Android/iOS 기기를 사용하지 않으며, Web export와 정적 검증만 수행합니다.

## 라이선스

[MIT](./LICENSE)
