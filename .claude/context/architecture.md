# 아키텍처 — 데이터 흐름 · 인증 · 임베드

> **이 파일은 자동 로드되지 않는다.** 필요할 때 직접 읽는 영역이다.
> 구조 결정의 근거는 `~/Desktop/hands-our-spec/docs/webview-strategy.md` 가 원본이고,
> 여기는 **그 결정이 코드의 어느 파일에 들어 있는지**만 적는다.
> 마지막 업데이트: 2026-11-18

---

## 1. 한 장 요약

```
[브라우저]                         [앱 웹뷰]
    │                                  │  네이티브가 window.__HANDS_OUR__ 주입 (app.init)
    │                                  │  → 토큰 · 안전 영역 · 지원 메서드
    ▼                                  ▼
 Next.js (apps/web) ── 같은 페이지가 양쪽에서 뜬다 ──
    │  proxy.ts 가 임베드 여부를 헤더로 싣는다
    ▼
 shared/api/common.ts  ──────────►  백엔드 API  (직접 호출. BFF 없음)
    ▲
 shared/api/accessTokenProvider  ← 토큰이 어디서 왔는지 감춘다
```

## 2. 데이터 흐름

```
컴포넌트
  ↓ useQuery(쿼리 팩토리)
entities/{도메인}/api/{도메인}.queries.ts
  ↓
entities/{도메인}/api/{name}Fetch.ts
  ↓
shared/api/common.ts                         ← apiFetch(인증) / publicApiFetch(공개)
  ↓ fetch(`${NEXT_PUBLIC_API_BASE_URL ?? '/api'}${path}`)
백엔드
```

| 사실 | 어디에 있나 |
| --- | --- |
| **백엔드는 HTTP 상태코드를 지킨다.** 성공/실패는 `response.ok` 하나로 가른다. 응답 봉투를 벗기는 레이어가 없다 | `shared/api/common.ts` |
| 실패는 `ApiError` 로 던진다. **`status` 로 분기한다** — 메시지 문자열로 분기하지 않는다 | `shared/api/common.ts` |
| 만료는 **401** 이다. 한 번만 갱신하고 원요청을 다시 보낸다 | `shared/lib/auth/isTokenExpiredError.ts` · `sessionRefresh.ts` |
| 15초에서 요청을 끊는다 | `shared/api/common.ts` (`TIMEOUT_MS`) |
| QueryClient 는 `useState` 로 한 번만 만든다. `refetchOnWindowFocus: false` · `staleTime` 60초 · `retry` 1 | `app/providers/QueryProvider.tsx` |
| 실패 응답 본문의 모양(`message` · `code`)은 **아직 확정이 아니다** | `shared/api/common.ts` (`ApiErrorBody`) |

> 형제 프로젝트 onsquad 는 백엔드가 모든 응답을 HTTP 200 으로 내려 본문의 `T003` 코드를 봤다.
> **여기서는 그렇지 않다.** 그쪽 코드나 문서를 보고 봉투 판별을 옮겨 오지 않는다.

조회는 TanStack Query 의 `queryOptions` / `useQuery` 를 그대로 쓴다.
공통 mutation 래퍼나 중앙 에러 처리가 필요해지면 **먼저 논의하고** 만든다.

수어 데이터의 API 계약은 아직 정해지지 않았다 (`hands-our-spec/docs/open-questions.md` F절).
`__tests__/setup/msw/handlers/sign.handlers.ts` 의 응답 모양은 **자리표시자**다.

## 3. 인증

**웹은 토큰을 직접 만들지 않는다.** 앱 안에서는 네이티브가 로그인하고 브릿지로 수명 짧은 토큰을 넘긴다.

| 환경 | 토큰 출처 | 등록하는 곳 |
| --- | --- | --- |
| 앱 웹뷰 | 브릿지 `app.init.auth` → 만료 시 `auth.refresh` | `app/providers/WebViewAuthProvider.tsx` |

- `apiFetch` 는 `getAccessToken()` 만 부른다. 누가 등록했는지 모른다.
- 등록이 없으면 `null` 이고 **비로그인과 같게** 취급한다 — 공개 API 는 그대로 돈다.

## 4. 임베드 판정

웹 페이지가 앱 웹뷰 안에서 열렸는지 가리는 코드다. **지금 이 판정을 읽는 화면은 웹에 하나도 남아 있지 않다** —
탭 화면이 RN 으로 옮겨 가면서 탭 바를 그리던 레이아웃이 사라졌다. 웹뷰 페이지를 만들 때 다시 쓴다.

```
요청 → proxy.ts ── detectEmbed() ──► 헤더 x-hands-our-embed: 1|0
```

- 판정은 `shared/lib/embed.ts` **한 곳**에서만 한다 (쿼리 `?embed=app` + User-Agent `HandsOurApp`).
- 헤더로 싣는 이유 — App Router 의 `layout.tsx` 는 `searchParams` 를 못 받는다.
- 앱의 `WebViewScreen` 은 쿼리도 User-Agent 도 보내지 않는다. 식별 방식은 미정이다.

## 5. 브릿지 (`packages/bridge`)

| 파일 | 내용 |
| --- | --- |
| `src/contract.ts` | 계약 타입. **추가만 한다** — 삭제·시그니처 변경 금지 |
| `src/web.ts` (`@hands-our/bridge/web`) | 웹 쪽 SDK. `isWebView()` · `can()` · 요청 · 알림 |
| `src/native.ts` (`@hands-our/bridge/native`) | 네이티브 쪽. 초기 상태 주입 스크립트 · 메시지 처리 |
| `src/protocol.ts` · `src/errors.ts` | 와이어 포맷 · 오류 |

- 새 메서드는 **`can('method')` 뒤에 숨긴다.** 구버전 앱은 그 메서드를 모른다.
- 브라우저에는 브릿지가 없다. 그래도 **화면이 터지지 않아야** 한다.
- 웹 쪽 연결은 `app/providers/BridgeProvider.tsx` → `SafeAreaProvider` → `WebViewAuthProvider` 순서다
  (`app/providers/index.tsx` 주석에 이유가 있다).

## 6. 디자인 토큰

원본은 `packages/config/tailwind-preset.js` 하나다. 웹(`apps/web/tailwind.config.ts`)과
앱(`apps/mobile/tailwind.config.js`)이 **같은 파일을 preset 으로** 쓴다.
shadcn 용 CSS 변수만 `apps/web/src/app/styles/globals.css` 에 있다 (NativeWind 가 `hsl(var(--x))` 를 못 읽기 때문).

## 7. 참조

- 레이어 규칙 → [fsd.md](fsd.md)
- RN 앱 → [mobile-webview.md](mobile-webview.md)
- 테스트 환경 → [../rules/testing.md](../rules/testing.md)
