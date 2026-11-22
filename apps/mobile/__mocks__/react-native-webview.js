/**
 * jest 전용 수동 mock.
 *
 * `react-native-webview` 는 네이티브 모듈(RNCWebViewModule)을 요구해서, 네이티브 바이너리가
 * 없는 jest(JS-only) 환경에서는 import 만 해도 TurboModuleRegistry 에러로 죽는다.
 * 테스트에서는 ref 로 쓰는 메서드만 no-op 으로 흉내 낸 View 로 대체한다.
 */
const React = require('react');
const { View } = require('react-native');

const WebView = React.forwardRef((props, ref) => {
  React.useImperativeHandle(ref, () => ({
    goBack: () => {},
    goForward: () => {},
    reload: () => {},
    stopLoading: () => {},
    injectJavaScript: () => {},
    requestFocus: () => {},
    postMessage: () => {},
    clearCache: () => {},
  }));

  return React.createElement(View, props);
});

// `__esModule` 이 없으면 babel 이 `import WebView from …` 를 이 객체 전체로 풀어, 렌더할 때 "got: object" 로 죽는다.
module.exports = { __esModule: true, WebView, default: WebView };
