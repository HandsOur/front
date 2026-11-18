# MSW 함정 체크리스트

mock 이 안 먹히거나 테스트가 이상하게 실패할 때 여기서 증상을 찾는다.
대부분 **에러 없이 조용히** 실패하는 지점들이다.

| 증상 | 원인 |
| --- | --- |
| 테스트가 조용히 스킵됨 (0 tests) | 파일 경로/이름이 `vitest.config.mts` 의 `include` 에 안 맞음 — `__tests__/unit/**` · `__tests__/integration/**` · `src/**` 의 `*.{test,spec}.{ts,tsx}` |
| E2E 스펙이 vitest 에서 안 돌아감 | 의도된 동작. `__tests__/e2e/**` 는 vitest `exclude`, Playwright 전용 |
| `ReferenceError: describe is not defined` | `globals` 미설정. `import { describe, expect, it, vi } from 'vitest'` 필요 |
| `toBeInTheDocument is not a function` | jest-dom 이 setup 에서 import 되지 않음. `toBeDefined()` / `not.toBeNull()` / DOM 프로퍼티로 단언 |
| 이전 테스트의 DOM 이 남아 `getByText` 가 여러 개 찾음 | cleanup 이 전역이 아님. 그 파일에 `afterEach(() => cleanup())` 추가 |
| 핸들러까지 요청이 도달하지 않음 | URL 이 안 맞음. 인증 호출 base 는 `http://localhost/api/bff` (상대경로·다른 origin 아님) |
| `onUnhandledRequest` 경고가 뜨는데 테스트는 통과 | 기본값이 `'warn'` 이라 통과된다. 누락을 강하게 잡으려면 그 파일에서만 `server.listen({ onUnhandledRequest: 'error' })` |
| mutation 후 목록이 갱신 안 됨 | 테스트마다 새 QueryClient 를 쓰는데 wrapper 를 안 씌웠거나, invalidate 대상 키가 실제 쿼리 키와 다름. `createWrapper()` 사용 + 쿼리 팩토리 키로 invalidate |
| 두 핸들러 중 뒤쪽이 영원히 안 먹음 | first-match-wins. param 라우트(`/crews/:crewId`)가 리터럴 라우트(`/crews/main`)보다 앞에 있는지 확인 |
| 에러 UI 가 안 뜨는데 mock 은 500 을 줌 | 백엔드는 실제로 200 + `error.code` 로 실패를 준다. `{ success: false, status: 200, error: { code, message } }` 로 mock |
| 로그아웃 동작이 테스트에서 안 재현됨 | 만료는 `error.code === 'T003'` 로 판별된다. 401 만으로는 그 경로를 타지 않을 수 있다 |
| `server.use()` 가 다음 테스트까지 남음 | 남지 않는다 — `vitest.setup.tsx` 의 `afterEach(resetHandlers)` 가 원복한다. 남는 것처럼 보이면 전역 핸들러 쪽을 의심 |
| 목 데이터 타입은 통과하는데 실제 스펙과 다름 | `as` 로 부분 객체를 단언했을 가능성. `HttpResponse.json<XxxResponseProps>(…)` 로 타입을 묶어 `tsc` 가 잡게 한다 |
| 요청 payload 를 훼손해도 테스트가 통과 | 호출 횟수 카운터로 상태 전이를 흉내낸 mock. 요청 body/params 로 대상을 찾아 전이시키도록 고친다 |
| 개발 서버(브라우저)에서 mock 이 안 먹음 | **정상이다.** 이 저장소의 MSW 는 node(테스트) 전용이고 브라우저 worker 가 없다 |
| E2E 에서 mock 을 기대했는데 실제 API 를 침 | 위와 동일. Playwright 는 실제 dev 서버 + 실제 백엔드를 본다 |
| E2E 에서 로그인 상태가 필요 없는데 느림 | `chromium` 프로젝트는 `setup`(로그인) 의존이다. 비로그인 시나리오는 `chromium-no-auth` 로 보낸다 |
