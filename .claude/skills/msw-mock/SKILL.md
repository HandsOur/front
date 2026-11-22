---
name: msw-mock
description: MSW mock 핸들러 작성 및 통합테스트 skill이다. "mock 만들어줘", "미구현 API mock", "MSW 핸들러 추가", "통합테스트 짜줘" 라고 하면 활성화된다. 전역 핸들러는 성공 응답만 두고 시나리오는 테스트에서 오버라이드한다.
allowed-tools: Read, Grep, Write, Edit
model: sonnet
---

# MSW Mock & 통합테스트

서버 API 를 MSW 로 세우고, 그 위에서 통합테스트를 쓰는 skill 이다.

**이 저장소의 MSW 는 테스트(jsdom) 전용이다.** 브라우저용 Service Worker(`setupWorker`,
`public/mockServiceWorker.js`)는 없다 — 개발 서버는 실제 백엔드를 본다.
따라서 핸들러는 "화면 개발용 샌드박스" 가 아니라 **통합테스트의 지반**이다.

함정 체크리스트(증상 → 원인) → [references/traps.md](./references/traps.md)

> **예시 코드는 onsquad 의 것이다** (크루 도메인 · `/api/bff` · 응답 봉투). 핸들러를 짜는 **형태**만 본다.
> 이 저장소의 사실은 아래 셋이다. 예시와 다르면 이쪽이 맞다.
>
> | | 이 저장소 |
> | --- | --- |
> | base URL | `http://localhost/api` — BFF 없음 |
> | 응답 | **봉투 없음.** 성공은 본문 그대로, 실패는 HTTP 4xx/5xx (§3) |
> | 핸들러 없는 요청 | **테스트 실패** (`onUnhandledRequest: 'error'`) |
>
> 지금 있는 핸들러는 `handlers/sign.handlers.ts` 하나이고, 수어 API 계약이 미정이라 그 응답 모양은 **자리표시자**다.

---

## 1. 파일 배치

```
apps/web/__tests__/
├── vitest.setup.tsx                    ← server.listen / resetHandlers / close
└── setup/msw/
    ├── server.ts                       ← setupServer(...도메인별 핸들러)
    └── handlers/
        └── sign.handlers.ts            ← 지금 있는 것은 이것 하나
```

새 도메인을 추가하면:

1. `handlers/{도메인}.handlers.ts` 를 만들고 `export const {도메인}Handlers = [...]`
2. `server.ts` 의 `setupServer(...)` 인자에 스프레드로 추가

---

## 2. 작성 규칙

- **`msw` 의 날것 `http.*` 를 쓴다.** 이 저장소에는 헬퍼 레이어가 없다. 만들지도 마라
  (한 개 테스트를 위해 추상화를 세우면 다음 사람이 두 겹을 읽어야 한다).
- **URL 은 절대 경로.** base 는 `http://localhost/api` 다 (`NEXT_PUBLIC_API_BASE_URL` 이 없을 때의 기본값 `/api`).
  `vitest.config.mts` 의 `jsdom.url = 'http://localhost'` 가 origin 을 고정해 준다.
- **전역 핸들러에는 성공 응답만 둔다.** 에러·빈 목록·특정 페이지는 테스트에서 `server.use()` 로 덮는다 (§4).
- **응답 타입을 붙인다.** `HttpResponse.json<CrewListResponseProps>(...)` — 스펙 이탈을 `tsc` 가 먼저 잡는다.
- **재사용할 목 데이터는 export 한다.** 통합테스트가 그걸 import 해서 응답을 조립한다.
- **랜덤 금지.** 분기가 필요하면 입력값에 규칙을 심는다 (`crewId === 999` → 실패 응답).
- **경로 충돌 주의** — 핸들러 배열은 first-match-wins 이고 MSW 는 겹쳐도 **경고 없이** 앞쪽만 채택한다.
  param 라우트(`/crews/:crewId`)가 리터럴 라우트(`/crews/main`)보다 앞에 있으면 뒤쪽은 영원히 도달하지 않는다.

