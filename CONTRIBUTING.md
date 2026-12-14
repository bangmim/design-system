# 기여 안내

## 기본 원칙

- 공통 패키지(`packages/tokens`, `packages/core`)에는 특정 앱의 도메인 로직을 넣지 않습니다. 저장소, 분석, 광고, 결제 등은 앱 코드에 남깁니다.
- 컴포넌트 공개 API는 [`docs/public-api.md`](./docs/public-api.md)를 기준으로 합니다.
- 공식 검증 기준은 README의 「현재 지원 기준」을 따릅니다.

## 작업 흐름

1. `develop` 브랜치에서 작업 브랜치를 만듭니다.
   - 형식: `<type>/<kebab-case-description>`
   - 허용 타입: `feat`, `fix`, `chore`, `test`, `docs`, `refactor`
   - 예: `feat/input-error-state`, `docs/button-examples`
2. 변경 후 아래 검증을 로컬에서 실행합니다.

   ```bash
   npm ci
   npm run verify
   npm run gallery:export
   ```

3. `develop`을 대상으로 Pull Request를 엽니다. 본문에 변경 내용, 검증 결과, 남은 작업을 적어 주세요.
4. `quality` 검사가 통과해야 병합할 수 있습니다.

## 커밋 메시지

[Conventional Commits](https://www.conventionalcommits.org/) 형식을 사용합니다. 예: `feat: add input error state`

## 커밋하지 않는 것

- `npm pack`으로 생성한 `.tgz` 파일과 `dist` 빌드 결과
- `.env`, 토큰, 인증서 등 비밀값

## 보안 문제

보안 취약점은 이슈로 올리지 말고 [SECURITY.md](./SECURITY.md)의 절차를 따라 주세요.
