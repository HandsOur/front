---
name: generate-test-strategy
description: Use when 무엇을 테스트할지 아직 못 정한 상태 — "이거 뭘 테스트해야 해?", "어디부터 테스트해?", "테스트 케이스 뽑아줘", 테스트 대상 컴포넌트/페이지는 정해졌는데 케이스 목록이 없을 때, 케이스가 너무 많아 우선순위가 필요할 때. 테스트 코드를 쓰기 시작하기 전 단계에 쓴다.
---

> 이 스킬은 **케이스 목록만** 만든다. 테스트 코드는 쓰지 않는다.
> 코드 작성은 [testing](../testing/SKILL.md) → `test-agent` 로 넘어간다.

### 분석 순서

1. 컴포넌트/페이지의 사용자 시나리오를 나열한다
2. 각 시나리오에서 검증해야 할 핵심 행위를 도출한다
3. 성공/실패/로딩/에러/엣지 케이스를 분류한다
4. 테스트 우선순위를 "비즈니스 임팩트" 기준으로 정렬한다
5. **각 케이스의 층(디렉토리)을 정한다** — 아래 `층 결정 기준`
6. RTL 쿼리 선택(getByRole vs getByText vs getByTestId)을 제안한다

---

## 층 결정 기준

**층은 "무엇을 쓰는가" 가 아니라 "재현에 무엇이 반드시 필요한가" 로 정한다.**
수단(렌더를 쓴다, MSW 를 쓴다)은 결과일 뿐이다. 필요조건이 판정 기준이다.

### 1겹 — 재현에 반드시 필요한 최소 환경은 무엇인가

| 답 | 층 | 놓을 곳 |
| --- | --- | --- |
| 입력 → 출력이면 끝난다. DOM 도 서버도 필요 없다 | 순수 단위 | `__tests__/unit/` |
| **화면에 그려져야** 재현된다 (렌더·이벤트·표시 여부) | 컴포넌트 | `__tests__/unit/` |
| **서버 응답이 있어야** 재현된다 (목록·페이징·에러 응답·invalidate) | 통합 | `__tests__/integration/` |
| **실제 브라우저 + 서버**가 있어야 재현된다 (라우팅, 로그인 세션, 여러 화면 이동) | E2E | `__tests__/e2e/` |

- **컴포넌트 렌더가 곧 integration 이 아니다.** 이 저장소는 `environment: 'jsdom'` 이 전역이라
  `__tests__/unit/` 에서도 렌더가 그냥 된다. 렌더한다는 이유만으로 `integration/` 에 넣지 마라.
- **MSW 가 필요하면 그때 `integration/` 이다.** 판정 기준은 "서버 응답 없이 이 케이스를 재현할 수 있는가".
- 판정 상세와 실행 환경 → [rules/testing.md](../../rules/testing.md)

### 2겹 — 그래서 파일이 어디에 놓이나

소스의 **FSD 좌표를 미러링**한다. 층을 정한 뒤 경로는 기계적으로 따라 나온다.

```
src/features/crew/home/ui/CrewHeader.tsx
  → __tests__/unit/features/crew/home/CrewHeader.test.tsx

src/entities/crew/api/crew.queries.ts   (MSW 로 목록 페이징 검증)
  → __tests__/integration/entities/crew/crewMemberPaging.test.ts
```

### 적용 예시

| 케이스 | 재현에 필요한 최소 환경 | 층 |
| --- | --- | --- |
| 날짜 포맷 함수가 `2024-01-01` 을 `1월 1일` 로 바꾼다 | 없음 | `unit/shared/lib/utils/` |
| 강퇴 버튼을 누르면 확인 시트가 열린다 | 렌더 + 이벤트 | `unit/features/crew/manage/members/` |
| 멤버 목록을 끝까지 스크롤하면 다음 페이지를 불러온다 | MSW 응답 2페이지 | `integration/entities/crew/` |
| 로그인하면 크루 홈으로 이동한다 | 브라우저 + 서버 + 세션 | `e2e/` |

> `it.todo` 만 있는 파일도 층은 정해서 놓는다. 본문이 없다고 아무 데나 두면
> 나중에 채울 때 옮겨야 하고, 옮기면 import 상대경로가 다 깨진다.

---

### 제외 사항

- 테스트 코드를 직접 작성하지 않는다
- 구현 세부사항(내부 상태, 내부 함수 호출)을 테스트 대상으로 제안하지 않는다
- 스타일/색상 테스트를 제안하지 않는다
- 제목이 두 층의 계약을 한 문장에 담는 케이스를 만들지 않는다
  → [testing-anti-patterns AP14](../testing/references/testing-anti-patterns.md)
