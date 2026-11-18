import { Heart } from 'lucide-react';

import { TabScreen } from '@/widgets/TabScreen';

import { EmptyState } from '@/shared/ui/EmptyState';

/** 즐겨찾기 탭 (Figma `07 즐겨찾기`, `08 즐겨찾기 빈 상태`) */
const FavoritesPage = () => (
  <TabScreen current="favorites">
    <EmptyState
      icon={<Heart className="size-6" />}
      title="저장한 표현이 없어요"
      description="마음에 드는 표현을 저장해 두면 여기서 다시 볼 수 있어요."
    />
  </TabScreen>
);

export default FavoritesPage;
