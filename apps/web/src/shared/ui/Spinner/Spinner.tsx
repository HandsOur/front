import { Loader2 } from 'lucide-react';

import { cn } from '@/shared/lib/utils';

interface SpinnerProps {
  className?: string;
  /** 스크린리더가 읽을 문구. 로딩은 **눈으로만 알리지 않는다** (스펙 7절) */
  label?: string;
}

const Spinner = ({ className, label = '불러오는 중' }: SpinnerProps) => (
  <span role="status" aria-live="polite" className={cn('inline-flex items-center justify-center', className)}>
    <Loader2 aria-hidden className="size-6 animate-spin text-brand" />
    <span className="sr-only">{label}</span>
  </span>
);

export { Spinner };
export type { SpinnerProps };
