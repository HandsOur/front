import type { ReactNode } from 'react';

import { type VariantProps, cva } from 'class-variance-authority';

import { cn } from '@/shared/lib/utils';

/**
 * 작은 라벨. 카테고리 칩, "검토 완료" 배지 같은 자리.
 *
 * **글자가 있는 칩에는 `brand`(primary-500)를 배경으로 쓰지 않는다** (스펙 3.2절).
 * 강조가 필요하면 `tint`(primary-50 배경 + primary-900 글자, 7:1 이상)를 쓴다.
 */
const chipVariants = cva(
  'inline-flex items-center gap-s-10 rounded-full px-s-30 py-s-10 text-100 font-medium leading-150',
  {
    variants: {
      variant: {
        neutral: 'bg-bg-subtle text-text-muted',
        tint: 'bg-brand-tint text-brand-on-tint',
        outline: 'border border-border text-text-muted',
      },
      selected: {
        true: '',
        false: '',
      },
    },
    compoundVariants: [
      // 선택 상태는 색만으로 구분하지 않는다 — 테두리까지 바뀐다 (스펙 7절 접근성)
      { variant: 'outline', selected: true, class: 'border-brand-strong text-brand-strong' },
      { variant: 'neutral', selected: true, class: 'bg-brand-tint text-brand-on-tint' },
    ],
    defaultVariants: { variant: 'neutral', selected: false },
  },
);

interface ChipProps extends VariantProps<typeof chipVariants> {
  children: ReactNode;
  className?: string;
}

const Chip = ({ variant, selected, className, children }: ChipProps) => (
  <span className={cn(chipVariants({ variant, selected }), className)}>{children}</span>
);

export { Chip, chipVariants };
export type { ChipProps };
