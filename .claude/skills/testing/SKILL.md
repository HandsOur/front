---
name: testing
description: 프론트엔드 테스트 코드 생성 skill이다. "테스트 짜줘", "단위 테스트 작성해줘", "E2E 시나리오 만들어줘", "통합 테스트 작성해줘" 같은 테스트 작성 요청이 오면 이 skill이 자동으로 활성화 된다.
allowed-tools: Read, Grep, Agent
model: sonnet
---

# Testing Skill — 프론트엔드 테스트 작성

- Vitest(단위/컴포넌트/통합)가 지금 도는 유일한 트랙이다.
- `시나리오 작가` 처럼 정상 흐름, 예외 흐름, 경계값을 먼저 설계하고 코드를 작성한다.

## 최중요 철학

- **구현 세부사항이 아닌 사용자 행위를 테스트하라**

## 역할 분리 — 메인 컨텍스트 vs test-agent

**실제 테스트 파일 작성/실행은 반드시 `test-agent` subagent에 위임한다.**
메인 컨텍스트는 다음 4가지를 담당한다.

1. **테스트 전략 결정** — 어떤 레벨(단위/통합/E2E)로 검증할지, mocking 경계를 어디에 둘지
2. **어떤 테스트를 작성할지 선정** — 아래 `테스트를 작성하지 않는 경우` 로 후보를 걸러낸다
3. **test-agent 에게 위임** — Agent 도구 → test-agent (agents/test.md) → 별도 컨텍스트에서 실행
4. **결과 검토** — 안티패턴 감사 + 작성/미작성 근거 확인

- **메인 컨텍스트에서 직접 테스트 파일을 Write/Edit 하지 않는다.**

---

## 이 저장소의 사실은 `rules/testing.md` 가 원본이다

**실행 명령 · 파일 위치 · 하네스가 주는 것 · 반드시 한 번 깨지는 것들**은
[rules/testing.md](../../rules/testing.md) 한 곳에만 적는다. 여기에 다시 적지 않는다 —
같은 사실이 두 곳에 있으면 한쪽만 고쳐지고, 어긋나도 아무 신호가 없다.

**이 SKILL.md 는 "어떻게 판단하는가"(원칙), `rules/testing.md` 는 "이 저장소에서는 무엇이 사실인가".**

작업을 시작하기 전에 `rules/testing.md` 를 **실제로 Read 한다.** 요약이나 기억으로 대체하지 않는다.
거기 적힌 것 중 모르고 들어가면 반드시 한 번 깨지는 것 — `globals` 미설정,
jest-dom 매처 부재, cleanup 비전역, 전역 setup 에 MSW 외 mock 이 없다는 것,
MSW 핸들러의 절대 경로, 응답 봉투가 없다는 것(실패는 HTTP 상태코드).

---

## 테스트를 작성하지 않는 경우

- 단순 props 전달
- UI 라이브러리 자체 동작 (shadcn/Radix 가 보장하는 것)
- CSS 클래스 여부
- 내부 구현 함수
- React Query 가 성공 상태가 되는지 (`isSuccess` 에서 멈추는 테스트)
- useState 변경 자체

> 위 항목은 구현이 바뀔 때마다 같이 깨진다. 테스트가 아니라 `족쇄`다.
> 제외했다면 **제외한 근거를 반드시 리포트에 남긴다.**

---

## 작업 전 필수 참고사항

- 테스트 파일에 mocking 이 많아지면 원본 코드의 구조를 의심하고 사용자에게 **보고**한다.
- 모든 케이스를 작성하지 않는다. 코드가 바뀔 때 테스트가 같이 바뀐다면 그건 `족쇄`다.
- 단위테스트는 **순수 함수와 순수 훅**만 작성한다.
- 통합테스트는 **사용자 중심의 액션/플로우**(비즈니스 정책, 실제 도메인 흐름) 위주로 작성한다.
- 테스트 케이스 제목은 **사용자 행동** 기준으로 쓴다.
- **재사용 가능한 순수 Hook 은 테스트 대상이다.** (`useExtractNumberHandler` 같은 입출력이 명확한 훅)
- **도메인 조회 훅 자체를 테스트 대상으로 삼지 않는다.** 사용자가 존재를 모르는 계층이다.
  대신 그 훅을 쓰는 **화면의 결과**를 검증한다.

### Mock 우선순위

경계가 바깥일수록 구현 변경에 강하다. 위에서부터 시도한다.

| 순위 | 수단 | 사용 시점 |
| --- | --- | --- |
| 1 | **MSW** (권장) | 네트워크 레벨. 실제 요청/응답 계약을 그대로 검증할 수 있다 |
| 2 | **spyOn** | 실제 구현을 유지한 채 호출만 관찰/부분 대체할 때 |
| 3 | **vi.mock** (최후) | 위 둘로 불가능할 때만. 모듈 전체를 갈아끼우므로 side effect 가 함께 사라진다 |

