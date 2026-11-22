import { Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

/** 학습 탭 (Figma `09 학습 탭 (첫 버전)`). 화면 구현 전 자리표시자다. */
export const LearnScreen = (): React.JSX.Element => (
  <SafeAreaView edges={['top']} className="flex-1 items-center justify-center gap-s-20 bg-bg px-s-50">
    <Text className="text-300 font-semibold text-text">학습 기능을 준비하고 있어요</Text>
    <Text className="text-center text-200 text-text-muted">따라하기와 학습 기록은 다음 버전에서 만나요.</Text>
  </SafeAreaView>
);
