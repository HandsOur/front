---
name: component-gen
description: UI 컴포넌트 생성 skill입니다. "컴포넌트 만들어줘", "버튼 만들어줘", "로그인 폼 만들어줘", "모달/바텀시트 만들어줘" 라고 하면 이 skill이 활성화됩니다. 모든 컴포넌트의 베이스는 shadcn/ui 의 컴포넌트입니다.
allowed-tools: Read, Grep, Write
model: sonnet
---

# Component Generation Skill — UI 컴포넌트 생성

> 이 skill은 "레고 블록 설계자"처럼 작동합니다.
> **가장 먼저 답할 질문은 "이 컴포넌트가 어느 FSD 레이어에 속하는가" 입니다.**
> 레이어를 정하지 않고 파일부터 만들면 나중에 통째로 옮겨야 합니다.

---

## 0. 레이어 판정 (파일 만들기 전에)

```
1. 도메인 용어(크루/스쿼드/멤버/알림)를 모르고도 성립하나?  → shared/ui/{Name}/
2. 특정 도메인의 데이터를 그대로 보여주는가? (카드, 뱃지)   → entities/{도메인}/ui/
3. 사용자의 행위 하나를 수행하는가? (신청, 수락, 작성)      → features/{도메인}/{행위}/ui/
4. 여러 행위를 묶은 재사용 블록인가?                       → widgets/{Name}/
5. 화면 하나를 조립하는가?                                → pages/{경로}/ui/
```

**의심되면 아래로 내립니다.** 위로 올리는 리팩토링은 쉽고, 아래 레이어가 위를 알게 되면 얽힙니다.
상세 → [context/fsd.md](../../context/fsd.md)

---

## 1. 파일 위치 규칙

```
apps/web/src/
  shared/ui/
    ui/                    ← shadcn/ui 원본. 직접 수정 금지
      button.tsx, input.tsx, drawer.tsx, alert-dialog.tsx …
    {Name}/                ← 자체 래퍼 (PascalCase 폴더)
      {Name}.tsx
      index.ts

  entities/{도메인}/ui/{Name}.tsx
  features/{도메인}/{행위}/ui/{Name}.tsx
  widgets/{Name}/{Name}.tsx + index.ts
  pages/{경로}/ui/{Name}Page.tsx + index.ts
```

- `shared/ui/ui/` 는 shadcn CLI 산출물입니다. 커스터마이즈가 필요하면 **옆에 래퍼를 새로 만듭니다.**
- 슬라이스 밖에서 쓸 컴포넌트는 그 슬라이스의 `index.ts` 에 반드시 노출합니다.

---

## 2. 패턴 — shared 래퍼 컴포넌트

shadcn 원본을 감싸 프로젝트 기본값을 고정합니다.

```tsx
// src/shared/ui/Button/Button.tsx
import { Loader2 } from 'lucide-react';

import { cn } from '@/shared/lib/utils';

import { type ButtonProps, Button as LibButton } from '../ui/button';

interface CustomButtonProps extends ButtonProps {
  isLoading?: boolean;
}

const Button = ({ children, isLoading = false, className, ...props }: CustomButtonProps) => {
  return (
    <LibButton
      disabled={isLoading}
      variant="default"
      size="default"
      className={cn('disabled:cursor-not-allowed disabled:bg-grayscale300 disabled:text-grayscale600', className)}
      {...props}
    >
      {isLoading ? <Loader2 className="animate-spin" /> : children}
    </LibButton>
  );
};

export { Button };
```

```ts
// src/shared/ui/Button/index.ts
export { Button } from './Button';
```

체크:
- shadcn props 를 그대로 확장(`extends ButtonProps`)하고, 필요한 것만 더합니다
- 클래스 병합은 항상 `cn()` 으로 — 호출부가 `className` 으로 덮을 수 있어야 합니다
- 도메인 용어가 들어가면 그 순간 shared 가 아닙니다

---

## 3. 패턴 — 오버레이 (모달 / 알럿)

