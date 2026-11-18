# CLAUDE.md — 프로젝트 컨텍스트 & 컨벤션

> 이 파일은 모든 세션에 자동으로 로드됩니다.
> **500줄 이하**로 유지하고, 상세 내용은 skills/ 하위 파일로 위임하세요.
> "Context Rot"을 방지하려면 범용적인 내용만 여기에 두세요.

---

## 프로젝트 개요

- **프로젝트명**: 핸즈아워 (hands-our) — 한국수어(KSL) 영상 단어사전 · 학습 앱
- **저장소**: <https://github.com/HandsOur/front> (GitHub)
- **이슈 트래커**: GitHub Issues
- **기본 브랜치**: `main` / 개발 브랜치: `develop`
- **런타임**: Node **26.13.1** (`.nvmrc`). 루트 `engines` 는 `>=26`
- **패키지 매니저**: **pnpm 9.6.0** (`node-linker=hoisted`) — npm/yarn 사용 금지

### 기획·디자인 원본은 별도 저장소다

코드 저장소에 스펙을 복사해 두지 않습니다. 원본은 항상 아래입니다.

| 문서 | 무엇이 들어 있나 |
| --- | --- |
| `~/Desktop/hands-our-spec/docs/project-plan.md` | MVP 범위, 기능 요구사항(F-01~F-14), API 후보, 개발 단계 |
| `~/Desktop/hands-our-spec/docs/design-tokens.md` | **디자인 토큰의 원본.** 색·글자·간격 스케일과 대비 규칙 |
| `~/Desktop/hands-our-spec/docs/webview-strategy.md` | **웹뷰/네이티브 분담과 브릿지 계약.** 구조 결정의 근거 |
| `~/Desktop/hands-our-spec/docs/open-questions.md` | 미확정 항목. **"미정"인 것을 코드로 먼저 정하지 마세요** |
| Figma `화면 v1` | 화면 16개 (390×844). <https://www.figma.com/design/TipPRa0dx5NGvWMhcUyFD2> |

스펙과 코드가 어긋나면 **스펙이 기준**입니다. 의도적으로 다르게 간 곳은
해당 파일 주석에 이유를 적습니다 (예: `packages/config/tailwind-preset.js` 상단).

### 모노레포 구성 (pnpm workspace + turborepo)

| 워크스페이스 | 패키지명 | 내용 |
| --- | --- | --- |
| `apps/web` | `web` | **Next.js 16 App Router** + React 19. 작업 대부분이 여기서 일어남 |
| `apps/mobile` | `@hands-our/mobile` | React Native 0.88 **앱 셸**. 네이티브 탭 바 + 탭별 웹뷰 |
| `packages/config` | `@hands-our/config` | 공유 tsconfig + **디자인 토큰 프리셋** |
| `packages/bridge` | `@hands-our/bridge` | 웹 ↔ 네이티브 계약. `/web` `/native` 서브경로 |

---

## 아키텍처 — Feature-Sliced Design (FSD)

`apps/web/src` 는 **FSD** 로 구성됩니다. 레이어는 위에서 아래로만 의존합니다.

```
app       →  전역 provider / layout / 글로벌 스타일
pages     →  화면 조립 (FSD Pages 레이어. Next Pages Router 아님)
widgets   →  여러 feature 를 묶는 독립 UI 블록
features  →  사용자 행위 1개 단위 (검색, 즐겨찾기 토글, 따라하기 …)
entities  →  도메인 모델 + 그 도메인의 API/쿼리 (sign, category, favorite)
shared    →  도메인을 모르는 공용 자산 (ui, lib, api, config, types)
```

- **의존 방향(단방향)과 형제 슬라이스 금지는 `eslint-plugin-boundaries` 가 강제**합니다.
  룰 원본은 `apps/web/eslint.config.ts` 이며, 문서에 방향표를 복사해 두지 않습니다.
  확인: `pnpm --filter web exec eslint src`
- **Next.js 라우팅은 `apps/web/app/`** — 라우트 파일은 FSD Pages 를 re-export 만 합니다.
  (`src/` 밖이라 린트가 못 잡습니다. 리뷰에서 봅니다.)
- `apps/web/pages/README.md` 는 Next 가 `src/pages` 를 Pages Router 로 오인하지 않게 막는
  **의도된 더미 폴더**입니다. 지우지 마세요.

---

