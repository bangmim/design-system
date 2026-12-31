# Public API 초안

이 문서는 `@bangmim/design-tokens`와 `@bangmim/design-core`의 공개 후보 API를 설명한다. 현재 패키지는 private 상태이므로 registry 설치 명령과 공개 URL은 아직 확정하지 않는다.

## 지원 기준

패키지 `peerDependencies`로 선언한 범위:

- React >=19.2.0 <20
- React Native >=0.83.0 <0.89 (0.83.1·0.86.3·0.88.1에 설치해 타입을 확인했고, 화면은 0.86.3에서 확인했다)

Component Gallery에서 함께 검증한 환경 (peerDependencies로 강제하지 않음):

- Expo SDK 57
- React Native Web 0.21
- TypeScript 6

이 범위 밖의 React Native 또는 다른 Expo 버전은 별도 호환성 검증 전 공식 지원으로 간주하지 않는다.

## Tokens

```ts
import { colors, radii, spacing, typography } from '@bangmim/design-tokens';
```

현재 export:

- `colors`: semantic color 후보
- `radii`: 모서리 반경
- `spacing`: 여백 단위
- `typography`: 글자 크기와 기본 타이포그래피 값
- `tokens`: 위 토큰 묶음

앱 브랜드 값은 tokens를 직접 변경하지 않고 앱 theme adapter에서 매핑한다.

## Core components

```tsx
import { BottomSheet, Button, Card, DesignThemeProvider, Dialog, EmptyState, Input, Screen, Text } from '@bangmim/design-core';
```

### Text

React Native `TextProps`를 받고 기본 typography와 색상을 적용한다.

```tsx
<Text accessibilityRole="header">설정</Text>
<Text>설명 문구</Text>
```

제목으로 사용하는 Text에는 의미에 맞는 `accessibilityRole="header"`를 지정한다. 현재 API는 heading 역할을 전달하며, 세부 heading level은 플랫폼별 검증 후 별도 계약으로 확정한다. 번역 문구와 화면 의미는 소비 앱이 소유한다.

### Button

주요 props:

| prop | 타입 | 설명 |
|---|---|---|
| `label` | `string` | 버튼 표시 문구 |
| `children` | `string` | `label` 대신 사용하는 표시 문구 |
| `variant` | `primary \| secondary \| plain` | 시각적 변형 |
| `small` | `boolean` | 작은 버튼 스타일 |
| `icon` | `({ color, size }) => ReactNode` | 글자 앞에 놓는 장식 아이콘(`0.3.0`부터). 색과 크기는 버튼이 넘긴다 |
| `loading` | `boolean` | 진행 중 상태. 버튼을 비활성화하고 busy 상태를 전달 |
| `disabled` | `boolean` | 사용자 입력 비활성화 |
| `accessibilityLabel` | `string` | 표시 문구와 다른 보조기술용 이름 |
| `accessibilityState` | `AccessibilityState` | 소비 앱이 추가하는 접근성 상태 |

```tsx
<Button
  label="저장"
  accessibilityLabel="변경사항 저장"
  onPress={save}
/>
<Button label="불러오는 중" loading onPress={load} />
```

`loading` 상태에서는 `onPress`가 실행되지 않으며, 버튼은 `disabled`와 `busy` 상태를 함께 전달한다. 로딩 중에는 아이콘 대신 진행 표시만 보인다. 아이콘만 있는 버튼은 현재 공개 API 범위에 포함하지 않는다.

```tsx
<Button label="공유" icon={({ color, size }) => <ShareIcon color={color} size={size} />} onPress={share} />
```

아이콘 그림은 앱이 가진다. 공통 패키지는 아이콘 라이브러리에 의존하지 않는다. 아이콘은 보조기술에서 숨기며, 버튼 이름은 `label` 또는 `accessibilityLabel`에서 가져온다.

### Input

`TextInputProps`를 받고 기본 테두리·색상·최소 높이를 적용한다.

```tsx
<Text>금액</Text>
<Input accessibilityLabel="금액" placeholder="금액을 입력하세요" />
```