`overlay-kit` 으로 열고, `shared/ui/Alert` 를 씁니다. **닫기는 반드시 `closeWithAnimation`** 을 거칩니다
(즉시 unmount 하면 닫힘 애니메이션이 잘립니다).

### 호출부

```tsx
import { overlay } from 'overlay-kit';

import { closeWithAnimation } from '@/shared/lib/overlay';
import { Alert } from '@/shared/ui/Alert';
import { BUTTON } from '@/shared/ui/Alert/style';
import { Button as OverlayButton } from '@/shared/ui/ui/button';

const handleDelete = () => {
  overlay.open(({ isOpen, close, unmount }) => {
    const handleClose = () => closeWithAnimation(close, unmount);

    return (
      <Alert
        isOpen={isOpen}
        title="크루를 삭제할까요?"
        buttonSlot={
          <>
            <OverlayButton className={BUTTON.cancel} onClick={handleClose}>
              취소
            </OverlayButton>
            <OverlayButton
              className={BUTTON.confirm}
              onClick={() => {
                deleteCrew();
                handleClose();
              }}
            >
              삭제
            </OverlayButton>
          </>
        }
      >
        삭제하면 되돌릴 수 없어요.
      </Alert>
    );
  });
};
```

### 값을 돌려받아야 할 때

`overlay.openAsync<T>` 를 쓰고 `close(value)` 로 값을 넘깁니다.

```tsx
const confirmed = await overlay.openAsync<boolean>(({ isOpen, close, unmount }) => (
  <Alert isOpen={isOpen} title="확인" buttonSlot={/* close(true) / close(false) */}>
    정말 진행할까요?
  </Alert>
));
```

### OverlayProps 타입

`shared/types/overlay.ts` 의 `OverlayProps`(`isOpen` / `close` / `unmount`)를 확장합니다.
직접 `isOpen: boolean` 같은 props 를 새로 정의하지 않습니다.

---

## 4. 패턴 — 바텀시트

`shared/ui/BottomSheet` (vaul `Drawer` 기반)를 씁니다.

```tsx
import { BottomSheet } from '@/shared/ui/BottomSheet';

<BottomSheet isOpen={isOpen} onClose={handleClose} title="멤버 관리">
  {/* 내용 */}
</BottomSheet>;
```

- 앱 컬럼 폭 안에 갇히도록 `#app-portal-root` 로 포탈됩니다. 별도 컨테이너를 지정하지 마세요.
- 오버레이로 띄울 때는 §3 과 동일하게 `overlay.open` + `closeWithAnimation` 을 씁니다.

---

## 5. 패턴 — 폼

`FormProvider` + `useFormContext` 조합입니다. **`formMethod` 를 props 로 내리지 않습니다.**
필드 컴포넌트(`shared/ui/Input` 등)가 `useFormContext` 로 직접 꺼내 씁니다.

```tsx
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { FormProvider, useForm } from 'react-hook-form';

import { Input } from '@/shared/ui/Input';
import { Button } from '@/shared/ui/ui/button';

import { loginSchema } from './validator';

const LoginForm = () => {
  const method = useForm({
    mode: 'onChange',
    resolver: zodResolver(loginSchema),
    values: { email: '', password: '' },
  });

  const handleSubmit = method.handleSubmit(async () => {
    /* … */
  });

  return (
    <FormProvider {...method}>
      <form className="mt-4 flex flex-col items-center gap-6" onSubmit={handleSubmit}>
        <Input name="email" type="text" label="이메일" />
        <Input name="password" type="password" label="비밀번호" />

        <Button className="w-full" formAction="submit">
          로그인
        </Button>
      </form>
    </FormProvider>
  );
};

export default LoginForm;
```

```ts
// validator.ts — zod (2026-08-16 에 yup 에서 전환)
import { z } from 'zod';

import { LOGIN_REGEXP } from '@/shared/config/regexp';

export const loginSchema = z.object({
  email: z.string().min(1, '이메일을 입력해주세요.').regex(LOGIN_REGEXP.email, '이메일 형식에 맞지 않습니다.'),
});
```