## 이 저장소에서 반드시 알아야 할 것

### 1. 같은 화면이 브라우저와 앱 웹뷰 양쪽에서 뜬다

앱 안에서는 **네이티브가 하단 탭 바를 그립니다**. 웹이 탭 바를 또 그리면 두 개가 됩니다.

- 판정은 `src/shared/lib/embed.ts` **한 곳**에서만 합니다 (쿼리 `?embed=app` + User-Agent).
- `proxy.ts` 가 결과를 헤더로 실어 보내고, 서버 레이아웃이 그걸 읽습니다.
  (App Router 의 `layout.tsx` 는 `searchParams` 를 못 받습니다.)
- 식별 방식은 아직 미정입니다 (스펙 9절). 바꿀 때 고칠 파일은 `embed.ts` 하나입니다.

### 2. 브릿지는 공개 API다 — 추가만 한다

웹은 배포하면 모두가 최신이지만 **앱은 사용자가 업데이트를 눌러야** 최신입니다.
현장에는 항상 "최신 웹 + 구버전 앱"이 있습니다.

- `packages/bridge/src/contract.ts` 에서 **삭제하거나 시그니처를 바꾸지 않습니다.**
- 새 메서드는 반드시 `can('method')` 뒤에 숨깁니다. 안 그러면 구버전 앱에서 전부 타임아웃입니다.
- 브라우저에서는 브릿지가 없고, 그래도 **화면이 터지지 않아야** 합니다.

### 3. 디자인 토큰의 원본은 프리셋 하나다

`packages/config/tailwind-preset.js` 가 색·글자·간격 전부를 들고 있고,
웹과 RN 이 **같은 파일을 preset 으로** 씁니다. 값을 앱 쪽에 복사하지 마세요.

**대비 규칙 (스펙 3.2절, 코드로 고정되어 있음)**

- `primary-500 #FF6B00` 은 **글자가 없는 요소 전용**입니다 (아이콘·재생 버튼·활성 탭).
  흰 글자와 2.9:1 이라 WCAG 실패입니다.
- 채움 버튼은 `brand-strong`(primary-700) 배경 + 흰 글자, 눌림은 `brand-pressed`.
- 빨강은 역할이 셋입니다 — `error`(오류·삭제) / `badge`(글자 없는 배지) / `warning-text`(경고 문장).

`cn()`(`src/shared/lib/utils.ts`)은 **토큰 스케일을 가르친 `tailwind-merge`** 입니다.
기본 twMerge 를 쓰면 `text-300`(크기)과 `text-text-inverse`(색)를 같은 종류로 보고
흰 글자를 지워 버립니다. 토큰을 추가하면 프리셋의 `tokenKeys` 가 자동으로 따라옵니다.

---

## 폴더 구조 (핵심만)

```
apps/web/
  app/              ← Next.js App Router (라우팅 전용, re-export 만)
  pages/            ← Next Pages Router 차단용 더미 (README 만)
  proxy.ts          ← 임베드 판정을 헤더로 (Next 16: middleware → proxy)
  src/
    app/            ← FSD App 레이어 (providers/, styles/)
    pages/ widgets/ features/ entities/ shared/
  __tests__/
    unit/ integration/ e2e/ fixtures/
    setup/msw/      ← MSW server + 도메인별 handlers
    vitest.setup.tsx
apps/mobile/        ← RN 앱 셸 (탭 바 + 탭별 웹뷰)
packages/config/    ← 공유 tsconfig + 디자인 토큰 프리셋
packages/bridge/    ← 웹 ↔ 네이티브 계약
.claude/
  CLAUDE.md  rules/  skills/  agents/  context/
```

---

## 빠른 참조 — Skills 네비게이션

| 작업                             | Skill 호출               |
| -------------------------------- | ------------------------ |
| 뭘 테스트할지 정하기 (케이스 선정) | `/generate-test-strategy` |
| 테스트 작성                      | `/testing`               |
| 테스트 코드 리뷰 요청            | `/review-test`           |
| API mock / MSW 핸들러            | `/msw-mock`              |
| 컴포넌트 생성                    | `/component-gen`         |
| 코드 리뷰 요청                   | `/review-code`           |
| 웹 ↔ RN 이관 동일성 리뷰         | `/review-parity`         |
| 코드 설명                        | `/explain-code`          |
| 커밋                             | `/commit`                |
| 비즈니스 로직 구조 설계          | `/business-logic`        |
| 에뮬레이터 / 시뮬레이터 기동      | `/run-emulator`          |

