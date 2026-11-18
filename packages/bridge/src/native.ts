/**
 * 네이티브(RN) 쪽 브릿지 헬퍼.
 *
 * **WebView 에 직접 의존하지 않는다** — `injectJavaScript` 를 콜백으로 받는다.
 * 그래야 이 패키지가 react-native 를 dependency 로 끌지 않고, 테스트도 쉽다.
 */
import {
  BRIDGE_EVENT_NAME,
  BRIDGE_VERSION,
  type AppInit,
  type BridgeMethod,
  type NativeEventName,
  type NativeEventPayload,
  type NotifyName,
} from './contract';
import {
  BRIDGE_ERROR_CODES,
  makeErrorResponse,
  makeResponse,
  type BridgeEnvelope,
  type BridgeErrorCode,
} from './protocol';

/**
 * 이 앱 빌드가 실제로 처리하는 요청 메서드.
 *
 * 웹은 이 목록을 보고 새 기능을 쓸지 fallback 으로 갈지 정한다(`can()`).
 * **핸들러를 구현하기 전에 여기 먼저 넣으면 안 된다** — 웹이 지원한다고 믿고 부르다 타임아웃 난다.
 *
 * 첫 앱 출시에는 인증 도입 여부가 미정(open-questions A-3)이고 촬영은 다음 버전이라
 * 비어 있는 것이 정상이다. 구현하면서 한 줄씩 늘린다.
 */
export const SUPPORTED_METHODS: readonly BridgeMethod[] = [];

/** 웹이 일방적으로 알려오는 것. 응답을 보내지 않는다. */
export type NotifyHandlers = {
  [N in NotifyName]?: (payload: unknown) => void;
};

/** 요청 처리기. 값을 돌려주면 성공 응답, 던지면 실패 응답이 나간다. */
export type RequestHandlers = {
  [M in BridgeMethod]?: (req: unknown) => Promise<unknown> | unknown;
};

/** 핸들러에서 특정 실패 코드를 내보내고 싶을 때 던진다. */
export class NativeBridgeError extends Error {
  readonly code: BridgeErrorCode;

  constructor(code: BridgeErrorCode, message?: string) {
    super(message ?? code);
    this.name = 'NativeBridgeError';
    this.code = code;
  }
}

/**
 * 웹으로 보낼 주입 스크립트를 만든다.
 *
 * `JSON.stringify` 를 **두 번** 쓴다 — 바깥쪽이 JS 문자열 리터럴로 안전하게 이스케이프해 준다.
 * (따옴표·개행이 든 메시지가 스크립트 자체를 깨뜨리는 걸 막는다)
 * 끝의 `true;` 는 iOS 에서 injectJavaScript 의 반환값 경고를 없앤다.
 */
const toScript = (envelope: BridgeEnvelope): string =>
  `window.dispatchEvent(new CustomEvent(${JSON.stringify(BRIDGE_EVENT_NAME)},` +
  ` { detail: ${JSON.stringify(JSON.stringify(envelope))} })); true;`;

const parseWebMessage = (raw: string): BridgeEnvelope | null => {
  try {
    const parsed: unknown = JSON.parse(raw);

    if (typeof parsed !== 'object' || parsed === null) {
      return null;
    }

    const envelope = parsed as BridgeEnvelope;

    return typeof envelope.type === 'string' ? envelope : null;
  } catch {
    return null;
  }
};

/**
 * 웹이 보낸 메시지 하나를 처리한다.
 *
 * 브릿지 봉투가 아닌 문자열은 **처리하지 않고 false** 를 준다. 호출부가 그때 다른 경로로 넘기면 된다.
 * `requestId` 가 있으면 요청(응답을 보낸다), 없으면 통보(응답 없음)로 가른다.
 *
 * @returns 이 메시지를 브릿지가 소비했는지
 */
export const handleWebMessage = (
  raw: string,
  handlers: { request?: RequestHandlers; notify?: NotifyHandlers },
  injectJavaScript: (script: string) => void,
): boolean => {
  const envelope = parseWebMessage(raw);

  if (!envelope) {
    return false;
  }

  const { type, requestId, payload } = envelope;

  // ── 통보: 답을 보내지 않는다 ───────────────────────────────
  if (typeof requestId !== 'string') {
    const notifyHandler = handlers.notify?.[type as NotifyName];

    if (!notifyHandler) {
      // 스펙 8절: 모르는 메시지는 무시한다. 소비한 것으로 본다 — 봉투는 우리 것이었다.
      return true;
    }

    notifyHandler(payload);

    return true;
  }

  // ── 요청: 반드시 답을 보낸다 ───────────────────────────────
  const requestHandler = handlers.request?.[type as BridgeMethod];

  if (!requestHandler) {
    injectJavaScript(toScript(makeErrorResponse(requestId, type, BRIDGE_ERROR_CODES.UNSUPPORTED_METHOD, type)));

    return true;
  }

  // 동기 핸들러가 던지는 것까지 잡으려면 Promise 로 감싸야 한다.
  Promise.resolve()
    .then(() => requestHandler(payload))
    .then((res) => injectJavaScript(toScript(makeResponse(requestId, type, res))))
    .catch((error: unknown) => {
      const code = error instanceof NativeBridgeError ? error.code : BRIDGE_ERROR_CODES.INTERNAL;

      injectJavaScript(toScript(makeErrorResponse(requestId, type, code, (error as Error)?.message)));
    });

  return true;
};

/** 네이티브 → 웹 일방 통보. */
export const emitEvent = <E extends NativeEventName>(
  event: E,
  payload: NativeEventPayload<E>,
  injectJavaScript: (script: string) => void,
) => {
  injectJavaScript(toScript({ v: BRIDGE_VERSION, type: event, payload }));
};

/**
 * 콘텐츠 로드 **전에** 주입할 스크립트를 만든다 (`injectedJavaScriptBeforeContentLoaded`).
 *
 * 웹의 첫 렌더부터 `can()` · 안전 영역 · 인증 상태가 동작하려면 이 시점이어야 한다.
 * 로드 후에 넣으면 첫 화면이 "브리지 없음"으로 한 번 그려졌다가 바뀐다.
 */
export const buildAppInitScript = (init: AppInit): string =>
  `window.__HANDS_OUR__ = ${JSON.stringify(init)}; true;`;