```ts
// __tests__/setup/msw/handlers/crew.handlers.ts
import { HttpResponse, http } from 'msw';

import type { CrewListResponseProps } from '@/entities/crew/api';

const BASE = 'http://localhost/api/bff';

export const mockCrewListResult: CrewListResponseProps['data']['results'][0] = {
  id: 1,
  name: '테스트 크루',
  /* … 실제 타입을 완전히 채운다. 일부만 채우고 as 로 넘기지 않는다 */
};

export const crewHandlers = [
  http.get(`${BASE}/crews`, () =>
    HttpResponse.json<CrewListResponseProps>({
      success: true,
      status: 200,
      data: { page: 1, size: 10, totalPages: 1, totalCount: 1, resultsSize: 1, results: [mockCrewListResult] },
    }),
  ),
];
```

---

## 3. 응답 모양 — 봉투가 없다

**백엔드는 HTTP 상태코드를 지킨다.** `shared/api/common.ts` 는 `response.ok` 하나로 성공/실패를 가르고,
실패면 `ApiError(status, message, code)` 를 던진다.

```ts
// 성공 — 본문이 곧 데이터다
HttpResponse.json({ results: [...], totalCount: 1 });

// 실패 — 상태코드로 만든다. 본문의 message · code 는 ApiError 로 옮겨진다
HttpResponse.json({ message: '찾을 수 없어요.', code: 'SIGN_NOT_FOUND' }, { status: 404 });

// 토큰 만료 — 401. common.ts 가 한 번 갱신하고 원요청을 다시 보낸다
HttpResponse.json({ message: '만료' }, { status: 401 });
```

실패 본문의 모양(`message` · `code`)은 **아직 확정이 아니다** (`ApiErrorBody` 가 전부 선택적인 이유).

```ts
// ❌ onsquad 방식 — 여기서는 response.ok 라 "성공"으로 처리되고 ApiError 경로를 타지 않는다
HttpResponse.json({ success: false, status: 200, error: { code: 'T003', message: '…' } });
```

> 아래 예시들의 `{ success, status, data }` 와 `T003` 은 onsquad 의 것이다. 옮겨 쓰지 않는다.

---

## 4. 테스트에서 쓰기

전역 핸들러는 정상 응답만 두고, 시나리오는 테스트 안에서 `server.use()` 로 덮는다.
`vitest.setup.tsx` 의 `afterEach(resetHandlers)` 가 자동 원복하므로 정리 코드는 필요 없다.

```ts
import { useInfiniteQuery } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import { HttpResponse, http } from 'msw';
import { describe, expect, it } from 'vitest';

import { crewQueries } from '@/entities/crew';
import type { CrewListResponseProps } from '@/entities/crew/api';

import { mockCrewListResult } from '../../../setup/msw/handlers/crew.handlers';
import { server } from '../../../setup/msw/server';
import { createWrapper } from '../../utils/wrapper';

it('검색어가 없으면 첫 요청 page가 2이다', async () => {
  let requestedPage: string | null = null;

  server.use(
    http.get('http://localhost/api/bff/crews', ({ request }) => {
      requestedPage = new URL(request.url).searchParams.get('page');

      return HttpResponse.json<CrewListResponseProps>(makeCrewListResponse(2, 10));
    }),
  );

  const { result } = renderHook(() => useInfiniteQuery(crewQueries.infiniteList()), { wrapper: createWrapper() });

  await waitFor(() => expect(result.current.isSuccess).toBe(true));
  expect(requestedPage).toBe('2');
});
```

핵심 두 가지:

- **wrapper 는 `createWrapper()`** (`__tests__/integration/utils/wrapper.tsx`).
  `retry: false, gcTime: 0` 인 새 QueryClient 를 씌운다. 프로덕션 `getQueryClient()` 싱글턴을 쓰면
  파일 간 캐시가 새어 순서 의존이 생긴다.
- **요청 캡처는 리졸버 안의 로컬 변수.** 그 변수가 그 테스트의 단언 대상이다. 헬퍼로 숨기지 않는다.

### 상태 전이는 요청 기준으로

