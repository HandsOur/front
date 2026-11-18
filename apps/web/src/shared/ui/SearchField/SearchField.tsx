import type { InputHTMLAttributes } from 'react';

import { Search } from 'lucide-react';

import { cn } from '@/shared/lib/utils';

interface SearchFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  /** 접근 가능한 이름. 화면에 라벨이 없으므로 **생략하지 않는다** (스펙 7절 접근성) */
  label?: string;
}

/**
 * 검색 입력.
 *
 * 글자 크기를 `text-300`(16px) **아래로 내리지 않는다** — iOS 사파리/웹뷰는 16px 미만
 * 입력에 포커스가 가면 화면을 확대한다. 그러면 웹뷰 레이아웃이 통째로 틀어진다.
 */
const SearchField = ({ label = '검색', className, ...props }: SearchFieldProps) => (
  <div className={cn('relative', className)}>
    <Search aria-hidden className="pointer-events-none absolute left-s-40 top-1/2 size-5 -translate-y-1/2 text-text-disabled" />
    <input
      type="search"
      aria-label={label}
      className="h-12 w-full rounded-lg border border-border bg-bg-subtle pl-s-90 pr-s-40 text-300 leading-150 text-text placeholder:text-text-disabled focus:border-border-strong focus:outline-none focus:ring-2 focus:ring-ring"
      {...props}
    />
  </div>
);

export { SearchField };
export type { SearchFieldProps };
