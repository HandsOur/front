---
name: business-logic
description: 프론트엔드 비즈니스 로직 패턴 skill이다. "이 로직 어떻게 구조화해?", "어느 레이어에 둬야 해?", "상태 관리 설계해줘", "쿼리 무효화 어디까지 해?" 라고 하면 이 skill이 활성화된다.
allowed-tools: Read, Grep
model: opus
---

# Business Logic Skill — 프론트엔드 비즈니스 로직 패턴

> "설계도를 먼저 그리는 건축가"처럼 작동한다.
> UI 코드보다 **레이어 배치와 데이터 흐름**을 먼저 정한다.

---

## 핵심 원칙

1. **UI는 표현만** — 비즈니스 로직은 `model/` 훅이나 `lib/` 순수 함수로 분리
2. **상태는 최소화** — 파생 가능한 값은 상태로 두지 않는다
3. **서버 상태 ↔ 클라이언트 상태 분리** — TanStack Query vs Context 역할을 섞지 않는다
4. **사이드 이펙트는 격리** — 컴포넌트 안에서 직접 fetch 하지 않는다
5. **로직은 아래로 내린다** — 두 곳에서 쓰이면 공통 레이어로 하강

---

## 1. 상태를 어디에 둘 것인가

먼저 **상태의 종류**를 분류한다. 이 분류가 곧 저장 위치다.

| 종류 | 예 | 저장 위치 |
| --- | --- | --- |
| 서버 데이터 | 크루 목록, 스쿼드 상세, 알림 | **TanStack Query** (`entities/*/api/*.queries.ts`) |
| URL 로 표현 가능 | 검색어, 탭, 페이지 | `useSearchParams` / 라우트 |
| 화면 하나의 UI 상태 | 모달 열림, 입력값 | 컴포넌트 로컬 `useState` |
| 폼 상태 | 전체 폼 값/에러 | `react-hook-form` (`FormProvider`) |
| 앱 전역 | 브릿지 연결, 안전 영역, 웹뷰 인증 | `src/app/providers/` Context |

> 대부분의 "전역 상태"는 사실 서버 상태이고, TanStack Query 캐시가 이미 그 역할을 한다.

```ts
// ✅ 파생 값은 상태로 두지 않는다
const { data: members } = useQuery(crewQueries.members({ crewId }));
const owner = members?.results.find((m) => m.role === 'OWNER'); // 계산

// ❌ setState 로 동기화하면 원본과 어긋난다
const [owner, setOwner] = useState(null);
useEffect(() => setOwner(members?.results.find(...)), [members]);
```

---

## 2. 레이어별 책임

```
pages/     화면 조립. 데이터 흐름의 시작점(어떤 쿼리를 부를지 결정)
widgets/   여러 feature 를 묶어 배치. 자체 비즈니스 규칙은 최소
features/  사용자 행위 1개 = mutation 1개 + 그 행위의 UI/검증
entities/  도메인 데이터의 조회·타입·표시. "행위"가 아니라 "명사"
shared/    도메인을 모르는 도구
```

### 새 기능을 붙일 때의 순서

```
1. entities/{도메인}/api/{name}Fetch.ts     ← 엔드포인트 (요청/응답 타입 포함)
2. entities/{도메인}/api/{도메인}.queries.ts ← 조회면 쿼리 팩토리에 추가
3. features/{도메인}/{행위}/model/use…Mutation.ts ← 변경이면 mutation 훅
4. features/{도메인}/{행위}/ui/…            ← 그 행위의 UI
5. pages/…                                  ← 화면에 꽂기
6. index.ts                                 ← 슬라이스 밖에서 쓸 것만 노출
```

---

## 3. 조회 — 쿼리 팩토리

**쿼리 키는 팩토리가 소유한다.** 컴포넌트에서 배열을 손으로 쓰지 않는다.

> 3 · 4절의 코드는 onsquad 의 것이다(크루 도메인 · 응답 봉투). **형태만** 본다.
> 여기서는 `queryFn` 이 fetch 결과를 그대로 돌려준다(봉투 없음).

