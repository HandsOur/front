# 테스트 규칙

> 이 파일은 **이 저장소의 사실**만 적는다 — 경로·환경·도구·명령.
> 어느 저장소에나 통하는 원칙(층 배치, 모킹 경계, 자가검증)은
> [skills/testing](../skills/testing/SKILL.md) 과 [testing-anti-patterns](../skills/testing/testing-anti-patterns.md) 에 있다.

**레퍼런스 구현은 문서가 아니라 파일이다.**

| 무엇을 쓰나 | 골격을 복사할 파일 |
| --- | --- |
| 컴포넌트 렌더 테스트 | `apps/web/__tests__/unit/shared/ui/Button.test.tsx` |
| 순수 함수 테스트 | `apps/web/__tests__/unit/shared/lib/embed.test.ts` |
| 비동기 · 타임아웃 테스트 | `apps/web/__tests__/unit/shared/bridge/bridgeWeb.test.ts` |
| MSW + 쿼리 훅 통합테스트 | 아직 없다. 첫 통합테스트를 쓰는 사람이 `__tests__/integration/` 에 만들고 이 줄을 갱신한다 |

새 테스트는 문서를 읽고 짜내는 게 아니라 이 파일을 열어서 시작한다.

---

## 라우팅

| 요청          | 경로                                                                       |
| ------------- | -------------------------------------------------------------------------- |
| 테스트 작성   | [skills/testing](../skills/testing/SKILL.md) → `test-agent` 위임            |
| 테스트 리뷰   | [skills/review-test](../skills/review-test/SKILL.md) → `reviewer` 위임      |
| 케이스 선정만 | [skills/generate-test-strategy](../skills/generate-test-strategy/SKILL.md)  |
| MSW 핸들러    | [skills/msw-mock](../skills/msw-mock/SKILL.md)                              |

**메인 컨텍스트에서 테스트 파일을 직접 Write/Edit 하지 않는다.** 전략 수립·케이스 선정은
`test-agent` 안에서 일어나고, 메인은 위임 프롬프트 구성과 결과 검수만 한다.

위임 프롬프트에 반드시 포함할 것:

- 이 파일과 [testing-anti-patterns](../skills/testing/testing-anti-patterns.md) 를 먼저 Read 할 것
- 대상 소스의 **FSD 좌표**(레이어/슬라이스)와 테스트 파일이 놓일 `__tests__/` 경로
- 가짜 통과 자가검증 시 `git stash` 금지 — 파일 복사 → `git show HEAD:<path>` 덮어쓰기 → 복원
  ([subagent-routing](./subagent-routing.md) 의 `작업 트리 보호 규칙`)

---

## 실행 명령

이 저장소는 **pnpm 모노레포**다. `yarn` / `npm` 은 동작하지 않는다.

```bash
pnpm --filter web test                          # vitest run — 완료 판정은 항상 이걸로
pnpm --filter web test -- __tests__/unit/shared/ui/Button   # 단일 경로 (작성 중 빠른 확인용)
pnpm --filter web test -- -t "케이스명"          # 케이스 필터
pnpm --filter web exec tsc --noEmit             # 타입 체크 (__tests__ 포함)
pnpm --filter web exec eslint <파일>             # 린트 검증
pnpm --filter web test:e2e                      # Playwright — 명시 요청 시에만
```

- **`pnpm --filter web lint` 는 검증용이 아니다.** `eslint . --fix` 라 파일을 고친다. 검증엔 `exec eslint`.
- **`pnpm --filter web type-check` 는 없다.** web 에는 그 스크립트가 없다 — 위의 `exec tsc --noEmit` 을 쓴다.
  (루트 `pnpm type-check` 는 스크립트가 있는 `apps/mobile` 만 돈다.)
- **완료 판정을 단일 경로 실행으로 하지 않는다.** 공용 하네스(`__tests__/vitest.setup.tsx`,
  `__tests__/setup/**`)나 공통 컴포넌트를 건드리면 무관한 테스트가 깨진다. 대상만 돌리면
  초록불인데 다른 파일이 깨져 있는 상태로 완료 보고하게 된다.

---

## 파일 위치와 실행 환경

**축이 하나다.** 디렉토리가 레벨을 정하고, 환경은 전부 jsdom 으로 고정돼 있다.

`vitest.config.mts` 는 `environment: 'jsdom'` 단일 설정이다. node/jsdom 프로젝트 분리도,
`.dom.` 같은 환경 접미사도 **없다.** 다른 저장소 규칙을 여기 옮겨 오지 마라.

### 수집 대상

