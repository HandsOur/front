import type { TabName } from '@hands-our/bridge';

/**
 * 탭별 WebView 에 스크립트를 주입하는 함수의 레지스트리.
 *
 * `favorites.changed` 통보(웹 → 네이티브)를 다른 탭(즐겨찾기) 웹뷰에 전달하려면
 * 그 웹뷰의 `injectJavaScript` 를 알아야 한다. 탭마다 `WebViewScreen` 이 독립적으로
 * 마운트되므로, 마운트 시 등록하고 언마운트 시 해제하는 작은 레지스트리를 둔다.
 *
 * Context 로 만들지 않은 이유 — 등록/조회만 하는 단순 저장소라 렌더를 유발할 필요가 없다.
 */
const registry = new Map<TabName, (script: string) => void>();

export const registerWebView = (tab: TabName, injectJavaScript: (script: string) => void): void => {
  registry.set(tab, injectJavaScript);
};

export const unregisterWebView = (tab: TabName): void => {
  registry.delete(tab);
};

export const getWebViewInjector = (tab: TabName): ((script: string) => void) | undefined => registry.get(tab);