Placeholder만으로 입력 필드의 이름을 제공하지 않는다. 오류, 필수 표시, 도움말 문구는 소비 앱에서 visible label과 `accessibilityLabel`을 함께 조합한다.

### Card

React Native `ViewProps`를 받는 표시용 컨테이너다.

```tsx
<Card>
  <Text>요약 내용</Text>
</Card>
```

Card에는 저장·분석·네비게이션 같은 도메인 동작을 넣지 않는다.

### EmptyState

빈 상태의 표시 컨테이너다.

```tsx
<EmptyState
  accessible
  accessibilityLabel="아직 기록이 없습니다"
  title="아직 기록이 없습니다"
/>
```

재시도·추가·이동 동작은 소비 앱이 별도 Button으로 조합한다. 데이터 로딩과 오류 상태를 같은 빈 상태로 표현하지 않는다.

### Dialog · BottomSheet (`0.4.0`부터)

`Dialog`는 화면 가운데, `BottomSheet`는 화면 아래에 뜨는 창 틀이다. 제목·문구·버튼은 앱이 안에 넣는다.

```tsx
const insets = useSafeAreaInsets();

<Dialog visible={open} onClose={close} insets={insets}>
  <Text accessibilityRole="header">처음부터 다시 할까요?</Text>
  <Button label="다시 시작" onPress={restart} />
  <Button label="취소" variant="secondary" onPress={close} />
</Dialog>

<BottomSheet visible={open} onClose={close} insets={insets} handle>
  <ScrollView>{rows}</ScrollView>
</BottomSheet>
```

| prop | 설명 |
|---|---|
| `visible` · `onClose` | 열림 상태는 앱이 가진다. 안드로이드 뒤로 가기, Web의 Esc, 창 바깥 누르기가 `onClose`를 부른다 |
| `closeOnBackdrop` | `false`면 바깥을 눌러도 닫히지 않는다. 뒤로 가기는 그대로 `onClose`를 부른다 |
| `backdropLabel` | 바깥 영역의 보조기술용 이름. 창 안에 닫기 버튼이 있으면 넣지 않는다 |
| `insets` | 상태 줄·내비게이션 바 높이. 앱이 `useSafeAreaInsets()` 값을 넘긴다. 공통 패키지는 safe-area 라이브러리에 의존하지 않는다 |
| `style` | 창 틀(색·모서리·폭·테두리) |
| `contentStyle` | `Dialog` 안쪽 여백과 간격 |
| `height` · `handle` | `BottomSheet`의 고정 높이와 위쪽 손잡이 표시. 손잡이는 모양일 뿐 끌어서 닫는 동작은 없다 |

- `Dialog`는 내용이 길면 창 안에서 스크롤한다. `BottomSheet`는 목록을 담는 일이 많아 스크롤을 앱이 넣는다.
- `Dialog`는 키보드가 뜨면 가려진 만큼 위로 비켜난다. `0.4.0`은 React Native 0.83 안드로이드에서 키보드가 내려간 뒤 높이를 끝없이 다시 계산하는 문제가 있어 `0.4.1` 이상을 쓴다.
- 창 안에 닫을 수 있는 버튼을 둔다. 바깥 누르기만으로 닫게 하지 않는다.

### Screen (`0.4.0`부터)

앱 바탕색(`canvas`)으로 화면을 채우고 내용을 안전 영역 안에 놓는다.

```tsx
<Screen insets={useSafeAreaInsets()} scroll maxWidth={480} contentStyle={{ padding: 20 }}>
  {children}
</Screen>
```

- 머리줄이나 탭 막대가 이미 가린 쪽은 `insets`에서 뺀다(예: `{ bottom: insets.bottom }`).
- 화면 안에 `FlatList` 같은 목록이 있으면 `scroll`을 쓰지 않는다.
- 머리줄, 탭 막대, 화면 이동은 앱이 가진다.

### Theme (`DesignThemeProvider`, 0.2.0부터)

