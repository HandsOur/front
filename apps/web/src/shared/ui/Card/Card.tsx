import type { HTMLAttributes, ReactNode } from 'react';

import { cn } from '@/shared/lib/utils';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

/**
 * 면(surface). Figma 의 카테고리 카드·목록 항목이 쓰는 회색 박스.
 * 내부 여백은 s-40(16px) — 스펙 2절의 "카드 내부 여백" 기본값.
 */
const Card = ({ className, children, ...props }: CardProps) => (
  <div className={cn('rounded-lg bg-bg-subtle p-s-40', className)} {...props}>
    {children}
  </div>
);

export { Card };
export type { CardProps };
