import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, BackHandler, Linking, Platform, StyleSheet, View } from 'react-native';
import type { WebViewMessageEvent } from 'react-native-webview';
import WebView from 'react-native-webview';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  buildAppInitScript,
  emitEvent,
  handleWebMessage,
  SUPPORTED_METHODS,
  type NotifyHandlers,
} from '@hands-our/bridge/native';
import { BRIDGE_VERSION, type AppInit, type TabName } from '@hands-our/bridge';
import { APP_VERSION, TAB_PATHS, WEB_BASE_URL, WEB_ORIGIN_WHITELIST } from '../shared/config/env';
import { getWebViewInjector, registerWebView, unregisterWebView } from '../bridge/webviewRegistry';
import { OfflineScreen } from './OfflineScreen';

// `WebView<P = undefined>` 의 기본 제네릭(undefined)으로 두면 `WebViewProps & undefined`
// 가 돼 JSX 에서 모든 prop 이 `never` 로 막힌다. `Record<string, never>` 는 index
// signature 가 생겨 React 의 `key` prop(number)과 충돌하므로, index signature 없는
// `object` 로 "추가 prop 없음" 을 표현한다.
type AppWebView = WebView<object>;

interface WebViewScreenProps {
  tab: TabName;
}

type Status = 'loading' | 'ready' | 'error';

/**
 * 탭 하나를 담당하는 WebView.
 *
 * **탭을 바꿔도 이 컴포넌트는 파괴되지 않는다** — 이걸 보장하는 쪽은 여기가 아니라
 * `TabNavigator` 다 (bottom-tabs 의 기본 동작). 이 화면 쪽에서 지켜야 할 것은
 * 에러 상태(`status === 'error'`)일 때만 WebView 를 내리는 것 — 정상 탭 전환으로는
 * 절대 이 경로를 타지 않는다.
 */
export const WebViewScreen = ({ tab }: WebViewScreenProps): React.JSX.Element => {
  const webviewRef = useRef<AppWebView>(null);
  const insets = useSafeAreaInsets();
  const [status, setStatus] = useState<Status>('loading');
  const [canGoBack, setCanGoBack] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const injectJavaScript = useCallback((script: string) => {
    webviewRef.current?.injectJavaScript(script);
  }, []);

  // 마운트/언마운트 시(포커스 여부와 무관하게) 이 탭의 injector 를 등록한다.
  // favorites.changed 를 다른 탭이 전달하려면, 이 탭이 블러된 상태에서도 레지스트리에
  // 남아 있어야 한다 — 그래서 useFocusEffect 가 아니라 평범한 useEffect 를 쓴다.
  useEffect(() => {
    registerWebView(tab, injectJavaScript);
    return () => unregisterWebView(tab);
  }, [tab, injectJavaScript]);

  // Android 하드웨어 뒤로가기 — 이 탭이 화면에 보일 때만 가로챈다.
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
        'favorites.changed': () => {
          // 다른 탭 웹뷰(즐겨찾기)에 전달한다. 이 이벤트 자체를 중계하는 전용 메시지가
          // 계약(contract.ts)에 없으므로, 이미 있는 `tab.focused` 를 재사용한다 —
          // 스펙 5.2절이 `tab.focused` 의 웹 쪽 반응으로 "즐겨찾기 등 데이터를 다시
          // 불러옴" 을 명시하고 있어 의미가 그대로 맞는다.
          const favoritesInject = getWebViewInjector('favorites');

          if (favoritesInject && tab !== 'favorites') {
            emitEvent('tab.focused', { tab: 'favorites' }, favoritesInject);
          }
        },
      };

      handleWebMessage(event.nativeEvent.data, { notify: notifyHandlers }, injectJavaScript);
    },
    [tab, injectJavaScript],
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
    tab,
  };

  return (
    <View className="flex-1 bg-bg">
      <WebView<object>
        key={reloadKey}
        ref={webviewRef}
        source={{ uri: `${WEB_BASE_URL}${TAB_PATHS[tab]}` }}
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
