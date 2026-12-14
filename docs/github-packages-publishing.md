# GitHub Packages 배포 계약

작성일: 2026-12-10

## 목적

앱이 private GitHub Release tarball을 직접 URL dependency로 설치하지 않고, npm 표준 dependency 형태로 design-system package를 설치하도록 한다.

## 패키지

- `@bangmim/design-tokens`
- `@bangmim/design-core`
- 두 package는 같은 버전으로 publish한다.
- 현재 publish 대상 버전은 `0.1.0`이다.
- registry는 `https://npm.pkg.github.com`이다.
- package visibility는 private이다.

## Publish 흐름

`v<major>.<minor>.<patch>` tag가 push되면 `.github/workflows/publish-packages.yml`이 실행된다. 이미 존재하는 릴리스 tag로 최초 발행할 때는 GitHub Actions의 `workflow_dispatch`를 사용한다. 같은 tag를 다시 push하지 않는다.

1. npm workspace dependency 설치
2. tokens/core build
3. `GITHUB_TOKEN`의 `packages: write` 권한으로 tokens publish
4. 같은 버전의 core publish

실제 tag push와 publish는 별도 외부 상태 변경이므로 사용자 승인 후 실행한다.

## Consumer 설정

앱 저장소의 `.npmrc`에는 다음 registry만 기록한다.

```ini
@bangmim:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${GITHUB_PACKAGES_TOKEN}
```

토큰 값은 `.npmrc`, package.json, lockfile, GitHub 로그에 직접 기록하지 않는다. 로컬은 `read:packages` 권한이 있는 classic PAT를 `GITHUB_PACKAGES_TOKEN`으로 주입하고, GitHub Actions는 package 권한이 있는 `GITHUB_TOKEN` 또는 secret을 사용한다.

앱 dependency는 다음처럼 정확한 버전을 사용한다.

```json
{
  "@bangmim/design-tokens": "0.1.0",
  "@bangmim/design-core": "0.1.0"
}
```

## 검증과 rollback

- publish workflow에서 build가 실패하면 publish하지 않는다.
- consumer에서 `npm install`, typecheck, Web export, 기존 테스트를 실행한다.
- 문제가 생기면 앱 dependency를 이전 package 버전으로 되돌린다.
- 이미 publish한 package를 임의로 덮어쓰지 않고 새 patch version을 만든다.
- Release asset과 `SHA256SUMS`는 rollback·감사 증적으로 유지한다.