> `vi.mock` 이 발생한다면 테스트가 아니라 **원본 코드의 결합도**를 의심하고 보고한다.
> 최종적으로 3순위를 선택했다면 그 이유를 리포트에 남긴다.

#### `vi.mock` 판정 순서

```
1. MSW 핸들러로 대체 가능한가                → 가능하면 vi.mock 쓰지 않는다
2. 실제 provider/Context 를 seeding 해서 되나 → 가능하면 vi.mock 쓰지 않는다
3. 이 테스트가 단언할 UI 피드백 스파이인가    → 테스트 파일에 남긴다 (예: toast 스파이)
4. 시나리오마다 값이 달라져야 하는가          → 테스트 파일에 남긴다
5. 그 외 전부                                → 전역 setup 으로 올린다 (아래 형태로)
```

전역 setup 에 올릴 때 **모듈 전체를 갈아끼우지 않는다.**

```ts
// ❌ 모듈 전체 교체 — 다른 export 를 쓰는 컴포넌트가 전부 깨진다
vi.mock('@/shared/ui/Alert', () => ({ Alert: vi.fn() }));

// ✅ 실제 모듈을 살리고 필요한 export 만 덮는다
vi.mock('@/shared/ui/Alert', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/shared/ui/Alert')>()),
  Alert: vi.fn(),
}));
```

---

## 테스트가 실제로 무는가 — 자가진단 3문

작성이 끝났다고 끝난 게 아니다. **아래 셋 중 하나라도 "아니오" 면 그 테스트는 아직 덜 됐다.**

| 질문 | 아니오일 때의 뜻 |
| --- | --- |
| **동작을 안 바꾸는 리팩터에도 살아남는가?** | 구현에 묶여 있다 — 족쇄다 (AP8·AP15) |
| **실패할 수 있는가?** | 무엇을 바꿔도 초록불이면 검증이 0이다 |
| **실패 이유가 하나로 좁혀지는가?** | 깨졌을 때 어디를 볼지 모른다 — 케이스를 쪼갠다 |

두 번째는 **말로 답하지 말고 실측한다.** 검증 대상 구현을 일부러 훼손하고 빨간불이 뜨는지 본다.
훼손 → 복원은 `git stash` 가 아니라 **파일 복사 → `git show HEAD:<path>` 덮어쓰기 → 복원**
([subagent-routing](../../rules/subagent-routing.md) 의 `작업 트리 보호 규칙`).

---

## 원칙 — 통과가 아니라 결함을 잡는지 본다

- **커버리지는 검증이 아니다.** 라인이 실행됐다는 것과 그 라인이 틀렸을 때 빨간불이 뜬다는 건
  다른 얘기다. 단언 없이 렌더만 해도 커버리지는 올라간다.
- **스냅샷은 기능 검증이 아니다.** 스냅샷은 "바뀌었다" 만 말하고 "틀렸다" 는 말하지 못한다.
  깨지면 사람이 대충 갱신하게 되고, 그때 진짜 회귀도 같이 승인된다.
- **픽스처는 최소한의 다양성을 갖는다.** 전부 같은 모양의 데이터 3개는 1개와 같다.
  빈 목록 · 1건 · 여러 건 · 경계값(0, 최대 길이, null 허용 필드)을 섞는다.

## 원칙 — 순서 의존을 먼저 가른다

케이스를 쓰기 전에 **이 시나리오에서 순서가 곧 동작인지** 판정한다.

| | 어떻게 쓰나 |
| --- | --- |
| **순서 무관** (대부분) | 각 케이스가 자기 전제를 세운다. 어느 하나만 돌려도 통과해야 한다 |
| **순서가 곧 동작** (조회 → 액션 → 재조회) | 한 케이스 안에서 흐름을 끝까지 쓴다. 케이스를 쪼개 상태를 넘기지 않는다 |

**flaky 를 노이즈로 넘기지 않는다.** "가끔 깨진다" 는 대개 순서 의존이거나 정리 누락이고,
둘 다 진짜 버그를 숨기고 있다. 재시도로 덮지 말고 원인을 찾는다.

## 원칙 — 비싼 테스트는 빈도 × 비용으로 배치한다

E2E 는 느리고 잘 깨진다. **그래서 아무거나 넣지 않는다.**

- 자주 지나가는 길 × 깨지면 치명적인 것 → E2E
- 그 외는 아래 층에서 잡는다
- **값비싼 셋업(로그인 등)을 재사용해도, 그 셋업 흐름 자체를 검증하는 테스트는 재사용하지 않는다.**
  로그인 검증 테스트가 저장된 세션을 쓰면 로그인이 깨져도 통과한다.
