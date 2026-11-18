import type { ReactNode } from 'react';

import { cn } from '@/shared/lib/utils';
import { IconCircle } from '@/shared/ui/IconCircle';
import { Text } from '@/shared/ui/Text';

interface EmptyStateProps {
  /** lucide 아이콘 하나 */
  icon?: ReactNode;
  title: string;
  description?: string;
  /** 다음에 할 수 있는 일 (버튼). **빈 화면에 출구를 둔다.** */
  action?: ReactNode;
  className?: string;
}

/**
 * 빈 상태. Figma `04 검색 결과 없음`, `08 즐겨찾기 빈 상태` 가 같은 모양을 쓴다.
 *
 * 설명만 두고 끝내지 않는다 — 사용자가 여기서 할 수 있는 일이 있으면 `action` 으로 준다.
 */
const EmptyState = ({ icon, title, description, action, className }: EmptyStateProps) => (
  <div className={cn('flex flex-col items-center gap-s-30 px-s-50 py-s-100 text-center', className)}>
    {icon ? <IconCircle size="lg">{icon}</IconCircle> : null}

    <Text variant="sectionTitle" tone="strong">
      {title}
    </Text>

    {description ? (
      <Text variant="meta" tone="muted">
        {description}
      </Text>
    ) : null}

    {action ? <div className="pt-s-20">{action}</div> : null}
  </div>
);

export { EmptyState };
export type { EmptyStateProps };
