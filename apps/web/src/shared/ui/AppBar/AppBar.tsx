import type { ReactNode } from 'react';

import { ChevronLeft } from 'lucide-react';

import { cn } from '@/shared/lib/utils';
import { Text } from '@/shared/ui/Text';

interface AppBarProps {
  title?: string;
  /**
   * 뒤로 가기를 누르면 할 일. **앱 안에서도 화면 안의 버튼으로 둔다**(스펙 8절) —
   * iOS 웹뷰에는 하드웨어 뒤로 가기가 없다.
   */
  onBack?: () => void;
  /** 오른쪽 액션 (공유, 설정 …) */
  action?: ReactNode;
  className?: string;
}

/**
 * 상단 바.
 *
 * `pt-safe-top` 은 네이티브가 알려준 안전 영역이다 (스펙 7절).
 * 브라우저에서는 0 이라 아무 일도 일어나지 않는다.
 */
const AppBar = ({ title, onBack, action, className }: AppBarProps) => (
  <header className={cn('sticky top-0 z-10 bg-bg pt-safe-top', className)}>
    <div className="flex h-14 items-center gap-s-20 px-s-50">
      {onBack ? (
        /* 여백 12px + 아이콘 24px = 48px. 주 사용자가 40~50대라 44px(최소)이 아니라 48px 로 둔다.
           음수 마진이 같은 값이라 아이콘의 보이는 위치는 그대로다 — 누를 수 있는 넓이만 커진다. */
        <button type="button" onClick={onBack} aria-label="뒤로 가기" className="-ml-s-30 p-s-30">
          <ChevronLeft aria-hidden className="size-6 text-text-strong" />
        </button>
      ) : null}

      {title ? (
        <Text as="h1" variant="sectionTitle" tone="strong" className="min-w-0 flex-1 truncate">
          {title}
        </Text>
      ) : (
        <div className="flex-1" />
      )}

      {action}
    </div>
  </header>
);

export { AppBar };
export type { AppBarProps };