- 시간 기반 대기 금지 (AP9). 병렬 실행에서 서로의 데이터를 밟지 않게 격리한다.

---

## 정당한 예외 — 원칙을 우회해도 되는 조건

원칙은 절대 규칙이 아니다. **다만 우회할 때는 그 근거를 리포트에 남긴다.**

| 원칙 | 우회해도 되는 조건 |
| --- | --- |
| 사용자가 마주하는 것을 단언 (AP8) | 그 콜백이 유닛의 **출력 계약**이고, 화면에 결과가 남지 않는 경우 |
| 라이브러리 계약은 재검증하지 않는다 | 우리가 그 위에 **얹은 규칙**(기본값, 제약)을 검증하는 경우 |
| `vi.mock` 은 최후 | 실제 모듈이 테스트 환경에서 **동작 자체가 불가능**한 경우 (jsdom 에 없는 브라우저 API — `HTMLMediaElement.play` 등) |
| 케이스 제목은 사용자 행위 (AP12) | 순수 함수 테스트 — 입출력이 곧 사용자 계약인 경우 |
| TDD 흐름 (AP5) | 이미 동작하는 코드의 **백필 회귀 테스트** |
| 순서 무관 | 순서가 곧 동작인 시나리오 — 한 케이스 안에서 끝낼 것 |
| 종점 완주 (AP15) | 그 요소의 약속이 **노출 여부 자체**인 경우 |

---

## 공용 전제에 위생 테스트가 필요한가 — 실측으로 판정한다

"cleanup 이 돈다", "핸들러가 초기화된다" 같은 **하네스 검증**을 사용자 시나리오 `describe` 에
섞어 두면, 읽는 사람이 무엇이 제품 계약이고 무엇이 배관인지 구분하지 못한다.

필요한지 아닌지는 추측하지 말고 **그 전제를 잠깐 걷어내고 돌려 본다.**

- 다른 케이스가 깨진다 → 그 전제는 이미 다른 케이스가 지키고 있다. 위생 테스트는 **중복이므로 뺀다.**
- 아무것도 안 깨진다 → 아무도 안 지키고 있다. **별도 describe 로 분리**하고 이름을 붙인다.

걷어내고 되돌리는 방법은 위 `자가진단 3문` 과 같다 — 파일 복사 → 복원. `git stash` 금지.

---

## 단위/컴포넌트 테스트 — 좋은 예시 ✅

```tsx
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { LoginForm } from '@/features/auth/login';

afterEach(() => cleanup());

describe('LoginForm', () => {
  it('이메일 형식이 올바르지 않으면 에러 메시지를 표시한다', async () => {
    const user = userEvent.setup();
    render(<LoginForm />);

    await user.type(screen.getByRole('textbox', { name: '이메일' }), 'invalid-email');
    await user.tab(); // blur

    // i18n 이 없으므로 한국어 문구로 단언한다
    expect(await screen.findByText('이메일 형식에 맞지 않습니다.')).not.toBeNull();
  });
});
```

- **`getByRole` 우선.** 접근성상 적절하지 않을 때만 `getByLabelText` → `getByTestId` 로 내려간다.
- `type="password"` 는 role 이 없어 `getByLabelText` 를 쓴다.

## 나쁜 예시 ❌ — 개발자만 아는 용어에서 멈춤

```ts
await waitFor(() => expect(result.current.isSuccess).toBe(true));
expect(result.current.data?.id).toBe(1);
```

데이터를 불러와서 **사용자에게 어떻게 보이는지**까지 가야 테스트다.
(단, "요청 파라미터가 규칙대로 나갔는가" 처럼 **계약**을 검증하는 통합테스트는 예외다 — 아래 참조.)

## 통합테스트 ✅ — 계약을 검증한다

> 아래 코드는 onsquad 의 것이다(크루 도메인 · `/api/bff` · 응답 타입). **형태만** 본다.
> 이 저장소의 base 는 `http://localhost/api` 이고 응답 봉투가 없다 → [rules/testing.md](../../rules/testing.md)

```ts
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

MSW 작성 규칙 상세 → [msw-mock](../msw-mock/SKILL.md)

---

## E2E 테스트 — Playwright

> 아래는 E2E 를 붙일 때의 원칙이다. 설정값(`baseURL` · 프로젝트 구성)은 **그때 정한다.**

- 민감하고 복잡한 플로우에만 작성한다. 판단이 모호하면 **사용자에게 물어본다.**
- `baseURL` 을 설정하고 **경로만** 넘긴다 (`page.goto('/design-system')`).
- 로그인이 필요한 시나리오와 아닌 시나리오는 프로젝트를 나눈다 — 안 나누면 로그인 setup 의존 때문에 전부 느려진다.
- 셀렉터도 **role 우선**, 불가피할 때 placeholder / testid 순.
- `test.step()` 으로 Given/When/Then 을 나눈다 (기존 스펙 스타일).

```ts
import { expect, test } from '@playwright/test';

