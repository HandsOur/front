import { Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

/** 즐겨찾기 탭 (Figma `07 즐겨찾기`, `08 즐겨찾기 빈 상태`). 화면 구현 전 자리표시자다. */
export const FavoritesScreen = (): React.JSX.Element => (
  <SafeAreaView edges={['top']} className="flex-1 items-center justify-center gap-s-20 bg-bg px-s-50">
    <Text className="text-300 font-semibold text-text">저장한 표현이 없어요</Text>
    <Text className="text-center text-200 text-text-muted">
      마음에 드는 표현을 저장해 두면 여기서 다시 볼 수 있어요.
    </Text>
  </SafeAreaView>
);