> 테스트 흐름: `/generate-test-strategy` → `/testing`(`test-agent` 위임) → `/review-test`(`reviewer` 위임)
>
> 테스트의 **원칙**은 `/testing`, 이 저장소의 **사실**(경로·환경·실행 명령)은
> [rules/testing.md](rules/testing.md) 가 원본입니다.

---

## 빌드 & 테스트 명령어

**Node 26 에서 돌아야 합니다.** `nvm use` 로 `.nvmrc` 를 따르세요.

```bash
# 루트 (turbo — 전 워크스페이스)
pnpm dev
pnpm build
pnpm lint
pnpm type-check          # 세 워크스페이스 전부 돈다
pnpm test
pnpm format

# apps/web 만
pnpm --filter web dev            # next dev --turbopack (http://localhost:3000)
pnpm --filter web test           # vitest run — 검증은 항상 이걸로
pnpm --filter web build

# 타입 체크 — web 단독
pnpm --filter web exec tsc --noEmit

# 린트 검증 — `pnpm --filter web lint` 는 `eslint . --fix` 라 파일을 고친다
pnpm --filter web exec eslint <파일>

# 모바일
pnpm --filter @hands-our/mobile exec tsc --noEmit
pnpm --filter @hands-our/mobile test
```

> **주의**: `pnpm --filter web lint` 는 `--fix` 입니다. **검증엔 `exec eslint`** 를 쓰세요.

---

## 핵심 코딩 컨벤션

- **언어**: TypeScript **6.0.3** strict (`@hands-our/config/tsconfig/base.json` 상속)
  - TS 7 은 쓸 수 없습니다 — `typescript-eslint` 가 `<6.1.0` 까지만 지원합니다.
- **ESLint 9.39.x (maintenance 라인)** — 10 으로 못 올립니다. `eslint-plugin-react` 가 `^9.7` 까지입니다.
- **경로 별칭**: `@/*` → `apps/web/src/*`
  - `vitest.config.mts` 에 같은 별칭을 **직접** 적어 뒀습니다. `tsconfig` 의 `paths` 를 고치면 거기도 고치세요.
- **포맷터**: prettier — `singleQuote`, `semi`, `printWidth: 120`, import 자동 정렬 (FSD 레이어 순서)
- **스타일**: Tailwind CSS 3 + shadcn/ui (`src/shared/ui/ui/` 가 shadcn 원본, **직접 수정 금지**)
- **서버 상태**: TanStack Query v5 — `entities/{도메인}/api/{도메인}.queries.ts` 의 쿼리 팩토리
- **폼**: react-hook-form + **zod** (`@hookform/resolvers/zod`)
- **오버레이**: `overlay-kit`
- **커밋**: Conventional Commits + GitHub 이슈 번호 (`Closes #123`)

> 상세 컨벤션 → [rules/conventions.md](rules/conventions.md)
>
> `rules/` 와 `skills/` 의 예시 일부는 형제 프로젝트 **onsquad**(`~/Desktop/fsd-onsquad`)에서
> 실측으로 얻은 것이라 크루·스쿼드 도메인을 그대로 씁니다. 교훈은 그대로 유효하므로
> 핸즈아워 도메인으로 고쳐 쓰지 마세요 — 재본 적 없는 사실이 됩니다.

---

## 항상 지켜야 할 규칙

1. **시크릿 절대 하드코딩 금지** — `NEXT_PUBLIC_*` 환경변수 사용
2. **FSD 린트 에러를 우회하지 않는다** — 상대 경로나 `eslint-disable` 로 넘기지 말고 코드를 옮긴다
3. **패키지 매니저는 pnpm** — `yarn`/`npm` 을 문서·스크립트·프롬프트에 쓰지 않는다
4. **스펙이 "미정"인 것을 코드로 먼저 정하지 않는다** — `open-questions.md` 를 보고, 정해야 하면 물어본다
5. **타입·린트 우회 금지** — `any` / `as any` / `@ts-ignore` / `eslint-disable` 로 넘기지 않는다
6. **컨텍스트 윈도우 80% 초과 시** — `/compact` 실행 후 계속
7. **탐색/분석이 필요한 작업** — subagent로 분리 ([rules/subagent-routing.md](rules/subagent-routing.md))
