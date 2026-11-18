/**
 * 토큰이 **어디서 오는지**를 화면 코드로부터 감춘다.
 *
 * 스펙(webview-strategy 5.3절)이 요구하는 추상화다 —
 * "앱 안에서는 브리지가 준 토큰, 브라우저에서는 웹 자체 로그인을 쓴다.
 *  화면 코드는 둘을 구분하지 않는다."
 *
 * 그래서 `apiFetch` 는 이 함수만 부르고, 누가 등록했는지는 모른다.
 * 등록하는 쪽은 환경마다 하나씩이다.
 *
 * | 환경 | 등록하는 곳 | 토큰 출처 |
 * | --- | --- | --- |
 * | 앱 웹뷰 | `app/providers/WebViewAuthProvider` | 브릿지 `app.init.auth` → `auth.refresh` |
 * | 브라우저 | (아직 없음) | 웹 자체 로그인. 소셜 로그인 확정 후 붙는다 |
 *
 * 등록이 없으면 `null` 이고, 그건 **비로그인 상태와 같게** 취급한다 —
 * 공개 API 는 그대로 돌고, 인증이 필요한 호출만 백엔드가 거절한다.
 */
type TokenProvider = () => string | null;

let provider: TokenProvider | null = null;

export const setAccessTokenProvider = (fn: TokenProvider | null) => {
  provider = fn;
};

export const getAccessToken = (): string | null => provider?.() ?? null;

/** 테스트용 */
export const __resetAccessTokenProviderForTest = () => {
  provider = null;
};
