import { headers } from 'next/headers';

import { EMBED_HEADER } from '@/shared/lib/embed';
import { BottomTab, type BottomTabProps } from '@/shared/ui/BottomTab';

interface TabScreenProps {
  /** 지금 활성인 탭 */
  current: NonNullable<BottomTabProps['current']>;
  children: React.ReactNode;
}

/**
 * 탭 화면 하나의 껍데기.
 *
 * **임베드 판정을 여기 한 곳에 모은다.** 페이지마다 `headers()` 를 읽게 하면
 * 세 곳이 각자 판정하다 한 곳만 빠뜨려도 앱에서 탭 바가 두 개 보인다.
 */
const TabScreen = async ({ current, children }: TabScreenProps) => {
  const embedded = (await headers()).get(EMBED_HEADER) === '1';

  return (
    <>
      <main className="flex-1">{children}</main>
      {embedded ? null : <BottomTab current={current} />}
    </>
  );
};

export { TabScreen };
export type { TabScreenProps };
