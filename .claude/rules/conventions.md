# Conventions — 프로젝트 코딩 컨벤션

> 이 파일은 "프로젝트의 공통 언어"입니다.
> 팀원 모두가 같은 패턴을 쓰면, 코드가 마치 한 사람이 쓴 것처럼 읽힙니다.
> 상세 패턴은 하위 링크를 참조하세요 — 이 파일은 500줄 이하로 유지합니다.
>
> 대상: `apps/web`. 모노레포 전반 정보는 [CLAUDE.md](../CLAUDE.md) 참조.

---

## 주요 라이브러리

- **프레임워크**: Next.js 16 App Router + React 19 + TypeScript
- **서버 상태**: TanStack Query v5 (`@tanstack/react-query`)
- **전역 클라이언트 상태**: React Context (`src/app/providers/`)
  - `zustand` 가 dependency 에 남아 있지만 **현재 코드에서 사용하지 않습니다.** 새로 도입하려면 먼저 논의하세요.
- **폼**: react-hook-form + **zod** (`@hookform/resolvers/zod`)
- **인증**: next-auth v5 (beta) + BFF 라우트(`app/api/bff/[...path]`)
- **스타일**: Tailwind CSS
- **컴포넌트**: shadcn/ui 기반 (`src/shared/ui/ui/`) + 자체 래퍼 (`src/shared/ui/{Name}/`)
- **오버레이**: overlay-kit (모달/알럿/바텀시트)
- **테스트**: Vitest (unit/integration) + Playwright (e2e) + MSW
- **기타**: dayjs, es-toolkit, lucide-react, vaul(Drawer), embla-carousel, react-markdown

### 디자인 토큰

- 모든 스타일은 **Tailwind** 로 작성합니다. 커스텀 색상 토큰은 `apps/web/tailwind.config.ts` 와
  `src/app/styles/globals.css` 의 CSS Variable 을 사용합니다. (예: `grayscale300`, `grayscale600`)
- 임의 hex 값 하드코딩 금지 — 토큰에 없으면 토큰을 먼저 추가합니다.

---

## FSD 레이어 규칙 (최우선)

```
app → pages → widgets → features → entities → shared
```

**의존 방향과 형제 슬라이스 금지는 `eslint-plugin-boundaries` 가 강제합니다**
(`apps/web/eslint.config.ts`, level: error). 규칙 원문을 여기 옮겨 적지 않습니다 — 린트가 원본입니다.

린트가 **못 잡는** 두 가지는 사람이 지킵니다.

1. **슬라이스 밖에서는 공개 API(`index.ts`)만 import 한다.**
   `@/features/crew/home/ui/CrewHome` 같은 우회는 린트를 통과하므로 리뷰에서 잡습니다.
2. **Next 라우트(`app/**/page.tsx`)는 FSD Pages 를 re-export 만 한다.** `src/` 밖이라 룰 범위 밖입니다.

```bash
pnpm --filter web exec eslint src   # 위반 확인
```

> 레이어 판정 기준 / 위반 처방 → [context/fsd.md](../context/fsd.md)

### 세그먼트

슬라이스 내부는 아래 세그먼트로 나눕니다. 필요한 것만 만듭니다.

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
| 환경변수 | UPPER_SNAKE_CASE, `NEXT_PUBLIC_` 접두 | `NEXT_PUBLIC_API_BASE_URL` |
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

하위 폴더명에 부모 이름을 중복하지 않습니다.

```
✅ features/crew/manage/members/
❌ features/crew/manage/crewManageMembers/
```

---

## Export 규칙

- **슬라이스마다 `index.ts` 를 둡니다.** FSD 의 공개 API 이므로 이건 "배럴 금지" 대상이 아닙니다.
- 공개 API 에는 **밖에서 실제로 쓰는 것만** 내보냅니다. 슬라이스 내부 전용은 export 하지 않습니다.
- 세그먼트 안쪽에 추가 `index.ts` 를 겹겹이 만들지 않습니다 — 순환참조를 부릅니다.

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
- **"되게끔" 우회 금지**: 타입/린트 에러를 통과시키려고 `any`, `as any`, `@ts-ignore`,
  `eslint-disable`(특히 `no-explicit-any`)로 규칙을 어기지 않는다. 에러가 나면 우회하지 말고 타입을 올바르게 설계한다.
  **테스트 코드도 동일** — 런타임에 null이 오는 fixture는 `Partial<Record<keyof T, unknown>>`로 타이핑하고
  `as unknown as <대상타입>`으로 한 번만 단언한다.
