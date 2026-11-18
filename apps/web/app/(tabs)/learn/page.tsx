import { GraduationCap } from 'lucide-react';

import { TabScreen } from '@/widgets/TabScreen';

import { EmptyState } from '@/shared/ui/EmptyState';

/**
 * 학습 탭 (Figma `09 학습 탭 (첫 버전)`).
 *
 * 첫 버전에 무엇을 둘지는 아직 미정이다 (스펙 9절: 오늘의 수어 vs 준비 중 안내).
 */
const LearnPage = () => (
  <TabScreen current="learn">
    <EmptyState
      icon={<GraduationCap className="size-6" />}
      title="학습 기능을 준비하고 있어요"
      description="따라하기와 학습 기록은 다음 버전에서 만나요."
    />
  </TabScreen>
);

export default LearnPage;
