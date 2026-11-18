import type { ReactNode } from 'react';

import { cn } from '@/shared/lib/utils';

interface IconCircleProps {
  /** lucide 아이콘 하나. 색은 이 컴포넌트가 정한다. */
  children: ReactNode;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE = {
  sm: 'size-8',
  md: 'size-10',
  lg: 'size-14',
} as const;

/**
 * Tint 원 안의 아이콘. 카테고리 카드와 영상 썸네일 자리에 쓴다.
 *
 * **아이콘 색은 `brand`(primary-500)다.** 글자가 아니라 도형이므로 대비 규칙에 걸리지 않고,
 * 스펙 3.2절이 지정한 바로 그 용도(아이콘)다. tint 배경(primary-50)과 충분히 구분된다.
 */
const IconCircle = ({ children, size = 'md', className }: IconCircleProps) => (
  <span
    aria-hidden
    className={cn(
      'inline-flex shrink-0 items-center justify-center rounded-full bg-brand-tint text-brand',
      SIZE[size],
      className,
    )}
  >
    {children}
  </span>
);

export { IconCircle };
export type { IconCircleProps };
