# Conventions — 프로젝트 코딩 컨벤션

> 상세 패턴은 하위 링크를 참조한다 — 이 파일은 500줄 이하로 유지한다.
>
> 대상: `apps/web`. 모노레포 전반 정보는 [CLAUDE.md](../CLAUDE.md) 참조.

---

## 주요 라이브러리

- **프레임워크**: TanStack Start (SPA 모드) + Vite + React 19 + TypeScript
- **서버 상태**: TanStack Query v5 (`@tanstack/react-query`)
- **전역 클라이언트 상태**: React Context (`src/app/providers/`)
- **폼**: react-hook-form + **zod** (`@hookform/resolvers/zod`)
- **인증**: 앱 웹뷰에서는 **브릿지가 토큰을 공급**한다 (`shared/api/accessTokenProvider`).
  백엔드를 직접 호출한다.
- **스타일**: Tailwind CSS
- **컴포넌트**: shadcn/ui 기반 (`src/shared/ui/ui/`) + 자체 래퍼 (`src/shared/ui/{Name}/`)
- **오버레이**: overlay-kit (모달/알럿/바텀시트)
- **테스트**: Vitest (unit/integration) + MSW
- **기타**: dayjs, es-toolkit, lucide-react, vaul(Drawer), react-error-boundary, react-intersection-observer

### 디자인 토큰

- 모든 스타일은 **Tailwind** 로 작성한다. 토큰의 원본은 **`packages/config/tailwind-preset.js` 하나**이고
  웹과 앱이 같은 파일을 preset 으로 쓴다. `apps/web/tailwind.config.ts` 에는 값을 적지 않는다.
- 색은 팔레트(`bg-grayscale-300`, `text-primary-700`)보다 **의미 토큰**(`bg-bg-subtle`, `text-text-muted`,
  `bg-brand-strong`)을 먼저 쓴다. 이름은 프리셋의 `semantic` 을 확인한다 — 짐작으로 쓰지 않는다.
- shadcn 용 CSS 변수만 `src/app/styles/globals.css` 에 있다.
- 클래스 병합은 `cn()`(`src/shared/lib/utils.ts`)을 쓴다. 기본 `twMerge` 는 토큰 스케일을 몰라 색을 지운다.
- 임의 hex 값 하드코딩 금지 — 토큰에 없으면 토큰을 먼저 추가한다.

---

## FSD 레이어 규칙 (최우선)

```
app → pages → widgets → features → entities → shared
```

**의존 방향과 형제 슬라이스 금지는 `eslint-plugin-boundaries` 가 강제한다**
(`apps/web/eslint.config.ts`, level: error). 규칙 원문을 여기 옮겨 적지 않는다 — 린트가 원본이다.

린트가 **못 잡는** 두 가지는 사람이 지킨다.

1. **슬라이스 밖에서는 공개 API(`index.ts`)만 import 한다.**
   `@/features/crew/home/ui/CrewHome` 같은 우회는 린트를 통과하므로 리뷰에서 잡는다.
2. **라우트 파일(`app/routes/**`)은 FSD Pages 를 import 해서 연결만 한다.** `createFileRoute(path)({ component })` 외 로직을 넣지 않는다. `src/` 밖이라 룰 범위 밖이다.

```bash
pnpm --filter web exec eslint src   # 위반 확인
```

> 레이어 판정 기준 / 위반 처방 → [context/fsd.md](../context/fsd.md)

### 세그먼트

슬라이스 내부는 아래 세그먼트로 나눈다. 필요한 것만 만든다.

| 세그먼트 | 내용 |
| --- | --- |
| `ui/` | 컴포넌트 (PascalCase.tsx) |
| `model/` | 상태·mutation 훅, 폼 스키마 |
| `api/` | fetch 함수, 쿼리 팩토리 (주로 entities) |
| `lib/` | 순수 함수, 재사용 훅 |
| `config/` | 상수 |
| `types/` | 타입 정의 |
| `index.ts` | **슬라이스 공개 API** |

---

## 네이밍 규칙

