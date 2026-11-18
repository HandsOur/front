/**
 * 웹 쪽 브릿지 SDK.
 *
 * **플랫폼을 아는 파일은 여기 하나다.** 스펙 7절이 요구하는 "브리지를 다루는 모듈 하나"가 이것이고,
 * 화면 코드는 `await call('auth.refresh')` / `notify('app.ready')` 만 보면 된다.
 * 앱이 호출 방식을 바꿔도 고칠 파일은 이 하나여야 한다.
 *
 * **브라우저에서는 "브리지 없음"으로 동작한다** (스펙 7절) —
 * `isWebView()` 가 false, `can()` 이 false, `notify()` 가 조용히 아무 일도 안 하고,
 * `call()` 은 `UNSUPPORTED_METHOD` 로 거부한다. 화면이 터지지 않는다.
 */
import {
  BRIDGE_EVENT_NAME,
  BRIDGE_VERSION,
  DEFAULT_TIMEOUT_MS,
  METHOD_TIMEOUT_MS,
  type AppInit,
  type BridgeMethod,
  type BridgeRequest,
  type BridgeResponse,
  type NativeEventName,
  type NativeEventPayload,
  type NotifyName,
  type NotifyPayload,
} from './contract';
import { BridgeError } from './errors';
import { BRIDGE_ERROR_CODES, isResponse, parseEnvelope, type BridgeEnvelope } from './protocol';

declare global {
  interface Window {
    ReactNativeWebView?: { postMessage: (message: string) => void };
    /** 앱이 `injectedJavaScriptBeforeContentLoaded` 로 넣는 초기 상태 (스펙 5.1절) */
    __HANDS_OUR__?: AppInit;
  }
}

interface Pending {
  resolve: (value: unknown) => void;
  reject: (error: BridgeError) => void;
  timer: ReturnType<typeof setTimeout>;
}

const pending = new Map<string, Pending>();
const listeners = new Map<string, Set<(payload: unknown) => void>>();

let sequence = 0;

/** crypto.randomUUID 는 보안 컨텍스트에서만 있다. 없어도 동작해야 하므로 카운터로 떨어진다. */
const nextRequestId = (): string => {
  sequence += 1;

  return globalThis.crypto?.randomUUID?.() ?? `b-${Date.now()}-${sequence}`;
};

/** 초기 상태는 전역이 먼저 오고, 웹뷰 재로드 시 `app.init` 이벤트로 덮인다. */
let appInit: AppInit | undefined;

const readGlobal = (): AppInit | undefined => (typeof window === 'undefined' ? undefined : window.__HANDS_OUR__);

const getInit = (): AppInit | undefined => appInit ?? readGlobal();

/** 웹뷰 판정은 UA 가 아니라 이 전역의 존재 여부로 한다. UA 는 앱 설정에 따라 바뀐다. */
export const isWebView = (): boolean => typeof window !== 'undefined' && Boolean(window.ReactNativeWebView);

export const getAppInit = (): AppInit | undefined => getInit();

/** 네이티브가 알려준 안전 영역. 브라우저에서는 0 이다 (스펙 7절). */
export const getSafeArea = (): { top: number; bottom: number } =>
  getInit()?.safeArea ?? { top: 0, bottom: 0 };

/**
 * 지금 이 앱이 그 메서드를 지원하는가.
 *
 * **새 기능은 반드시 이 뒤에 숨긴다.** 웹만 먼저 배포되면 구버전 앱에서 전부 실패한다.
 * 예: 촬영(`permission.request`)은 첫 앱 출시 버전이 모른다.
 */
export const can = (method: BridgeMethod): boolean => getInit()?.methods.includes(method) ?? false;

const post = (envelope: BridgeEnvelope): boolean => {
  if (typeof window === 'undefined' || !window.ReactNativeWebView) {
    return false;
  }

  try {
    window.ReactNativeWebView.postMessage(JSON.stringify(envelope));

    return true;
  } catch {
    return false;
  }
};

const settle = (requestId: string, apply: (p: Pending) => void) => {
  const p = pending.get(requestId);

  if (!p) {
    return;
  }

  clearTimeout(p.timer);
  pending.delete(requestId);
  apply(p);
};

/**
 * 네이티브에 일방적으로 알린다. **응답을 기다리지 않는다.**
 *
 * 브릿지가 없으면 조용히 아무 일도 안 한다 — 브라우저에서 `app.ready` 를 보내는 코드가
 * 그대로 돌아가야 하기 때문이다.
 *
 * @returns 실제로 보냈는지. 보통 무시해도 된다.
 */
