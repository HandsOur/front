/**
 * 토큰 갱신을 **동시에 한 번만** 돌린다 (single-flight).
 *
 * 화면 하나가 쿼리 다섯 개를 동시에 쏘면 만료 응답도 다섯 개가 온다.
 * 각자 갱신을 부르면 **갱신 요청이 다섯 번** 나간다 — 백엔드가 리프레시 토큰을
 * 쓰는 즉시 무효화하는(strict rotation) 정책이면 첫 번째만 성공하고 나머지 넷은
 * "리프레시 토큰을 찾을 수 없습니다" 로 떨어져, **멀쩡한 세션이 로그아웃된다.**
 * (onsquad 에서 실제로 밟은 경로다.)
 *
 * 갱신 **방법**은 환경마다 다르다 — 브라우저는 자체 로그인 세션, 앱 웹뷰는
 * 브릿지의 `auth.refresh`. 그래서 여기서는 방법을 모르고, 각 환경이 등록한다.
 */
type RefreshFn = () => Promise<void>;

let refresh: RefreshFn | null = null;
let inFlight: Promise<void> | null = null;

/** 환경이 자기 갱신 방법을 등록한다. 앱 부팅 시 한 번. */
export const registerSessionRefresh = (fn: RefreshFn | null) => {
  refresh = fn;
};

/**
 * 갱신을 요청한다. 이미 돌고 있으면 **그 약속에 올라탄다.**
 *
 * @returns 갱신이 실제로 일어났는지. 등록된 방법이 없으면 false — 호출부는
 *          재시도하지 말고 만료를 그대로 위로 올려야 한다.
 */
export const refreshSession = async (): Promise<boolean> => {
  if (!refresh) {
    return false;
  }

  if (!inFlight) {
    inFlight = refresh().finally(() => {
      inFlight = null;
    });
  }

  try {
    await inFlight;

    return true;
  } catch {
    return false;
  }
};

/** 테스트용 — 등록과 진행 중인 갱신을 비운다. */
export const __resetSessionRefreshForTest = () => {
  refresh = null;
  inFlight = null;
};