test.describe('Appbar 플로우', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('사용자가 로고를 클릭하면 홈 페이지로 이동한다', async ({ page }) => {
    await test.step('로고를 클릭한다', async () => {
      await page.getByRole('link').filter({ has: page.getByAltText('온스쿼드', { exact: true }) }).click();
    });

    await test.step('홈 페이지로 이동한다', async () => {
      await expect(page).toHaveURL('/');
    });
  });
});
```

> E2E 는 **실제 백엔드**를 본다. MSW 는 적용되지 않는다.

### data-testid 규칙

- role / label / placeholder 로 잡히지 않는 요소에만 사용한다.
- kebab-case 로 `{화면}-{요소}-{역할}` 순서 (예: `login-form-submit`)

---

## test-agent 위임 시 필수 지시사항

위임 프롬프트에 다음을 **반드시 포함**한다.

- [testing-anti-patterns.md](./references/testing-anti-patterns.md) 를 먼저 읽고 15개 anti-pattern 을 숙지할 것
  - (1) mock 의 동작 자체를 단언하지 않는다
  - (4) mock 데이터는 실제 타입 구조를 완전 미러링한다
  - **(13) 통과시키려고 기대값을 고치거나 `it.skip` 하지 않는다**
  - 기존 테스트를 고치는 작업이면 (6) 하네스 하드코딩·죽은 mock 도 함께 지시한다
- **대상 파일의 FSD 좌표**(레이어/슬라이스)와 테스트 파일이 놓일 `__tests__/` 경로
- **pnpm 명령**과 위 `테스트 환경` 항목 (globals / jest-dom / cleanup)
- **가짜 통과 자가검증 시 `git stash` 금지** — 파일 복사 → `git show HEAD:<path>` 로 덮어쓰기 → 복원
  → [rules/subagent-routing.md](../../rules/subagent-routing.md) 의 `작업 트리 보호 규칙`

결과 수령 후 메인 컨텍스트에서:

- 안티패턴 15개로 검사한다. 특히 **AP4(완전 미러링)** 를 놓치기 쉽다
- **통과 여부보다 `git diff` 를 먼저 본다.** 소스는 그대로인데 테스트만 바뀌어 통과했다면 AP13 을 의심한다
- 작성/미작성 근거 리포트를 사용자에게 그대로 전달한다

---

## 테스트 선정 근거 리포트

테스트를 작성했든 안 했든, **판단 근거를 사용자에게 피드백한다.**

```markdown
## 테스트 선정 근거

**작성함**

| 대상 | 케이스 | 근거 |
| --- | --- | --- |
| LoginForm | 이메일 형식 오류 시 메시지 노출 | 폼 검증 정책 — 사용자가 직접 마주하는 분기 |
| crewQueries.infiniteList | 검색어 유무에 따른 첫 page 값 | 서버 계약 — 어기면 목록 중복/누락 |

**작성 안 함**

| 대상 | 제외 사유 |
| --- | --- |
| CrewInfoSlider | UI 라이브러리(embla) 자체 동작 |
| useCrewRequestMutation | 도메인 조회/변경 훅 — 화면 결과로 대신 검증 |

**판단 보류 / 사용자 확인 필요**

- {항목} — {왜 애매한지}

**Mock 경계**

- {모듈}: {MSW / spyOn / vi.mock} — {그 순위를 고른 이유}
```

---

## 타입 체크

```bash
pnpm --filter web exec tsc --noEmit
```

- `apps/web/tsconfig.json` 의 `include` 가 `**/*.ts(x)` 라 **테스트 파일도 함께 검사된다.**
- `any` / `as any` / `@ts-ignore` / `eslint-disable` 로 우회하지 않는다. **테스트 코드도 동일하다.**
  런타임에 null 이 오는 fixture 는 `Partial<Record<keyof T, unknown>>` 로 타이핑하고
  `as unknown as <대상타입>` 으로 **한 번만** 단언한다.
- `vi.mocked(...).mockReturnValue({...})` 의 인자 타입은 실제 반환 타입과 일치해야 한다.

---

## 추가 리소스

- 테스트 케이스 선정 → [generate-test-strategy](../generate-test-strategy/SKILL.md)
- MSW / 통합테스트 → [msw-mock](../msw-mock/SKILL.md)
- **저장소 규칙(경로·환경·명령) → [rules/testing.md](../../rules/testing.md)**
- 데이터 흐름 / 인증 → [context/architecture.md](../../context/architecture.md)
- 안티패턴 → [testing-anti-patterns.md](./references/testing-anti-patterns.md)
- 컴포넌트 패턴 → [component-gen](../component-gen/SKILL.md)