- 매개변수가 3개 이상이면 **객체**로 전달
- 모든 함수, props, 반환값에 타입 명시
- 복잡한 로직은 JSDoc으로 설명 추가
- 도메인 타입은 `entities/{도메인}/types/{도메인}.types.ts`, 범용 타입은 `shared/types/`
- API 응답 타입은 **API 명세 기준**으로 유지하고 `ResponseModel` 을 확장한다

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

- 응답 필드마다 JSDoc 한 줄로 의미를 남깁니다 (기존 코드 스타일).

---

## API 레이어

```
컴포넌트 / 훅
  ↓ useQuery(crewQueries.detail({ crewId })) · useApiMutation
entities/{도메인}/api/{도메인}.queries.ts   ← 쿼리 팩토리 (queryKey + queryFn)
  ↓
entities/{도메인}/api/{name}Fetch.ts        ← SRP: 파일 1개 = API 1개
  ↓
shared/api/common.ts                        ← fetch 기반 ApiClient
```

- `apiFetch` (인증) / `publicApiFetch` (비인증) 두 인스턴스를 사용합니다.
- 브라우저에서 인증 요청은 **BFF(`/api/bff`)** 로 나가고 서버가 토큰을 주입합니다. 클라이언트에 토큰을 노출하지 않습니다.
- 백엔드는 모든 응답을 HTTP 200 으로 내려주므로, 토큰 만료는 body 의 `error.code === 'T003'` 으로도 판별합니다.

---

## Query Key

`entities/{도메인}/api/{도메인}.queries.ts` 의 **쿼리 팩토리 객체**로 관리합니다.

```ts
export const crewQueries = {
  root: () => ['crew'],
  lists: () => [...crewQueries.root(), 'list'],
  list: (params = {}) => queryOptions({ queryKey: [...crewQueries.lists(), size, page, crewName], queryFn }),
  detail: ({ crewId }) =>
    makeQueryOptions([...crewQueries.root(), 'detail', crewId], () => crewDetailGetFetch({ crewId })),
};
```

- 키는 항상 상위 키를 스프레드해서 만듭니다 — 부분 invalidate 가 가능해집니다.
- `makeQueryOptions` (`shared/lib/queries`)를 쓰면 응답 봉투의 `error` 를 `QueryError` 로 바꿔 던져줍니다.

---

## 에러 처리

- 조회: `useApiQuery` 또는 `makeQueryOptions` + `useQuery`
- 변경: `useApiMutation` — 성공 시 `invalidateKey`/`invalidateKeys` 로 캐시 무효화, 실패 시 토스트
- **토큰 만료 로그아웃은 `shared/lib/queries/get-query-client.ts` 의 QueryCache/MutationCache `onError` 에서 중앙 처리**합니다.
  개별 훅에서 만료를 다시 다루지 마세요.
- 네트워크 타임아웃(15초)은 `shared/api/common.ts` 가 공통 토스트로 처리합니다.

---

## Form 규칙

- `FormProvider` + `useFormContext` 조합을 사용합니다. `formMethod` 를 props 로 내리지 않습니다.
- 스키마는 **zod** 로 작성하고 `zodResolver` 로 연결합니다.
- Add / Edit 양쪽에서 재사용되는 필드 묶음은 **공통 Form 으로 분리**하고, `AddForm` / `EditForm` 이 조합합니다.
  (참고 구현: `features/crew/form/ui/CrewForm.tsx` ← `new/ui/AddForm.tsx`, `edit/ui/EditForm.tsx`)
- 정규식은 `shared/config/regexp.ts` 의 상수를 사용합니다.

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

## 서버 컴포넌트 / 클라이언트 컴포넌트

- Next App Router 기본은 **서버 컴포넌트**입니다.
- 훅·이벤트 핸들러·브라우저 API 를 쓰는 컴포넌트에만 파일 최상단에 `'use client'` 를 붙입니다.
- `'use client'` 를 상위로 끌어올려 트리 전체를 클라이언트로 만들지 마세요 — 필요한 잎(leaf)에만 붙입니다.

---

## JSX 작성 순서

JSX는 **이벤트 → 상태 → UI** 순서로 위에서 아래로 읽히도록 구성합니다.
모달, 토스트 등 오버레이 요소는 `return` 근처에서 처리합니다.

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

---

## 다국어(i18n)

현재 이 프로젝트에는 i18n 이 없습니다. **문구는 한국어 리터럴로 직접 작성**합니다.
도입이 필요해지면 먼저 논의하세요.