export const notify = <N extends NotifyName>(type: N, payload?: NotifyPayload<N>): boolean =>
  post({ v: BRIDGE_VERSION, type, payload });

/**
 * 네이티브를 부르고 답을 기다린다.
 *
 * 요청마다 번호표(`requestId`)를 붙이고, 같은 번호표로 돌아온 응답에 Promise 를 잇는다.
 * **타임아웃이 핵심이다** — 네이티브가 크래시하거나 그 메서드를 모르면 답이 영원히 안 온다.
 * 무한 스피너는 에러보다 나쁘다.
 */
export const call = <M extends BridgeMethod>(
  method: M,
  req?: BridgeRequest<M>,
  timeoutMs: number = METHOD_TIMEOUT_MS[method] ?? DEFAULT_TIMEOUT_MS,
): Promise<BridgeResponse<M>> =>
  new Promise<BridgeResponse<M>>((resolve, reject) => {
    if (typeof window === 'undefined' || !window.ReactNativeWebView) {
      reject(new BridgeError(BRIDGE_ERROR_CODES.UNSUPPORTED_METHOD, method, '브릿지가 없는 환경입니다.'));

      return;
    }

    const requestId = nextRequestId();
    const timer = setTimeout(() => {
      settle(requestId, (p) => p.reject(new BridgeError(BRIDGE_ERROR_CODES.TIMEOUT, method)));
    }, timeoutMs);

    pending.set(requestId, { resolve: resolve as (value: unknown) => void, reject, timer });

    // post 가 실패하면 pending 이 타임아웃까지 남는다. 즉시 정리한다.
    if (!post({ v: BRIDGE_VERSION, type: method, requestId, payload: req })) {
      settle(requestId, (p) => p.reject(new BridgeError(BRIDGE_ERROR_CODES.INTERNAL, method, 'postMessage 실패')));
    }
  });

/** 네이티브 이벤트를 구독한다. @returns 해제 함수 */
export const on = <E extends NativeEventName>(event: E, handler: (payload: NativeEventPayload<E>) => void) => {
  const set = listeners.get(event) ?? new Set<(payload: unknown) => void>();
  const wrapped = handler as (payload: unknown) => void;

  set.add(wrapped);
  listeners.set(event, set);

  return () => {
    set.delete(wrapped);
  };
};

/**
 * 네이티브가 보낸 것을 처리한다.
 *
 * `detail` 이 객체일 수도 문자열일 수도 있다 — 네이티브가 `injectJavaScript` 로
 * 문자열을 넘기는 구현과 객체를 넘기는 구현이 둘 다 가능해서, 양쪽을 받는다.
 */
const handleMessage = (detail: unknown) => {
  const message = typeof detail === 'string' ? parseEnvelope(detail) : parseEnvelope(JSON.stringify(detail));

  if (!message) {
    return;
  }

  if (isResponse(message)) {
    settle(message.requestId as string, (p) => {
      if (message.error) {
        p.reject(new BridgeError(message.error.code, message.type, message.error.message));

        return;
      }

      p.resolve(message.payload);
    });

    return;
  }

  // 초기 상태는 재로드 시 이벤트로 다시 온다 (스펙 5.3절 — 토큰을 저장하지 않으므로)
  if (message.type === 'app.init') {
    appInit = message.payload as AppInit;
  }

  // 스펙 8절: 모르는 메시지는 무시한다. 구독자가 없으면 아무 일도 일어나지 않는다.
  listeners.get(message.type)?.forEach((handler) => handler(message.payload));
};

/**
 * 네이티브 → 웹의 입구를 연다. 앱 부팅 시 한 번만 호출한다.
 *
 * 스펙 5.1절대로 `hands-our:bridge` CustomEvent 를 듣는다.
 * 전역 함수를 쓰지 않는 이유 — 함수 이름은 한 번에 하나만 살 수 있어서 나중에
 * 다른 코드가 덮으면 조용히 끊긴다. 이벤트는 여러 구독자가 공존한다.
 *
 * @returns 해제 함수
 */
export const install = () => {
  if (typeof window === 'undefined') {
    return () => {};
  }

  appInit = readGlobal();

  const onBridgeEvent = (event: Event) => handleMessage((event as CustomEvent<unknown>).detail);

  window.addEventListener(BRIDGE_EVENT_NAME, onBridgeEvent);

  return () => {
    window.removeEventListener(BRIDGE_EVENT_NAME, onBridgeEvent);
  };
};

/** 테스트용 — 모듈 스코프에 남은 대기/구독/초기상태를 비운다. */
export const __resetForTest = () => {
  pending.forEach((p) => clearTimeout(p.timer));
  pending.clear();
  listeners.clear();
  appInit = undefined;
};
