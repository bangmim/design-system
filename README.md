# Bangmim Design System

여러 React Native 앱과 웹사이트에서 함께 쓰는 디자인 토큰과 공통 컴포넌트 패키지입니다.
npm 에 공개 배포하고 있고, 출시 앱 「살뜰」의 설정 화면에 시범 적용했습니다.

[![design-tokens](https://img.shields.io/npm/v/@bangmim/design-tokens?style=flat-square&label=design-tokens)](https://www.npmjs.com/package/@bangmim/design-tokens)
[![design-core](https://img.shields.io/npm/v/@bangmim/design-core?style=flat-square&label=design-core)](https://www.npmjs.com/package/@bangmim/design-core)

## 만든 이유

앱을 만들 때마다 버튼·입력창·카드를 다시 만드는 일이 반복됐습니다. 자주 쓰는 규칙을 모아 하네스 저장소를 만든 것처럼, 화면의 가장 작은 단위를 한 저장소에 모아 반복 작업을 줄이려고 만들었습니다.

## 구성

| 패키지 | 내용 |
| --- | --- |
| `@bangmim/design-tokens` | 색, 간격, 모서리, 글자 크기 같은 기본 값 |
| `@bangmim/design-core` | Button, Input, Card, Text, EmptyState, Dialog, BottomSheet, Screen 과 앱 테마 적용 |
| `@bangmim/design-web` | 웹사이트용 Button, Input, Card, Table, Nav. 토큰을 CSS 변수(`--ds-*`)와 CSS 클래스로 제공 |

- 공통 패키지에는 비즈니스 로직, 저장소, 분석, 광고, 결제 코드를 넣지 않습니다.
- 브랜드 색, 다크 모드, 큰 글씨 모드처럼 앱마다 다른 부분은 각 앱의 테마로 바꿉니다.
- 앱 컴포넌트는 Expo 로 만든 `component-gallery` 앱에서, 웹 부품은 `npm run web-preview` 로 만드는 미리보기 화면(`apps/web-preview/dist/index.html`)에서 확인합니다.

## 설치와 사용

```bash
npm install @bangmim/design-tokens@0.4.1 @bangmim/design-core@0.4.1
```

```tsx
import { Button, Card, Text } from '@bangmim/design-core';

<Card>
  <Text>요약 내용</Text>
  <Button label="저장" onPress={save} />
</Card>
```

세 패키지는 항상 같은 버전으로 배포합니다. 앱 테마 적용 방법과 공개 API 전체는 [개발 문서](docs/development.md)에, 웹 부품 사용법은 [웹 부품 문서](docs/web.md)에 있습니다.

## 해결한 문제

**다크 모드·큰 글씨 모드 앱에서도 쓸 수 있게 하기**
공통 컴포넌트가 정해진 색만 쓰면, 다크 모드나 큰 글씨 모드가 있는 앱은 스타일을 매번 덮어써야 합니다. 앱이 색·글자 크기·높이만 골라서 바꿀 수 있는 테마 기능을 만들고, 바꾸지 않은 값은 기본값을 쓰게 했습니다.

**배포한 패키지가 실제로 설치되는지 확인하기**
저장소 안에서는 잘 되던 패키지가 실제로 내려받으면 경로나 타입이 어긋날 수 있습니다. 배포 전에 패키지 파일을 만들어 빈 프로젝트에 설치해 보고, 불러오기와 타입 파일까지 확인하는 검사를 넣었습니다.

**npm 토큰 없이 안전하게 배포하기**
저장소에 npm 토큰을 두지 않고 GitHub Actions 의 신뢰 배포(OIDC)로 배포합니다. 두 패키지 버전이 같고 검사를 모두 통과했을 때만 배포되게 했습니다.

## 기술 스택

| 구분 | 사용 기술 |
| --- | --- |
| 패키지 | React 19, React Native 0.83~0.88, TypeScript 6 |
| 확인용 앱 | Expo SDK 57, React Native Web |
| 빌드·테스트 | tsup, npm workspaces, Vitest |
| 배포 | GitHub Actions, npm trusted publishing |

## 개발 방식

Claude Code 와 함께 개발했습니다. 작업 규칙과 검사 절차를 저장소 문서로 정해 두고, 배포는 사람이 확인한 뒤에 진행합니다.

## 라이선스

[MIT](./LICENSE)