```
apps/web/__tests__/unit/**/*.{test,spec}.{ts,tsx}          ← 단위/컴포넌트
apps/web/__tests__/integration/**/*.{test,spec}.{ts,tsx}   ← 통합 (MSW)
apps/web/src/**/*.{test,spec}.{ts,tsx}                     ← 허용되지만 현재 미사용
apps/web/__tests__/e2e/**                                  ← vitest exclude. Playwright 전용
```

- **소스 옆 병치(colocate)는 하지 않는다.** 기존 테스트가 전부 `__tests__/` 아래에 있다.
- `.test.ts(x)` / `.spec.ts(x)` 가 아니면 **vitest 가 조용히 스킵한다.**

### 레벨 판정

| 디렉토리                 | 무엇이 들어가나                                    | 판정                        |
| ------------------------ | -------------------------------------------------- | --------------------------- |
| `__tests__/unit/`        | 순수 함수 · 스키마 · 계산 훅 · 단일 컴포넌트 렌더  | 입력 → 출력이 곧 계약인가   |
| `__tests__/integration/` | MSW 를 타거나 · `createWrapper()` 로 쿼리를 돌리거나 | 앱 경계를 세워야 재현되는가 |
| `__tests__/e2e/`         | Playwright (`*.spec.ts`)                            | 실제 브라우저 + 서버가 필요한가 |

### 경로는 소스의 FSD 좌표를 미러링한다

```
apps/web/src/shared/ui/Button/Button.tsx
apps/web/__tests__/unit/shared/ui/Button.test.tsx

apps/web/src/shared/lib/embed.ts
apps/web/__tests__/unit/shared/lib/embed.test.ts

packages/bridge/src/web.ts
apps/web/__tests__/unit/shared/bridge/bridgeWeb.test.ts   ← 워크스페이스 패키지는 그걸 쓰는 앱 아래에 둔다
```

MSW 를 쓰는 훅/쿼리 통합테스트는 `__tests__/integration/hooks/{도메인}/` 에 둔다.

### fixture 배치

- 공유 fixture·mock 데이터는 테스트와 같은 디렉토리에 `{Name}.mocks.ts`. `.test.ts` 로 지으면
  vitest 가 테스트로 수집하다 "no test found" 로 실패한다.
- 도메인 전역에서 쓰는 MSW 핸들러는 `__tests__/setup/msw/handlers/{도메인}.handlers.ts`.
- E2E 스토리지 상태는 `__tests__/fixtures/`.

---

## 하네스가 주는 것 / 안 주는 것

| 파일                                    | 제공                                                                                      |
| --------------------------------------- | ----------------------------------------------------------------------------------------- |
| `__tests__/vitest.setup.tsx`            | MSW 생명주기(`listen`/`resetHandlers`/`close`) + Next 모듈 mock 5종                        |
| `__tests__/setup/msw/server.ts`         | `setupServer(...signHandlers)`                   |
| `__tests__/integration/utils/wrapper.tsx` | `createWrapper()` — `QueryClientProvider` (retry off, gcTime 0)                          |

**전역 setup 이 이미 mock 하는 것** — `next/image`, `next/navigation`, `next-view-transitions`,
`next-auth/react`, `next/server`. **중복 mock 하지 않는다.** 다른 값이 필요할 때만 그 파일에서 덮는다.

그 밖의 모듈 mock 을 어디에 둘지는 **`vi.mock` 판정 순서**가 정한다 —
시나리오마다 값이 달라지거나 그 테스트가 직접 단언하는 스파이는 테스트 파일에 남기고,
그 외 전부는 전역 setup 으로 올린다. → [skills/testing](../skills/testing/SKILL.md)

---

## 이 저장소에서 반드시 한 번 깨지는 것들

- **`globals` 미설정** → `describe / it / expect / vi / afterEach` 를 `vitest` 에서 **import** 한다.

- **jest-dom 매처를 쓸 수 없다** → `@testing-library/jest-dom` 을 **설치하지 않았다.** `toBeInTheDocument()` /
  `toBeDisabled()` 는 없다. 존재는 `expect(el).toBeDefined()` · `expect(el).not.toBeNull()`,
  상태는 `expect((btn as HTMLButtonElement).disabled).toBe(true)` 처럼 **DOM 프로퍼티를
  vitest 기본 매처로** 단언한다. 막는 것은 lint 가 아니라 **부재 그 자체**이고,
  `tsc --noEmit` 이 먼저 터진다.

- **cleanup 이 전역이 아니다** → 컴포넌트를 렌더하는 파일은 `afterEach(() => cleanup())` 을
  **직접 쓴다.** 안 쓰면 앞 테스트의 DOM 이 남아 `getByText` 가 "multiple elements" 로 터진다.

