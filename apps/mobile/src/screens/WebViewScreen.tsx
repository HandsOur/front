import { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, BackHandler, Linking, Platform, StyleSheet, View } from 'react-native';
import type { WebViewMessageEvent } from 'react-native-webview';
import WebView from 'react-native-webview';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { buildAppInitScript, handleWebMessage, SUPPORTED_METHODS, type NotifyHandlers } from '@hands-our/bridge/native';
import { BRIDGE_VERSION, type AppInit } from '@hands-our/bridge';
import { APP_VERSION, WEB_BASE_URL, WEB_ORIGIN_WHITELIST } from '../shared/config/env';
import { OfflineScreen } from './OfflineScreen';

// `WebView<P = undefined>` 의 기본 제네릭(undefined)으로 두면 `WebViewProps & undefined`
// 가 돼 JSX 에서 모든 prop 이 `never` 로 막힌다. `Record<string, never>` 는 index
// signature 가 생겨 React 의 `key` prop(number)과 충돌하므로, index signature 없는
// `object` 로 "추가 prop 없음" 을 표현한다.
type AppWebView = WebView<object>;

interface WebViewScreenProps {
  /** 웹 경로 (`/` 로 시작). `WEB_BASE_URL` 뒤에 붙여 연다 */
  path: string;
}

type Status = 'loading' | 'ready' | 'error';

/**
 * 웹 페이지 하나를 여는 화면.
 *
 * 로드에 실패하면 WebView 를 내리고 {@link OfflineScreen} 을 보여 준다.
 * "다시 시도" 는 `key` 를 바꿔 WebView 를 새로 만든다.
 */
export const WebViewScreen = ({ path }: WebViewScreenProps): React.JSX.Element => {
  const webviewRef = useRef<AppWebView>(null);
  const insets = useSafeAreaInsets();
  const [status, setStatus] = useState<Status>('loading');
  const [canGoBack, setCanGoBack] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const injectJavaScript = useCallback((script: string) => {
    webviewRef.current?.injectJavaScript(script);
  }, []);

  // Android 하드웨어 뒤로가기 — 이 화면이 보일 때만 가로챈다.
  useFocusEffect(
    useCallback(() => {
      if (Platform.OS !== 'android') {
        return undefined;
      }

      const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
        if (!canGoBack) {
          return false;
        }
        webviewRef.current?.goBack();
        return true;
      });

      return () => subscription.remove();
    }, [canGoBack]),
  );

  const onMessage = useCallback(
    (event: WebViewMessageEvent) => {
      const notifyHandlers: NotifyHandlers = {
        'app.ready': () => setStatus('ready'),
        'nav.canGoBack': (payload) => setCanGoBack((payload as { canGoBack: boolean }).canGoBack),
        'link.openExternal': (payload) => {
          Linking.openURL((payload as { url: string }).url).catch(() => {});
        },
      };

      handleWebMessage(event.nativeEvent.data, { notify: notifyHandlers }, injectJavaScript);
    },
    [injectJavaScript],
  );

  const handleRetry = useCallback(() => {
    setStatus('loading');
    setReloadKey((key) => key + 1);
  }, []);

  if (status === 'error') {
    return <OfflineScreen onRetry={handleRetry} />;
  }

  const appInit: AppInit = {
    bridgeVersion: BRIDGE_VERSION,
    platform: Platform.OS === 'ios' ? 'ios' : 'android',
    appVersion: APP_VERSION,
    safeArea: { top: insets.top, bottom: insets.bottom },
    auth: { status: 'signedOut' },
    methods: SUPPORTED_METHODS,
  };

  return (
    <View className="flex-1 bg-bg">
      <WebView<object>
        key={reloadKey}
        ref={webviewRef}
        source={{ uri: `${WEB_BASE_URL}${path}` }}
        originWhitelist={WEB_ORIGIN_WHITELIST}
        injectedJavaScriptBeforeContentLoaded={buildAppInitScript(appInit)}
        onMessage={onMessage}
        onError={() => setStatus('error')}
        onHttpError={() => setStatus('error')}
        allowsInlineMediaPlayback
        mediaPlaybackRequiresUserAction={false}
        style={styles.webview}
      />
      {status === 'loading' && (
        <View className="absolute inset-0 items-center justify-center bg-bg">
          <ActivityIndicator />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  webview: { flex: 1 },
});
