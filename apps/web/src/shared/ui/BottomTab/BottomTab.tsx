'use client';

import Link from 'next/link';

import { BookText, GraduationCap, Heart } from 'lucide-react';

import { PATH } from '@/shared/config/paths';
import { cn } from '@/shared/lib/utils';

/** 탭 이름은 브릿지 계약(`TabName`)과 같은 값이다. 둘이 어긋나면 탭 포커스 신호가 안 맞는다. */
const TABS = [
  { tab: 'dictionary', href: PATH.dictionary, label: '사전', Icon: BookText },
  { tab: 'favorites', href: PATH.favorites, label: '즐겨찾기', Icon: Heart },
  { tab: 'learn', href: PATH.learn, label: '학습', Icon: GraduationCap },
] as const;

interface BottomTabProps {
  /** 지금 활성인 탭 */
  current?: (typeof TABS)[number]['tab'];
  className?: string;
}

/**
 * **브라우저 전용 탭 바.**
 *
 * 앱 안에서는 네이티브가 탭 바를 그린다(스펙 4.1절). 그래서 임베드 모드에서는
 * 이 컴포넌트를 **아예 렌더하지 않는다** — `display:none` 으로 숨기면 탭 바 높이만큼의
 * 하단 여백 계산이 어긋난다. 판정은 레이아웃이 하고 여기는 모양만 안다.
 *
 * 활성 탭 표시는 `brand`(primary-500) 다. 아이콘과 라벨 **둘 다** 바뀌므로
 * 색만으로 구분하지 않는다 (스펙 7절).
 */
const BottomTab = ({ current, className }: BottomTabProps) => (
  <nav
    aria-label="주요 메뉴"
    className={cn('sticky bottom-0 z-10 border-t border-border bg-bg pb-safe-bottom', className)}
  >
    <ul className="flex h-16 items-stretch">
      {TABS.map(({ tab, href, label, Icon }) => {
        const isActive = current === tab;

        return (
          <li key={tab} className="flex-1">
            <Link
              href={href}
              aria-current={isActive ? 'page' : undefined}
              className={cn(
                'flex h-full flex-col items-center justify-center gap-s-10',
                isActive ? 'text-brand' : 'text-text-disabled',
              )}
            >
              <Icon aria-hidden className="size-6" strokeWidth={isActive ? 2.5 : 2} />
              <span className="text-100 font-medium leading-150">{label}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  </nav>
);

export { BottomTab, TABS };
export type { BottomTabProps };