- **MSW 핸들러 URL 은 절대 경로다** → base 는 `http://localhost/api`
  (`vitest.config.mts` 의 `environmentOptions.jsdom.url` 이 `http://localhost`).
  이 저장소는 `onUnhandledRequest: 'error'` 라 상대 경로로 쓰면 **테스트가 실패한다** —
  조용히 통과하지 않는 쪽을 택했다.

- **응답 봉투를 벗기지 마라** → 백엔드는 모든 응답을 HTTP 200 으로 내린다. 성공은
  `{ success, status, data }`, 실패는 `{ error: { code, message } }`. 에러 케이스를
  HTTP 4xx/5xx 로 흉내 내면 실제 코드 경로를 타지 않는다. → [msw-mock](../skills/msw-mock/SKILL.md)

- **통합테스트에서 `createWrapper()` 를 쓴다** → 지역에서 `new QueryClient()` 를 직접 만들면
  retry·gcTime 기본값이 살아 있어 실패 케이스가 3번 재시도되고 테스트가 느려지거나 타임아웃된다.

- **i18n 이 없다** → 단언 대상은 **한국어 문구 그 자체**다. key 문자열이 아니다.
  문구가 바뀌면 테스트도 같이 고친다 — 이 저장소는 그 비용을 감수하기로 한 쪽이다.

- **MSW 생명주기를 테스트에서 다시 부르지 마라** → `server.listen()` / `resetHandlers()` /
  `close()` 는 `vitest.setup.tsx` 가 전역으로 부른다. 파일에서 또 부르면 다른 파일의
  핸들러까지 걷어내 순서 의존이 생긴다.

- **타입·린트 우회 금지** — 테스트 코드도 동일하다. `any` / `as any` / `@ts-ignore` /
  `eslint-disable` 로 넘기지 않는다. → [conventions](./conventions.md) 의 `TypeScript 규칙`

---

## 모킹 경계 — 원칙을 이 저장소 수단에 매핑

원칙(경계가 바깥일수록 강하다)은 [skills/testing](../skills/testing/SKILL.md) 에 있다. 수단만 여기 적는다.

| 원칙상 경계                | 이 저장소 수단                                                            |
| -------------------------- | ------------------------------------------------------------------------- |
| 네트워크 경계              | **MSW** — `server.use()` 로 시나리오별 응답을 덮는다 (`afterEach` 자동 복원) |
| 실제 구현 유지 + 호출 관찰 | `vi.spyOn`                                                                |
| 모듈 교체 (최후)           | `vi.mock` — **반드시 `importOriginal` 형태**                              |

```ts
// ❌ 모듈 전체 교체 — Button 외의 export 가 전부 사라진다
vi.mock('@/shared/ui/Button', () => ({ Button: vi.fn() }));

// ✅ 실제 모듈을 살리고 필요한 export 만 덮는다
vi.mock('@/shared/ui/Button', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/shared/ui/Button')>()),
  Button: vi.fn(),
}));
```

> 지금은 다른 export 를 쓰는 컴포넌트가 없더라도, 나중에 자식이 하나만 import 하면
> "undefined 컴포넌트" 로 터지고 원인이 mock 이라는 걸 알아채기 매우 어렵다. **처음부터 `importOriginal`.**

### MSW 구성

```
apps/web/__tests__/setup/msw/server.ts            ← setupServer — vitest 전용
apps/web/__tests__/setup/msw/handlers/*.ts        ← 도메인별 핸들러 (현재: sign)
```

- 브라우저 worker(`setupWorker`)는 **없다.** MSW 는 테스트에서만 뜬다.
- 전역 핸들러에는 **성공 응답만** 둔다. 에러·빈 목록·지연 같은 시나리오는 테스트에서
  `server.use()` 로 덮는다. → [msw-mock](../skills/msw-mock/SKILL.md)

---

## E2E

- `playwright.config.ts` 에 `baseURL: 'http://localhost:3000'` 이 있다. 전체 URL 을 하드코딩하지 말고
  `page.goto('/login')` 처럼 **경로만** 쓴다.
- `webServer.command` 는 `pnpm dev` 이고 `reuseExistingServer` 가 켜져 있다 — 이미 띄워 둔
  개발 서버가 있으면 그걸 쓰고, 없으면 Playwright 가 직접 띄운다.
- 프로젝트가 3개다. `setup`(`auth.setup.ts`) → `chromium`(로그인 상태,
  `__tests__/fixtures/user.json` 주입) / `chromium-no-auth`(비로그인). **로그인이 필요 없는
  시나리오는 `chromium-no-auth` 로 보낸다** — 안 그러면 setup 의존성 때문에 느려진다.
- `data-testid` 는 role / label / placeholder 로 안 잡히는 요소에만. 명명은
  [conventions](./conventions.md) 의 `네이밍 규칙` (kebab-case).