앱이 다크 모드·큰 글씨 모드처럼 자기 테마를 가질 때, 공통 컴포넌트의 색·글자 크기·컨트롤 높이를 앱 값으로 바꾼다. Provider가 없으면 기본 테마(`defaultDesignTheme`)를 쓰므로 기존 화면은 그대로다.

```tsx
import { DesignThemeProvider } from '@bangmim/design-core';

<DesignThemeProvider
  theme={{
    colors: { ink: '#FFFFFF', surface: '#1C1C1E', primary: '#78977F', onPrimary: '#FFFFFF' },
    typography: { body: 20, bodyLineHeight: 28, button: 22 },
    sizes: { controlHeight: 72 },
  }}
>
  {children}
</DesignThemeProvider>
```

- 넘기지 않은 값은 기본 테마 값을 쓴다(그룹별 부분 덮어쓰기).
- `colors`: `ink`, `muted`, `surface`, `canvas`, `subtle`, `border`, `primary`, `primaryPressed`, `onPrimary`, `danger`, `success`, `scrim`(`0.4.0`부터, 뜨는 창 뒤를 덮는 반투명 색)
  - `canvas`는 화면 바탕, `subtle`(`0.3.0`부터)은 보조 버튼과 빈 상태의 옅은 바탕이다. `subtle`을 넘기지 않으면 `canvas`와 같은 값을 쓰므로 `0.2.0`과 모양이 같다.
- `typography`: `body`, `bodyLineHeight`, `caption`, `title`, `button`, `buttonWeight`(`0.3.0`부터, 기본 `'700'`)
- `sizes`: `controlHeight`(Button·Input 최소 높이), `controlHeightSmall`(small Button), `icon`·`iconSmall`(`0.3.0`부터, 버튼 아이콘 크기, 기본 20·16)
- 색 값은 앱이 가진다. 공통 패키지에 앱별 색 묶음을 넣지 않는다. 앱에만 있는 색(게임 판, 그래프 등)은 테마에 넣지 않고 앱 코드에 둔다.
- 글자와 바탕의 대비(`ink`/`surface`, `onPrimary`/`primary`, `muted`/`surface`)는 4.5:1 이상을 권장하며 앱이 확인한다.
- `spacing`, `radii`는 바꾸지 않는다.
- `theme` 객체는 앱에서 `useMemo` 등으로 고정해 넘긴다. 매 렌더 새 객체를 넘기면 스타일을 매번 다시 만든다.
- 현재 테마 값은 `useDesignTheme()`, 병합 결과는 `createDesignTheme(overrides)`로 얻는다.
- 모드 선택(라이트/다크/시스템)과 저장은 앱이 한다. 공통 패키지는 OS 설정을 직접 읽지 않는다.

## 호환성과 버전 (초안·미확정)

현재 상태:

- `0.5.0`에서는 tokens·core·web의 버전이 같고, `design-core`·`design-web`은 정확히 같은 버전(`0.5.0`)의 `design-tokens`를 dependency로 사용한다. `0.5.0`은 `design-web`을 처음 더한 버전이며 tokens·core의 동작은 `0.4.1`과 같다.

미확정 정책 후보 (확정되기 전까지 공개 계약이 아니다):

- 공개 패키지의 breaking change를 SemVer major 변경으로 처리할지, `0.x` 기간의 버전 증가 규칙을 어떻게 둘지
- tokens와 core가 항상 동일한 릴리스 버전을 사용할지
- 패키지 registry와 설치 명령은 Public registry 결정 기록이 추가된 뒤 이 문서에 확정한다.

## 접근성 검증 기준

- 제목은 heading 역할과 일관된 시각적 계층을 유지한다. 세부 heading level은 플랫폼별 검증 후 확정한다.
- 입력에는 visible label 또는 명시적인 `accessibilityLabel`을 제공한다.
- Button은 label, disabled, loading/busy 상태를 보조기술에 전달한다.
- 색상만으로 상태를 구분하지 않는다.
- Web에서는 키보드 focus와 Enter/Space 동작을 별도로 확인한다.
