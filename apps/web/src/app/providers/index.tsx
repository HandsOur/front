import { BridgeProvider } from './BridgeProvider';
import { QueryProvider } from './QueryProvider';
import { SafeAreaProvider } from './SafeAreaProvider';
import { WebViewAuthProvider } from './WebViewAuthProvider';

/**
 * 전역 프로바이더 묶음.
 *
 * 순서가 중요하다 — `BridgeProvider` 가 입구를 열어야 `SafeAreaProvider` 와
 * `WebViewAuthProvider` 가 듣는 `app.init` 이벤트가 도착한다.
 *
 * `QueryProvider` 가 가장 바깥인 이유 — 그 안쪽에서 일어나는 모든 데이터 요청이
 * 인증 연결보다 늦게 시작되어야 한다.
 */
export const AppProviders = ({ children }: { children: React.ReactNode }) => (
  <QueryProvider>
    <BridgeProvider>
      <SafeAreaProvider>
        <WebViewAuthProvider>{children}</WebViewAuthProvider>
      </SafeAreaProvider>
    </BridgeProvider>
  </QueryProvider>
);
