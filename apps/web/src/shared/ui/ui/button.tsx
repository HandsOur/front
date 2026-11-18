import * as React from 'react';

import { Slot } from '@radix-ui/react-slot';
import { type VariantProps, cva } from 'class-variance-authority';

import { cn } from '@/shared/lib/utils';

/**
 * shadcn/ui 원본 자리. **직접 수정하지 않는다** — 확장은 `shared/ui/Button` 래퍼에서 한다.
 *
 * 변형 값은 shadcn 기본값이 아니라 핸즈아워 토큰이다. 특히 색 조합은
 * 스펙 3.2절의 대비 규칙을 **코드로 고정**한 것이다.
 *
 * - 채움 버튼은 `brand-strong`(primary-700) 배경 + 흰 글자 → 4.8:1, AA 통과
 * - 눌림은 `brand-pressed`(primary-800)
 * - **`brand`(primary-500)를 배경으로 쓰는 변형은 두지 않는다.** 흰 글자와 2.9:1 로 떨어진다.
 *   그 색은 글자 없는 요소(아이콘·재생 버튼·활성 탭) 전용이다.
 */
const buttonVariants = cva(
  'inline-flex items-center justify-center gap-s-20 whitespace-nowrap rounded-md font-bold leading-150 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none',
  {
    variants: {
      variant: {
        /** 화면의 주된 행동 하나 (따라하기, 저장) */
        filled: 'bg-brand-strong text-text-inverse active:bg-brand-pressed disabled:bg-border-strong',
        /** 주된 행동 옆의 두 번째 행동 (즐겨찾기) */
        outline:
          'border border-brand-strong bg-bg text-brand-strong active:bg-brand-tint disabled:border-border-strong disabled:text-text-disabled',
        /** 목록 안의 약한 행동 */
        ghost: 'bg-transparent text-text active:bg-bg-subtle disabled:text-text-disabled',
        /** 삭제 — 스펙 3.7절에서 red 계열의 역할 */
        destructive: 'bg-error text-text-inverse active:opacity-90 disabled:bg-border-strong',
      },
      size: {
        sm: 'h-9 px-s-30 text-200',
        md: 'h-12 px-s-40 text-300',
        lg: 'h-14 px-s-50 text-300',
        icon: 'size-11',
      },
    },
    defaultVariants: {
      variant: 'filled',
      size: 'md',
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = ({ className, variant, size, asChild = false, ...props }: ButtonProps) => {
  const Comp = asChild ? Slot : 'button';

  return <Comp className={cn(buttonVariants({ variant, size, className }))} {...props} />;
};

export { Button, buttonVariants };