| 대상 | 규칙 | 예시 |
| --- | --- | --- |
| 컴포넌트 / 타입 / 인터페이스 | PascalCase | `CrewHeader`, `CrewListResponseProps` |
| 함수 / 변수 / 훅 | camelCase | `crewListGetFetch`, `useCrewRequestMutation` |
| 상수 | UPPER_SNAKE_CASE | `APPBAR_HEIGHT`, `OVERLAY_ANIMATION_DURATION` |
| 환경변수 | UPPER_SNAKE_CASE, `VITE_` 접두 | `VITE_API_BASE_URL` |
| 레이어 / 세그먼트 폴더 | 소문자 | `entities/`, `features/`, `ui/`, `model/` |
| 슬라이스 폴더 | kebab-case | `features/auth/change-password`, `features/crew/announce-detail` |
| widgets / shared/ui 폴더 | PascalCase | `widgets/CrewList/`, `shared/ui/BottomSheet/` |
| E2E testid | kebab-case | `data-testid="login-form-submit"` |

### 파일명 패턴

```
API 함수:      {대상}{Action}{METHOD}Fetch.ts
               crewListGetFetch.ts / addCrewPostFetch.ts / crewImagePatchFetch.ts
               (Action 이 이미 동사면 METHOD 생략 가능 — squadKickFetch.ts)
쿼리 팩토리:   {도메인}.queries.ts        crew.queries.ts
도메인 타입:   {도메인}.types.ts          squad.types.ts
목 데이터:     {도메인}.mock.ts           squad.mock.ts
mutation 훅:   use{Action}Mutation.ts     useLeaveCrewMutation.ts
폼 스키마:     {대상}Schema.ts 또는 validator.ts
데이터 정제:   get{Target}CleansingData   getUpdateProfileCleansingData.ts
이벤트 핸들러: handle{Action}             handleSubmit, handleClose
MSW 핸들러:    {도메인}.handlers.ts       crew.handlers.ts
테스트:        {대상}.test.ts(x) / {도메인}.spec.ts(E2E)
```

### 폴더 주의사항

하위 폴더명에 부모 이름을 중복하지 않는다.

```
✅ features/crew/manage/members/
❌ features/crew/manage/crewManageMembers/
```

---

## Export 규칙

- **슬라이스마다 `index.ts` 를 둔다.** FSD 의 공개 API 이므로 이건 "배럴 금지" 대상이 아니다.
- 공개 API 에는 **밖에서 실제로 쓰는 것만** 내보낸다. 슬라이스 내부 전용은 export 하지 않는다.
- 세그먼트 안쪽에 추가 `index.ts` 를 겹겹이 만들지 않는다 — 순환참조를 부른다.

```ts
// src/features/crew/home/index.ts
export { CrewHome } from './ui/CrewHome';

// src/entities/crew/index.ts
export * from './api/crew.queries';
export * from './types/crew.types';
```

---

## TypeScript 규칙

- `as` 타입 단언은 불가피한 경우에만 최소 사용
- **"되게끔" 우회 금지**: 타입/린트 에러를 통과시키려고 `eslint-disable` 로 규칙을 어기지 않는다.
  에러가 나면 우회하지 말고 타입을 올바르게 설계한다.
  **테스트 코드도 동일** — 런타임에 null이 오는 fixture는 `Partial<Record<keyof T, unknown>>`로 타이핑하고
  `as unknown as <대상타입>`으로 한 번만 단언한다.
- 매개변수가 3개 이상이면 **객체**로 전달
- 모든 함수, props, 반환값에 타입 명시
- 복잡한 로직은 JSDoc으로 설명 추가
- 도메인 타입은 `entities/{도메인}/types/{도메인}.types.ts`, 범용 타입은 `shared/types/`
- API 응답 타입은 **API 명세 기준**으로 유지한다. **응답 봉투는 없다** — 백엔드가 본문을 그대로 준다

> 아래 예시는 onsquad 의 것이라 응답 봉투(`ResponseModel`, `data`)가 붙어 있다.
> **파일 배치와 JSDoc 스타일만** 참고한다.

