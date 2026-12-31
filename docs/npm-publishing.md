# npm 배포 안내

## 패키지

- `@bangmim/design-tokens`
- `@bangmim/design-core`
- `@bangmim/design-web`
- 세 패키지는 항상 같은 버전으로 배포한다. `design-core`·`design-web`은 정확히 같은 버전의 `design-tokens`를 dependency로 사용한다.
- registry: `https://registry.npmjs.org/` (public)

## 설치

```bash
npm install @bangmim/design-tokens@0.5.0 @bangmim/design-core@0.5.0
```

앱에서는 정확한 버전과 lockfile을 사용한다.

## 자동 배포 (trusted publishing)

`v<major>.<minor>.<patch>` tag가 push되면 `.github/workflows/publish-packages.yml`이 실행된다.

1. tokens·core·web 버전이 같은지, tag가 `v<버전>`과 같은지 확인
2. `npm run verify` (build → typecheck → test → pack → consumer 설치 검사)
3. tokens publish
4. core publish
5. web publish

3~5단계는 npm에 같은 버전이 이미 있으면 건너뛴다.

npm 인증은 GitHub Actions OIDC(trusted publishing)로 하며 저장소에 npm token을 두지 않는다. workflow에는 `id-token: write` 권한과 npm CLI 11.5.1 이상이 필요하다.

tag push와 publish는 외부 상태를 바꾸므로 관리자 승인 후 실행한다. 이미 배포한 버전은 덮어쓰지 않고 새 patch 버전을 만든다.

## 첫 배포 (최초 1회, 수동)

trusted publisher는 npmjs.com의 패키지 설정에서 등록하므로, 패키지가 npm에 없는 첫 배포는 관리자가 로컬에서 직접 한다. 2단계 인증이 필요하다.

```bash
npm login
npm ci
npm run verify
npm publish --workspace @bangmim/design-tokens --access public
npm publish --workspace @bangmim/design-core --access public
```

`@bangmim/design-web`처럼 나중에 추가한 패키지도 npm에 처음 올릴 때는 관리자가 로컬에서 그 패키지만 한 번 직접 배포하고, 아래 설정으로 trusted publisher를 등록한 뒤 tag를 push한다. 자동 배포는 npm에 이미 있는 버전을 건너뛰므로, 손으로 올린 web은 건너뛰고 tokens·core만 발행한다.

```bash
npm publish --workspace @bangmim/design-web --access public
```

## 첫 배포 후 설정 (npmjs.com, 패키지마다)

1. Packages → 패키지 → Settings → Trusted publishing → GitHub Actions
   - Organization or user: `bangmim`
   - Repository: `design-system`
   - Workflow filename: `publish-packages.yml`
2. Settings → Publishing access → `Require two-factor authentication and disallow tokens`

## 문제 대응

- verify가 실패하면 publish하지 않는다.
- 문제가 있는 버전은 앱 dependency를 이전 버전으로 되돌리고, 수정은 새 patch 버전으로 배포한다.

## 이전 배포

`0.1.0`은 GitHub Packages(`npm.pkg.github.com`, private)에만 있다. `0.1.1`부터 npm public registry를 사용한다.