> **필수 문자열은 `.min(1, msg)` 이다.** zod 에는 `.required()` 가 없고, 그냥 `z.string()` 은
> 빈 문자열을 통과시킨다. 이게 전환 때 가장 많이 틀린 지점이다.
>
> 다른 필드와 비교(비밀번호 확인 등)는 필드 레벨에서 불가능하다 — 객체 레벨 `.refine()` 에
> `path: ['필드명']` 을 준다. 표시 문구가 여러 개 갈리면 `.superRefine()` 으로 한 곳에서 하나만 낸다.
>
> 상세 → [rules/conventions.md](../../rules/conventions.md) 의 "zod 로 쓸 때 밟기 쉬운 것" 표

- Add / Edit 양쪽에서 쓰는 필드 묶음은 **공통 Form 으로 분리**하고 `AddForm` / `EditForm` 이 조합합니다.
  참고: `features/crew/form/ui/CrewForm.tsx` ← `new/ui/AddForm.tsx`, `edit/ui/EditForm.tsx`
- 스키마 파일명은 `{대상}Schema.ts` 또는 `validator.ts` (둘 다 기존에 있음). 슬라이스 안에서 통일합니다.

---

## 6. 패턴 — 목록 / 무한스크롤

`react-intersection-observer` + `useInfiniteQuery` + 쿼리 팩토리 조합을 씁니다.

```tsx
const { data, fetchNextPage, hasNextPage } = useInfiniteQuery(crewQueries.infiniteList({ crewName }));
const { ref, inView } = useInView();

useEffect(() => {
  if (inView && hasNextPage) fetchNextPage();
}, [inView, hasNextPage, fetchNextPage]);
```

- 목록 자체는 `widgets/` 또는 `features/`, 카드 한 장은 `entities/{도메인}/ui/` 로 나눕니다.
- 페이지 파라미터 규칙은 쿼리 팩토리가 소유합니다. 컴포넌트에서 page 계산을 하지 않습니다.

---

## 7. 서버 컴포넌트 / 클라이언트 컴포넌트

- 기본은 서버 컴포넌트입니다. 훅·이벤트 핸들러·브라우저 API 를 쓰는 **잎에만** `'use client'`.
- `'use client'` 를 상위 레이아웃에 붙여 트리 전체를 클라이언트로 만들지 마세요.
- 오버레이·폼·무한스크롤 컴포넌트는 사실상 항상 클라이언트입니다.

---

## 8. 컴포넌트 생성 체크리스트

- [ ] 레이어를 정했는가? (§0)
- [ ] shared 인데 도메인 용어를 쓰고 있지 않은가?
- [ ] Props 인터페이스 정의 + 선택 props 에 기본값
- [ ] Props 5개 초과면 설계 재검토, boolean 은 긍정형(`isOpen`, `hasError`)
- [ ] `'use client'` 가 필요한 잎에만 붙었는가?
- [ ] 색상/여백을 Tailwind 토큰으로 썼는가? (hex 하드코딩 금지)
- [ ] 슬라이스 밖에서 쓰면 `index.ts` 에 노출했는가?
- [ ] 컴포넌트 중첩이 2 depth 를 넘지 않는가? (넘으면 쪼갤 지점이다)
- [ ] role/label/placeholder 로 못 잡는 요소에만 `data-testid` (kebab-case) — **왜 필요한지 사유 주석 필수**
- [ ] 문구는 한국어 리터럴 (i18n 없음)

---

## 9. 추가 리소스

- FSD 레이어 규칙 → [context/fsd.md](../../context/fsd.md)
- 컨벤션 → [conventions](../conventions/SKILL.md)
- 비즈니스 로직/상태 배치 → [business-logic](../business-logic/SKILL.md)
- 테스트 작성 → [testing](../testing/SKILL.md)
