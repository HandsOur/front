# CLAUDE.md — 프로젝트 컨텍스트 & 컨벤션

> 이 파일은 모든 세션에 자동으로 로드된다.
> **500줄 이하**로 유지하고, 상세 내용은 skills/ 하위 파일로 위임한다.

---

## 프로젝트 개요

- **프로젝트명**: 핸즈아워 (hands-our) — 한국수어(KSL) 영상 단어사전 · 학습 앱
- **저장소**: <https://github.com/HandsOur/front> (GitHub)
- **이슈 트래커**: **Linear** (팀 키 `HAN`, Linear MCP 로 조회). GitHub Issues 는 쓰지 않는다
- **브랜치**: `<type>/han-<번호>-<작업명>` (앞부분은 Linear 에서 복사, 작업명은 영어 kebab-case. 예: `feat/han-12-search-bar`). 작업 브랜치는 **`develop` 에서 따서 `develop` 으로 PR**. `main` 은 배포할 때 `develop` → `main` PR 로만 들어간다
- **런타임**: Node **26.13.1** (`.nvmrc`). 루트 `engines` 는 `>=26`
- **패키지 매니저**: **pnpm 9.6.0** (`node-linker=hoisted`) — npm/yarn 사용 금지

### 기획·디자인 원본은 별도 저장소다

코드 저장소에 스펙을 복사해 두지 않는다. 원본은 항상 아래다.

| 문서 | 무엇이 들어 있나 |
| --- | --- |
| `~/Desktop/hands-our-spec/docs/project-plan.md` | MVP 범위, 기능 요구사항(F-01~F-14), API 후보, 개발 단계 |
| `~/Desktop/hands-our-spec/docs/design-tokens.md` | **디자인 토큰의 원본.** 색·글자·간격 스케일과 대비 규칙 |
| `~/Desktop/hands-our-spec/docs/webview-strategy.md` | **웹뷰/네이티브 분담과 브릿지 계약.** 구조 결정의 근거 |
| `~/Desktop/hands-our-spec/docs/open-questions.md` | 미확정 항목. **"미정"인 것을 코드로 먼저 정하지 않는다** |
| `~/Desktop/hands-our-spec/docs/mvp-plan.md` | MVP 범위와 작업 순서. **지금 어느 단계인지**는 여기서 본다 |
| `~/Desktop/hands-our-spec/docs/ksl-open-api.md` | 수어 원본 데이터의 실측과 함정 (수집은 백엔드가 한다) |
| Figma `화면 v1` | 화면 16개 (390×844). <https://www.figma.com/design/TipPRa0dx5NGvWMhcUyFD2> |

스펙과 코드가 어긋나면 **스펙이 기준**이다. 의도적으로 다르게 간 곳은
해당 파일 주석에 이유를 적는다 (예: `packages/config/tailwind-preset.js` 상단).

### 모노레포 구성 (pnpm workspace + turborepo)

| 워크스페이스 | 패키지명 | 내용 |
| --- | --- | --- |
| `apps/web` | `web` | **TanStack Start (SPA 모드)** + React 19. 웹뷰로 띄울 페이지만 담는다 |
| `apps/mobile` | `@hands-our/mobile` | React Native 0.88. **화면 대부분이 여기 들어온다** (네이티브 탭 3개) |
| `packages/config` | `@hands-our/config` | 공유 tsconfig + **디자인 토큰 프리셋** |
| `packages/bridge` | `@hands-our/bridge` | 웹 ↔ 네이티브 계약. `/web` `/native` 서브경로 |

---

## 아키텍처 — Feature-Sliced Design (FSD)

`apps/web/src` 는 **FSD** 로 구성된다. 레이어는 위에서 아래로만 의존한다.

```
app       →  전역 provider / layout / 글로벌 스타일
pages     →  화면 조립 (FSD Pages 레이어)
widgets   →  여러 feature 를 묶는 독립 UI 블록
features  →  사용자 행위 1개 단위 (검색, 즐겨찾기 토글, 따라하기 …)
entities  →  도메인 모델 + 그 도메인의 API/쿼리 (sign, category, favorite)
shared    →  도메인을 모르는 공용 자산 (ui, lib, api, config, types)
```

- **의존 방향(단방향)과 형제 슬라이스 금지는 `eslint-plugin-boundaries` 가 강제**한다.
  룰 원본은 `apps/web/eslint.config.ts` 이며, 문서에 방향표를 복사해 두지 않는다.
  확인: `pnpm --filter web exec eslint src`
- **라우팅은 `apps/web/app/routes/`** (TanStack Router 파일 기반) — 라우트 파일은 FSD Pages 를
  import 해서 `createFileRoute(path)({ component })` 로 연결만 한다. (`src/` 밖이라 린트가 못 잡는다. 리뷰에서 본다.)
