import { Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

/** 사전 탭 (Figma `01 사전 홈`). 화면 구현 전 자리표시자다. */
export const DictionaryScreen = (): React.JSX.Element => (
  <SafeAreaView edges={['top']} className="flex-1 bg-bg px-s-50 pt-s-50">
    <Text className="text-600 font-bold text-text-strong">{'오늘은 어떤 표현을\n배워볼까요?'}</Text>
    <Text className="pt-s-20 text-200 text-text-muted">한국수어 단어사전</Text>
  </SafeAreaView>
);
