import { cn } from '@/shared/lib/utils';

interface SkeletonProps {
  className?: string;
}

/**
 * 목록 로딩 자리(Figma `06 목록 로딩`).
 *
 * `aria-hidden` 인 이유 — 스크린리더에 회색 박스 열 개를 읽어줄 이유가 없다.
 * 로딩 사실은 같은 영역의 `Spinner` 나 `aria-busy` 가 알린다.
 */
const Skeleton = ({ className }: SkeletonProps) => (
  <div aria-hidden className={cn('animate-pulse rounded-md bg-bg-subtle', className)} />
);

export { Skeleton };
export type { SkeletonProps };
