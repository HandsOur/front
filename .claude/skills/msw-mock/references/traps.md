# MSW 함정 체크리스트

mock 이 안 먹히거나 테스트가 이상하게 실패할 때 여기서 증상을 찾는다.
대부분 **에러 없이 조용히** 실패하는 지점들이다.

| 증상 | 원인 |
| --- | --- |
| 테스트가 조용히 스킵됨 (0 tests) | 파일 경로/이름이 `vitest.config.mts` 의 `include` 에 안 맞음 — `__tests__/unit/**` · `__tests__/integration/**` · `src/**` 의 `*.{test,spec}.{ts,tsx}` |
| E2E 스펙이 vitest 에서 안 돌아감 | 의도된 동작. `__tests__/e2e/**` 는 vitest `exclude` 다. |
| 핸들러까지 요청이 도달하지 않음 | URL 이 안 맞음. base 는 `http://localhost/api` (상대경로·`/api/bff`·다른 origin 아님) |
| `[MSW] Cannot bypass a request …` 로 테스트가 실패 | 핸들러가 없는 요청이다. 이 저장소는 `onUnhandledRequest: 'error'` 라 통과시키지 않는다. 핸들러를 추가하거나 URL 오타를 고친다 |
| mutation 후 목록이 갱신 안 됨 | 테스트마다 새 QueryClient 를 쓰는데 wrapper 를 안 씌웠거나, invalidate 대상 키가 실제 쿼리 키와 다름. `createWrapper()` 사용 + 쿼리 팩토리 키로 invalidate |
| 두 핸들러 중 뒤쪽이 영원히 안 먹음 | first-match-wins. param 라우트(`/crews/:crewId`)가 리터럴 라우트(`/crews/main`)보다 앞에 있는지 확인 |
| 에러 UI 가 안 뜨는데 mock 은 500 을 줌 | 백엔드는 실제로 200 + `error.code` 로 실패를 준다. `{ success: false, status: 200, error: { code, message } }` 로 mock |
| 만료 재시도가 테스트에서 안 재현됨 | 만료는 **HTTP 401** 로 판별된다. 200 본문에 `error.code` 를 넣는 방식(onsquad)으로는 그 경로를 타지 않는다 |
| `server.use()` 가 다음 테스트까지 남음 | 남지 않는다 — `vitest.setup.tsx` 의 `afterEach(resetHandlers)` 가 원복한다. 남는 것처럼 보이면 전역 핸들러 쪽을 의심 |
| 목 데이터 타입은 통과하는데 실제 스펙과 다름 | `as` 로 부분 객체를 단언했을 가능성. `HttpResponse.json<XxxResponseProps>(…)` 로 타입을 묶어 `tsc` 가 잡게 한다 |
| 요청 payload 를 훼손해도 테스트가 통과 | 호출 횟수 카운터로 상태 전이를 흉내낸 mock. 요청 body/params 로 대상을 찾아 전이시키도록 고친다 |
| 개발 서버(브라우저)에서 mock 이 안 먹음 | **정상이다.** 이 저장소의 MSW 는 node(테스트) 전용이고 브라우저 worker 가 없다 |
| E2E 에서 mock 을 기대했는데 실제 API 를 침 | MSW 는 vitest(node) 전용이다. 브라우저 worker 가 없다 |
