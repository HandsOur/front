/**
 * 웹 ↔ 네이티브 계약.
 *
 * 원본: `hands-our-spec/docs/webview-strategy.md` 5절.
 *
 * ## 이 파일을 고치기 전에 읽을 것
 *
 * 브릿지는 우리가 만든 라이브러리가 아니라 **공개 API** 다.
 * 웹은 배포하면 모두가 최신이지만, 앱은 사용자가 업데이트를 눌러야 최신이다.
 * 그래서 현장에는 항상 "최신 웹 + 1년 전 앱" 조합이 존재한다.
 *
 * 규칙 — **추가만 한다. 삭제하지 않는다. 시그니처를 바꾸지 않는다.**
 * 모양을 바꿔야 하면 `media.record.v2` 처럼 새 메서드를 추가하고 옛 것은 남긴다.
 * 이걸 어기면 스토어에 깔린 앱에서 조용히 깨지고, 우리는 그 앱을 고칠 수 없다.
 * (스펙 8절 "웹 배포와 앱 버전 불일치" 와 같은 이야기다.)
 */

/** 계약 버전. 필드/메서드를 추가할 때가 아니라, 와이어 포맷 자체가 바뀔 때만 올린다. */
export const BRIDGE_VERSION = 1;

/** 네이티브 하단 탭. 스펙 4.1절 — 탭 바는 네이티브가 그린다. */
export type TabName = 'dictionary' | 'favorites' | 'learn';

/** 인증 상태. `app.init.auth` 와 `auth.state` 가 같은 모양을 쓴다 (스펙 5.3절). */
export type AuthState =
  | { status: 'signedOut' }
  | {
      status: 'signedIn';
      /** 수명 짧은 토큰. **장기 토큰은 절대 웹으로 넘기지 않는다.** */
      accessToken: string;
      /** epoch ms */
      expiresAt: number;
      user?: { id: string; nickname?: string };
    };

/**
 * 앱이 콘텐츠 로드 전에 `window.__HANDS_OUR__` 로 주입하는 초기 상태.
 * 일반 브라우저에서는 `undefined` 다.
 *
 * `methods` 를 `string[]` 으로 둔 것은 의도적이다 — 구버전 앱이 보내는 값은
 * 우리가 지금 아는 목록과 다를 수 있는 **런타임 데이터**다.
 */
export interface AppInit {
  bridgeVersion: number;
  platform: 'ios' | 'android';
  appVersion: string;
  /** 네이티브가 알려주는 안전 영역. 웹은 이 값으로 여백을 준다 (스펙 7절) */
  safeArea: { top: number; bottom: number };
  auth: AuthState;
  /** 이 앱이 실제로 지원하는 메서드. `can()` 의 판정 근거다. */
  methods: readonly string[];
  /** 지금 열린 탭. 임베드 모드에서 어떤 탭 안인지 알아야 할 때 쓴다. */
  tab?: TabName;
}

/**
 * 웹이 네이티브에 요청하고 **답을 기다리는** 것.
 *
 * 여기 선언되어 있다고 앱이 지원한다는 뜻은 아니다.
 * 실제 지원 여부는 앱이 주입한 {@link AppInit.methods} 로 판정한다(`can()`).
 */
export interface BridgeRequestMap {
  // ── 인증 (스펙 5.3절 · 도입 여부는 open-questions A-3) ──────
  /**
   * 인증이 필요한 동작을 사용자가 시도했다. 앱이 로그인 흐름을 띄운다.
   * **웹뷰 안에서 로그인 폼을 그리지 않는다** — 소셜 로그인이 웹뷰에서 차단되기 때문이다.
   */
  'auth.request': { req: { reason: string; returnTo: string }; res: AuthState };
  /** 토큰 만료·401 응답 시 갱신. 갱신의 주인은 앱이다. */
  'auth.refresh': { req: void; res: AuthState };

  // ── 다음 버전: 따라하기 (스펙 4.2절) ────────────────────────
  /**
   * OS 권한 다이얼로그는 네이티브만 띄울 수 있다. 촬영 전에 웹이 이걸 부른다.
   * 첫 앱 출시에는 앱이 이 메서드를 모른다 — **반드시 `can()` 뒤에 숨긴다.**
   */
  'permission.request': { req: { kind: 'camera' }; res: { granted: boolean } };
}

/**
 * 웹이 네이티브에 **일방적으로 알리는** 것. 응답이 없다.
 *
 * 응답을 기다리지 않으므로 타임아웃도 없다. 답이 필요하면 {@link BridgeRequestMap} 에 둔다.
 */
export interface BridgeNotifyMap {
  /** 그릴 것을 다 받았다. 네이티브가 스플래시를 내리는 신호 (스펙 6.1절) */
  'app.ready': void;
  /** 시스템 브라우저로 열어달라. 웹뷰 안에 갇히지 않게 한다. */
  'link.openExternal': { url: string };
  /** 즐겨찾기가 바뀌었다. 네이티브가 다른 탭 웹뷰에 갱신 신호를 전달한다. */
  'favorites.changed': { signId: string; favorited: boolean };
  /** Android 하드웨어 뒤로 가기 처리용. 웹 라우팅 상태를 통지한다. */
  'nav.canGoBack': { canGoBack: boolean };
  /** 웹의 로그아웃 버튼. 실제 토큰 삭제는 앱이 한다. */
  'auth.signOut': void;
}

/** 네이티브가 웹에 일방적으로 알리는 것. 응답이 없다. */
export interface NativeEventMap {
  /**
   * 초기 상태. 보통 `window.__HANDS_OUR__` 로 먼저 들어오지만,
   * 웹뷰가 다시 로드되면 이 이벤트로 다시 온다 (스펙 5.3절 — 토큰을 저장하지 않기 때문).
   */
  'app.init': AppInit;
  /** 탭이 다시 활성화됐다. 웹은 즐겨찾기 등 데이터를 다시 불러온다. */
  'tab.focused': { tab: TabName };
  /** 로그인 상태가 바뀌었다. `auth.request` / `auth.refresh` 의 응답도 이 모양이다. */
  'auth.state': AuthState;
}

export type BridgeMethod = keyof BridgeRequestMap;
export type BridgeRequest<M extends BridgeMethod> = BridgeRequestMap[M]['req'];
export type BridgeResponse<M extends BridgeMethod> = BridgeRequestMap[M]['res'];

export type NotifyName = keyof BridgeNotifyMap;
export type NotifyPayload<N extends NotifyName> = BridgeNotifyMap[N];

export type NativeEventName = keyof NativeEventMap;
export type NativeEventPayload<E extends NativeEventName> = NativeEventMap[E];

/** 응답을 기다리는 기본 한계. 답이 영영 안 오면 무한 스피너가 된다. */
export const DEFAULT_TIMEOUT_MS = 3_000;

/**
 * 기본값으로는 부족한 메서드.
 * 권한 다이얼로그나 로그인 흐름은 **사용자가 화면을 보고 있는 시간**이라
 * 초 단위로 예측할 수 없다.
 */
export const METHOD_TIMEOUT_MS: Partial<Record<BridgeMethod, number>> = {
  'auth.request': 180_000,
  'auth.refresh': 15_000,
  'permission.request': 60_000,
};

/** 네이티브 → 웹 이벤트가 흐르는 DOM 이벤트 이름 (스펙 5.1절) */
export const BRIDGE_EVENT_NAME = 'hands-our:bridge';
