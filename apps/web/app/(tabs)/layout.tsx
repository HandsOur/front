import { headers } from 'next/headers';

import { EMBED_HEADER } from '@/shared/lib/embed';

/**
 * 탭 3개가 공유하는 껍데기.
 *
 * **임베드 모드에서는 탭 바를 렌더하지 않는다** — 앱 안에서는 네이티브가 그린다(스펙 4.1절).
 * 숨기지 않고 아예 안 그리는 이유: `display:none` 으로 두면 하단 여백 계산이 어긋나
 * 목록 마지막 항목이 네이티브 탭 바에 가린다.
 *
 * 활성 탭 표시는 각 탭의 하위 레이아웃이 `BottomTab current` 로 넘긴다.
 */
const TabsLayout = async ({ children }: { children: React.ReactNode }) => {
  const embedded = (await headers()).get(EMBED_HEADER) === '1';

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[560px] flex-col bg-bg" data-embedded={embedded || undefined}>
      {children}
    </div>
  );
};

export default TabsLayout;