```ts
// src/entities/crew/api/crewListGetFetch.ts
export interface CrewListGetFetchParams {
  size?: number;
  page?: number;
  crewName?: string;
}

export interface CrewListResponseProps extends ResponseModel {
  data: {
    results: {
      /** 크루 pk */
      id: number;
      /** 크루명 */
      name: string;
    }[];
    resultsSize: number;
    totalCount: number;
    totalPages: number;
  };
}
```

- 응답 필드마다 JSDoc 한 줄로 의미를 남긴다 (기존 코드 스타일).

---

## API 레이어

```
컴포넌트 / 훅
  ↓ useQuery(crewQueries.detail({ crewId })) · useMutation
entities/{도메인}/api/{도메인}.queries.ts   ← 쿼리 팩토리 (queryKey + queryFn)
  ↓
entities/{도메인}/api/{name}Fetch.ts        ← SRP: 파일 1개 = API 1개
  ↓
shared/api/common.ts                        ← fetch 기반 ApiClient
```

- `apiFetch` (인증) / `publicApiFetch` (비인증) 두 인스턴스를 사용한다.
- **백엔드를 직접 호출한다** (BFF 없음). base 는 `VITE_API_BASE_URL`, 없으면 `/api` 이다.
- **백엔드는 HTTP 상태코드를 지킨다.** 성공/실패는 `response.ok` 로 가르고, 실패는 `ApiError` 로 던진다.
  분기는 **`error.status`** 로 한다 — 메시지 문자열로 분기하지 않는다.
- 토큰 만료는 **401** 이다 (`shared/lib/auth/isTokenExpiredError.ts`). `common.ts` 가 한 번만 갱신하고 재시도한다.

---

## Query Key

`entities/{도메인}/api/{도메인}.queries.ts` 의 **쿼리 팩토리 객체**로 관리한다. (아래는 onsquad 의 예시다 — 형태만 본다.)

```ts
export const crewQueries = {
  root: () => ['crew'],
  lists: () => [...crewQueries.root(), 'list'],
  list: (params = {}) => queryOptions({ queryKey: [...crewQueries.lists(), size, page, crewName], queryFn }),
  detail: ({ crewId }) =>
    queryOptions({ queryKey: [...crewQueries.root(), 'detail', crewId], queryFn: () => crewDetailGetFetch({ crewId }) }),
};
```

- 키는 항상 상위 키를 스프레드해서 만든다 — 부분 invalidate 가 가능해진다.
- TanStack Query 의 `queryOptions` 를 그대로 쓴다. `queryFn` 이 `ApiError` 를 던지면 그대로 쿼리 에러가 된다.

---

## 에러 처리

- 조회: `queryOptions` + `useQuery`. 변경: `useMutation` + `queryClient.invalidateQueries`.
- **토큰 만료(401) 재시도는 `shared/api/common.ts` 가 한다.** 개별 훅에서 만료를 다시 다루지 않는다.
- 네트워크 타임아웃은 15초다 (`common.ts` 의 `AbortSignal.timeout`). 화면에 어떻게 알릴지는 아직 정하지 않았다.
- QueryClient 기본값은 `app/providers/QueryProvider.tsx` 에 있다 (`retry: 1`, `staleTime` 60초, 포커스 재조회 끔).

---

## Form 규칙

- `FormProvider` + `useFormContext` 조합을 사용한다. `formMethod` 를 props 로 내리지 않는다.
- 스키마는 **zod** 로 작성하고 `zodResolver` 로 연결한다.
- Add / Edit 양쪽에서 재사용되는 필드 묶음은 **공통 Form 으로 분리**하고, `AddForm` / `EditForm` 이 조합한다.
  (onsquad 의 구현: `features/crew/form/ui/CrewForm.tsx` ← `new/ui/AddForm.tsx`, `edit/ui/EditForm.tsx`)
- 정규식은 스키마마다 복붙하지 않고 `shared/config/` 에 상수로 모은다.

```ts
export const loginSchema = z.object({
  email: z.string().min(1, '이메일을 입력해주세요.').regex(LOGIN_REGEXP.email, '이메일 형식에 맞지 않습니다.'),
});
```

### zod 로 쓸 때 밟기 쉬운 것 — 전환(2026-08-16) 중 실제로 겪은 것들