```ts
// ❌ 금지 — 호출 횟수로 서버 상태 전이를 흉내내면 인과관계가 위조된다
let callCount = 0;
http.get(url, () => (++callCount === 1 ? pendingList : doneList));

// ✅ 요청 body/params 로 대상을 찾아 전이시킨다. 못 찾으면 아무것도 바꾸지 않는다
http.post(`${BASE}/crews/:crewId/requests/:id/accept`, ({ params }) => {
  const target = store.find((r) => String(r.id) === params.id);
  if (!target) return HttpResponse.json(notFoundResponse);
  target.status = 'ACCEPTED';
  return HttpResponse.json(okResponse);
});
```

카운터 방식은 요청 payload 를 엉뚱하게 훼손해도 **호출 순서만 보고 통과한다.**
요청 기준으로 바꾸면 같은 훼손에서 테스트가 실패한다 — 그게 테스트가 실제로 물고 있다는 증거다.

미등록 요청은 **테스트를 실패시킨다** — `vitest.setup.tsx` 가 `onUnhandledRequest: 'error'` 로 띄운다.
URL 오타가 경고만 남기고 통과하는 일을 막으려는 것이다. 파일에서 이 값을 낮추지 않는다.

### 핸들러는 "파일" 이 아니라 "배열" 이다

```
요청
 ↓
[0] server.use() 로 얹은 핸들러들   ← 나중에 얹힌 게 앞에 온다
[1] setupServer(...handlers) 초기 배열
 ↓
첫 매칭 핸들러의 HttpResponse 반환 → 그대로 돌아감
```

- **first-match-wins** — 앞에서 매칭되면 뒤쪽은 도달하지 않는다
- `server.use()` 는 **앞에 얹는다** → 초기 배열을 가린다
- `afterEach` 의 `resetHandlers()` 가 얹은 것만 걷어낸다
- 등록 안 된 경로 → `onUnhandledRequest: 'error'` 로 그 테스트가 실패

### "요청이 안 나갔다" 를 단언하려면 그 mock 을 등록해야 한다

```ts
// ❌ 등록 안 하면 요청을 잡을 자리가 없어 이 단언이 무엇을 본 것인지 알 수 없다
expect(kickRequests).toHaveLength(0);

// ✅ 그 엔드포인트를 명시적으로 등록해서 요청을 잡을 자리를 만든다
server.use(
  http.post(`${BASE}/crews/:crewId/members/:id/kick`, ({ request }) => {
    kickRequests.push(request.url);
    return HttpResponse.json(okResponse);
  }),
);
expect(kickRequests).toHaveLength(0);
```

### 여러 케이스가 같은 상태를 주고받으면 `{Name}.mocks.ts` 로 뺀다

조회 → 액션 → 재조회처럼 같은 상태를 여러 케이스가 공유하면 `server.use()` 를 매번 반복하지 말고
테스트와 **같은 디렉토리**에 `{Name}.mocks.ts` 를 두고 **엔드포인트 하나당 함수 하나**로 끊는다.

- 파일명을 `.test.ts` 로 지으면 vitest 가 테스트로 수집하다 "no test found" 로 실패한다.
- **이름만 보고 어떤 API 를 덮는지 알 수 있어야 한다.** `setupCrewScenario()` 처럼 여러
  엔드포인트를 한 함수로 묶으면 그 테스트가 무엇을 전제하는지 파일만 읽어서는 안 보인다.
- 도메인별 preset / 시나리오 빌더는 만들지 않는다 — 위 이유와 같다.

---

## 5. 하지 말 것

- **헬퍼/DSL 레이어 새로 만들기** — 이 저장소는 날것 `http.*` 로 통일돼 있다
- **요청 캡처를 헬퍼로 숨기기** — 캡처 변수는 그 테스트의 단언 대상이다
- **전역 핸들러에 에러/빈 목록 두기** — 다른 테스트가 그 응답에 걸려 조용히 깨진다
- **목 데이터를 일부만 채우고 `as` 로 넘기기** — 스펙 이탈을 `tsc` 가 못 잡게 된다
- **`vi.mock` 으로 fetch 모듈 통째 교체** — `ApiClient` 의 토큰 재시도·에러 변환이 함께 사라진다
- **브라우저용 worker 추가** — 지금 구조에 없고, 필요해지면 먼저 논의한다