- `apps/web/app/routeTree.gen.ts` 는 라우터 플러그인이 만든다. 손으로 고치지 않는다.

---

## 이 저장소에서 반드시 알아야 할 것

### 1. 화면은 RN 이 먼저다. 웹은 웹뷰로 띄울 페이지만 담는다

**새 화면은 `apps/mobile` 에 RN 네이티브로 만든다** (2026-11-21 확정, `open-questions.md` C-10 · C-11).
웹뷰는 이벤트 페이지처럼 변경이 잦을 페이지에만 쓰고, 그 페이지만 `apps/web` 에 둔다.

- 탭 3개(사전 · 즐겨찾기 · 학습)는 네이티브 화면이다 (`apps/mobile/src/screens/{탭}/`, 탭 정의는 `src/navigation/tabs.ts`).
- 웹뷰 페이지를 여는 화면은 `apps/mobile/src/screens/WebViewScreen.tsx` (`path` 하나를 받는다).
  **내비게이션에는 연결돼 있지 않다** — 어느 화면이 웹뷰인지 가르는 판별표(C-9)와 브릿지 범위(C-12)가 미정이다.
- 판별표가 나오기 전에는 화면을 웹뷰로 만들지 묻는다. 짐작으로 `apps/web` 에 화면을 만들지 않는다.
- `apps/web` 의 FSD 규칙 · 임베드 판정(`src/shared/lib/embed.ts`, 브라우저에서 판정)은 웹뷰 페이지를 만들 때 쓴다.

### 2. 브릿지는 공개 API다 — 추가만 한다

웹은 배포하면 모두가 최신이지만 **앱은 사용자가 업데이트를 눌러야** 최신이다.
현장에는 항상 "최신 웹 + 구버전 앱"이 있다.

- `packages/bridge/src/contract.ts` 에서 **삭제하거나 시그니처를 바꾸지 않는다.**
- 새 메서드는 반드시 `can('method')` 뒤에 숨긴다. 안 그러면 구버전 앱에서 전부 타임아웃이다.
- 브라우저에서는 브릿지가 없고, 그래도 **화면이 터지지 않아야** 한다.

### 3. 디자인 토큰의 원본은 프리셋 하나다

`packages/config/tailwind-preset.js` 가 색·글자·간격 전부를 들고 있고,
웹과 RN 이 **같은 파일을 preset 으로** 쓴다. 값을 앱 쪽에 복사하지 않는다.

**대비 규칙 (스펙 3.2절, 코드로 고정되어 있음)**

- `primary-500 #FF6B00` 은 **글자가 없는 요소 전용**이다 (아이콘·재생 버튼·활성 탭).
  흰 글자와 2.9:1 이라 WCAG 실패다.
- 채움 버튼은 `brand-strong`(primary-700) 배경 + 흰 글자, 눌림은 `brand-pressed`.
- 빨강은 역할이 셋이다 — `error`(오류·삭제) / `badge`(글자 없는 배지) / `warning-text`(경고 문장).

`cn()`(`src/shared/lib/utils.ts`)은 **토큰 스케일을 가르친 `tailwind-merge`** 이다.
기본 twMerge 를 쓰면 `text-300`(크기)과 `text-text-inverse`(색)를 같은 종류로 보고
흰 글자를 지워 버린다. 토큰을 추가하면 프리셋의 `tokenKeys` 가 자동으로 따라온다.

### 4. 수어 데이터는 서버 상태다

원천은 **서버 DB** 이고 프론트는 **백엔드 API 로만** 받는다 (2026-11-18 확정).

- 국립국어원 오픈API 를 프론트에서 직접 부르지 않는다. 수집·정리는 백엔드가 한다.
- 메타데이터를 JSON 으로 빌드에 넣지 않는다.
- **API 계약(경로·응답 필드·검색 위치)은 아직 미정**이다 (`open-questions.md` F절).
  정해지기 전에 `entities/sign` 의 fetch·쿼리 코드를 짐작으로 만들지 않는다.

---

## 폴더 구조 (핵심만)