| 상황 | 해야 할 것 |
| --- | --- |
| 필수 문자열 | **`.min(1, msg)`** 을 쓴다. zod 에는 `.required()` 가 없고 빈 문자열을 막지 않는다 |
| `undefined` 도 같은 메시지로 막고 싶을 때 | `z.string({ error: msg })`. 기본값은 `"Invalid input: expected string, …"` 이 나온다 |
| 다른 필드와 비교 (비밀번호 확인 등) | 필드 레벨에서 다른 필드를 볼 수 없다. **객체 레벨 `.refine()` + `path: ['필드명']`** |
| 값 목록 제한 | 상수가 `as const` 가 아니면 `z.enum()` 을 못 쓴다. `.refine()` 으로 간다 |
| 빈 문자열은 허용, 값이 있으면 형식 검사 | `z.union([z.literal(''), z.string().regex(RE, msg)])` |
| `.default()` 를 쓴 폼 | zod 의 input/output 타입이 갈린다. `useForm<z.input<S>, unknown, z.output<S>>` 로 3-제네릭을 쓴다 |

**테스트에서**: `ZodError.message` 는 **issue 배열 전체의 JSON 문자열**이다.
개별 메시지는 `result.error.issues[0].message`, 필드는 `issues[0].path[0]` 으로 읽는다.
zod 는 실패한 검사를 **전부** 모으므로(yup 은 첫 실패에서 멈춘다) 기대 메시지가
`issues[0]` 이 아닐 수 있다 — 그때는 `issues.map(i => i.message)` 로 확인한다.

> **전환 방식**: 스키마마다 기존 테스트가 통과하는 것을 확인하며 하나씩 옮겼다.
> 케이스·제목·기대 메시지를 바꾸지 않아, 통과 자체가 동작이 보존됐다는 증거가 되게 했다.
> 이 과정에서 회귀 하나를 잡았다 — `profileSchema.mbti` 의 빈 문자열 차단
> (yup 의 `oneOf([...MBTI, '']) + required()` 조합이 실제로는 `''` 를 막고 있었다).

---

## 렌더링 — SPA

- `apps/web` 은 TanStack Start **SPA 모드**다. 런타임에 서버가 없고 빌드 결과(`dist/client`)는 정적 파일이다.
- React Server Components 가 없으므로 `'use client'` 를 쓰지 않는다.
- 특정 페이지가 정말 서버 렌더를 필요로 할 때만 라우트에 `ssr: true`(선택적 SSR)를 켠다. 이유를 주석에 적는다.
- `VITE_*` 환경변수는 클라이언트 번들에 박힌다. 비밀값을 넣지 않는다.

---

## JSX 작성 순서

JSX는 **이벤트 → 상태 → UI** 순서로 위에서 아래로 읽히도록 구성한다.
모달, 토스트 등 오버레이 요소는 `return` 근처에서 처리한다.

---

## 컴포넌트 생성 규칙

- Props가 5개를 초과하면 설계 재검토를 수행한다.
- boolean Props는 반드시 긍정형 네이밍을 사용한다. (`isOpen`, `isLoading`, `hasError`)
- 새로운 Props를 추가하기 전에 Composition으로 해결 가능한지 검토한다.
- `shared/` 의 컴포넌트는 **비즈니스 로직을 포함하지 않고 특정 도메인에 종속되지 않는다.**
  도메인을 알아야 하면 그건 `entities/` 나 `features/` 로 내려가야 한다.
- Props Drilling이 3단계를 초과하면 Context 도입 여부를 검토한다.
- 상태 저장 위치를 결정하기 전에 상태 유형(UI, URL, 서버, 공유 상태)을 먼저 분류한다.
- 조건부 Props는 optional Props보다 Discriminated Union을 우선 사용한다.
- HTML 요소를 확장하는 컴포넌트는 `ComponentPropsWithoutRef` 사용을 우선 고려한다.
- 동일한 코드가 3회 이상 반복되면 리팩토링 또는 공통화를 검토한다.
- shadcn 원본(`shared/ui/ui/`)은 직접 수정하지 않고, 옆에 래퍼(`shared/ui/{Name}/`)를 만들어 확장한다.

