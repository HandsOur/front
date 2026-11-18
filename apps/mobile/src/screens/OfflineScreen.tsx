import { Pressable, Text, View } from 'react-native';

interface OfflineScreenProps {
  onRetry: () => void;
}

/**
 * 웹뷰 로드 실패 시 네이티브로 떨어지는 화면 (webview-strategy 4.1절).
 * 재시도 버튼만 있는 최소 구성.
 */
export const OfflineScreen = ({ onRetry }: OfflineScreenProps): React.JSX.Element => (
  <View className="flex-1 items-center justify-center gap-s-40 bg-bg px-s-50">
    <Text className="text-300 font-semibold text-text">페이지를 불러오지 못했어요</Text>
    <Text className="text-200 text-text-muted">인터넷 연결을 확인한 뒤 다시 시도해주세요</Text>
    <Pressable onPress={onRetry} className="rounded-md bg-brand-strong px-s-40 py-s-20">
      <Text className="text-300 font-bold text-text-inverse">다시 시도</Text>
    </Pressable>
  </View>
);