```
apps/web/
  app/              ← TanStack Start srcDirectory (routes/ · router.tsx · routeTree.gen.ts. 연결만)
  vite.config.mts   ← Vite + tanstackStart({ spa }) 설정
  src/
    app/            ← FSD App 레이어 (providers/, styles/)
    pages/ widgets/ features/ entities/ shared/
  __tests__/
    unit/ integration/
    setup/msw/      ← MSW server + 도메인별 handlers
    vitest.setup.tsx
apps/mobile/        ← RN 앱 (네이티브 탭 3개 + 웹뷰 화면)
packages/config/    ← 공유 tsconfig + 디자인 토큰 프리셋
packages/bridge/    ← 웹 ↔ 네이티브 계약
.claude/
  CLAUDE.md  rules/  skills/  agents/
  context/          ← 자동 로드되지 않는다. 필요할 때 읽는다 (fsd · architecture · mobile-webview · pipeline)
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
| Linear 이슈 생성                 | `/linear-issue`          |
| 비즈니스 로직 구조 설계          | `/business-logic`        |
| 컨벤션 / 어디에 둘지 질문        | `/conventions`           |
| 에뮬레이터 / 시뮬레이터 기동      | `/run-emulator`          |

> 테스트 흐름: `/generate-test-strategy` → `/testing`(`test-agent` 위임) → `/review-test`(`reviewer` 위임)
>
> 테스트의 **원칙**은 `/testing`, 이 저장소의 **사실**(경로·환경·실행 명령)은
> [rules/testing.md](rules/testing.md) 가 원본이다.

---

## 빌드 & 테스트 명령어

**Node 26 에서 돌아야 한다.** `nvm use` 로 `.nvmrc` 를 따른다.

```bash
# 루트 (turbo — 전 워크스페이스)
pnpm dev
pnpm build
pnpm lint
pnpm type-check          # web · mobile · bridge 세 워크스페이스가 돈다
pnpm test
pnpm format

# apps/web 만
pnpm --filter web dev            # vite dev (http://localhost:3000)
pnpm --filter web test           # vitest run — 검증은 항상 이걸로
pnpm --filter web build

# 타입 체크 — web 단독 (`pnpm --filter web type-check` 도 같은 명령이다)
pnpm --filter web exec tsc --noEmit

# 린트 검증 — `pnpm --filter web lint` 는 `eslint . --fix` 라 파일을 고친다
pnpm --filter web exec eslint <파일>

# 모바일
pnpm --filter @hands-our/mobile exec tsc --noEmit
pnpm --filter @hands-our/mobile test      # jest (웹은 vitest)
```

> **주의**: `pnpm --filter web lint` 는 `--fix` 이다. **검증엔 `exec eslint`** 를 쓴다.

---

## 핵심 코딩 컨벤션

- **언어**: TypeScript **6.0.3** strict (`@hands-our/config/tsconfig/base.json` 상속)
  - TS 7 은 쓸 수 없다 — `typescript-eslint` 가 `<6.1.0` 까지만 지원한다.
- **ESLint 9.39.x (maintenance 라인)** — 10 으로 못 올린다. `eslint-plugin-react` 가 `^9.7` 까지다.
- **경로 별칭**: `@/*` → `apps/web/src/*`
  - `vitest.config.mts` 에 같은 별칭을 **직접** 적어 뒀다. `tsconfig` 의 `paths` 를 고치면 거기도 고친다.
- **포맷터**: prettier — `singleQuote`, `semi`, `printWidth: 120`, import 자동 정렬 (FSD 레이어 순서)
- **스타일**: Tailwind CSS 3 + shadcn/ui (`src/shared/ui/ui/` 가 shadcn 원본, **직접 수정 금지**)
- **서버 상태**: TanStack Query v5 — `entities/{도메인}/api/{도메인}.queries.ts` 의 쿼리 팩토리
- **폼**: react-hook-form + **zod** (`@hookform/resolvers/zod`)
- **오버레이**: `overlay-kit`
- **커밋**: Conventional Commits + Linear 이슈 키 (커밋 본문 끝에 `HAN-12`, PR 본문에 `Fixes HAN-12`)

> 상세 컨벤션 → [rules/conventions.md](rules/conventions.md)


---

## 항상 지켜야 할 규칙

1. **시크릿 절대 하드코딩 금지** — `VITE_*` 환경변수 사용 (클라이언트 번들에 박히므로 비밀값은 넣지 않는다)
2. **FSD 린트 에러를 우회하지 않는다** — 상대 경로나 `eslint-disable` 로 넘기지 말고 코드를 옮긴다
3. **패키지 매니저는 pnpm** — `yarn`/`npm` 을 문서·스크립트·프롬프트에 쓰지 않는다
4. **스펙이 "미정"인 것을 코드로 먼저 정하지 않는다** — `open-questions.md` 를 보고, 정해야 하면 물어본다
5. **타입·린트 우회 금지** — `any` / `as any` / `@ts-ignore` / `eslint-disable` 로 넘기지 않는다
6. **컨텍스트 윈도우 80% 초과 시** — `/compact` 실행 후 계속
7. **탐색/분석이 필요한 작업** — subagent로 분리 ([rules/subagent-routing.md](rules/subagent-routing.md))