```ts
// entities/crew/api/crew.queries.ts
export const crewQueries = {
  root: () => ['crew'],
  lists: () => [...crewQueries.root(), 'list'],

  list: ({ size = 10, page = 1, crewName = '' }: CrewListGetFetchParams = {}) =>
    queryOptions({
      queryKey: [...crewQueries.lists(), size, page, crewName],
      queryFn: async () => (await crewListGetFetch({ size, page, crewName })).data.data,
    }),

  detail: ({ crewId }: CrewDetailGetFetchParams) =>
    queryOptions({
      queryKey: [...crewQueries.root(), 'detail', crewId],
      queryFn: () => crewDetailGetFetch({ crewId }),
    }),
};
```

- **상위 키를 스프레드**해서 만든다 → `invalidateQueries({ queryKey: crewQueries.lists() })` 하나로 목록 전체 무효화
- 실패는 `shared/api/common.ts` 가 던진 `ApiError` 가 그대로 쿼리 에러가 된다. **`error.status` 로 분기한다**
- 무한스크롤은 `infiniteQueryOptions` + `getNextPageParam`. **페이지 계산 로직도 팩토리 안에 둔다**

---

## 4. 변경 — mutation 훅

```ts
// features/crew/detail/model/useLeaveCrewMutation.ts
export const useLeaveCrewMutation = ({ crewId }: { crewId: number }) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => crewMemberLeaveFetch({ crewId }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: crewQueries.detail({ crewId }).queryKey });
      await queryClient.invalidateQueries({ queryKey: crewQueries.lists() });
    },
  });
};
```

### invalidate 범위 정하는 법

```
그 변경으로 화면에서 실제로 낡아지는 쿼리만 넣는다.
  너무 좁으면 → 화면이 갱신 안 된다
  너무 넓으면 → 불필요한 재요청이 폭증한다 (root() 를 통째로 넣는 습관이 대표적)
```

- `useMutation` 의 `onSuccess` 에서 `queryClient.invalidateQueries` 를 직접 부른다
- **토큰 만료(401)는 다시 다루지 않는다.** `shared/api/common.ts` 가 한 번 갱신하고 재시도한다
- 낙관적 업데이트가 필요하면 `options.onMutate` / `onError` 로 롤백까지 한 쌍으로 쓴다

---

## 5. 순수 로직은 `lib/` 로

훅에서 계산·변환·포맷을 끄집어낸다. 이게 테스트하기 가장 쉬운 코드다.

```ts
// entities/notification/lib/formatNotificationDate.ts
export const formatNotificationDate = (iso: string): string => { /* … */ };

// features/auth/profile/lib/getUpdateProfileCleansingData.ts
export const getUpdateProfileCleansingData = (form: ProfileFormValues): UpdateProfileParams => ({ /* … */ });
```

- API 응답 ↔ 화면 표현 사이의 변환은 `get{Target}CleansingData` 패턴으로 분리한다
- 순수 함수와 순수 훅은 **단위 테스트 대상**이다 → [testing](../testing/SKILL.md)

---

## 6. 폼 로직

```
model/{대상}Schema.ts (또는 ui/validator.ts)   ← zod 스키마. 검증 규칙의 단일 출처
model/use{Action}Mutation.ts                   ← 제출 시 호출할 mutation
ui/{Name}Form.tsx                              ← FormProvider + 필드 조합
```

- `FormProvider` + `useFormContext` — `formMethod` 를 props 로 내리지 않는다
- 정규식은 스키마마다 복붙하지 않고 `shared/config/` 에 상수로 모은다
- 제출 전 데이터 가공이 필요하면 `lib/get…CleansingData` 로 빼고, 폼 컴포넌트는 호출만 한다

---

## 7. 공통화 판단

```
같은 로직이 2곳 → 아직 둔다 (성급한 추상화 금지)
같은 로직이 3곳 → 공통 레이어로 내린다
```

내릴 위치는 **도메인 용어를 아는가**로 갈린다.

```
도메인을 안다  → entities/{도메인}/lib
도메인을 모른다 → shared/lib
```

두 feature 가 같은 컴포넌트를 필요로 하면, 한쪽이 다른 쪽을 import 하는 게 아니라
**공통분모를 아래로 내린다.** (형제 슬라이스 import 는 린트가 막으므로 애초에 통과하지 않는다.)

---

## 8. 추가 리소스

- 데이터 흐름 전체 / 인증 / 임베드 → [context/architecture.md](../../context/architecture.md)
- FSD 레이어 규칙 → [context/fsd.md](../../context/fsd.md)
- 컴포넌트 패턴 → [component-gen](../component-gen/SKILL.md)
- 컨벤션 → [conventions](../conventions/SKILL.md)
