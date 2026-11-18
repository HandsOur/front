/**
 * 와이어 포맷. 웹과 네이티브가 실제로 주고받는 JSON 모양.
 *
 * 스펙 5.1절의 봉투를 그대로 쓴다.
 *
 * ```json
 * { "type": "auth.state", "requestId": "optional-uuid", "payload": { } }
 * ```
 *
 * 방향이 둘인데 성격은 셋이다.
 *   웹 → 네이티브 : 요청 (requestId 있음, 답을 기다림) / 통보 (requestId 없음)
 *   네이티브 → 웹 : 응답 (같은 requestId 를 돌려줌)
 *   네이티브 → 웹 : 이벤트 (requestId 없음, 답 없음)
 *
 * 셋을 한 채널로 흘리므로, **받는 쪽은 `requestId` 유무로 응답과 이벤트를 가른다.**
 */
import { BRIDGE_VERSION } from './contract';

/** 브릿지가 실패하는 방식. 문자열 코드로 두는 이유는 구버전 앱이 보낸 값도 읽혀야 해서다. */
export const BRIDGE_ERROR_CODES = {
  /** 앱이 이 메서드를 모른다. 대개 구버전 앱. fallback 으로 내려가야 한다. */
  UNSUPPORTED_METHOD: 'UNSUPPORTED_METHOD',
  /** 웹이 기다리다 포기했다. 네이티브가 크래시했거나 답을 잃어버린 경우. */
  TIMEOUT: 'TIMEOUT',
  /** OS 권한이 거부됨. */
  PERMISSION_DENIED: 'PERMISSION_DENIED',
  /** 사용자가 취소. **실패가 아니라 정상 흐름이다** — 토스트를 띄우면 안 된다. */
  CANCELLED: 'CANCELLED',
  /** 그 외 네이티브 내부 오류. */
  INTERNAL: 'INTERNAL',
} as const;

export type BridgeErrorCode = (typeof BRIDGE_ERROR_CODES)[keyof typeof BRIDGE_ERROR_CODES];

export interface BridgeErrorPayload {
  code: BridgeErrorCode | string;
  message?: string;
}

/**
 * 한 채널에 흐르는 모든 메시지의 모양.
 *
 * `v` 는 스펙 봉투에는 없지만 붙인다 — 스펙 8절이 "웹은 모르는 메시지를 무시"하라고 하는데,
 * 와이어 포맷이 바뀌었을 때 그걸 판정할 근거가 봉투 안에 없으면 조용히 깨진다.
 * 네이티브가 `v` 를 안 보내도 동작한다(아래 파서가 없을 때를 허용한다).
 */
export interface BridgeEnvelope {
  v?: number;
  type: string;
  /** 있으면 요청/응답, 없으면 통보/이벤트 */
  requestId?: string;
  payload?: unknown;
  /** 네이티브 → 웹 응답에서만 채워진다 */
  error?: BridgeErrorPayload;
}

/** 네이티브가 보낸 것이 요청의 답인가 (아니면 일방 이벤트인가) */
export const isResponse = (message: BridgeEnvelope): boolean => typeof message.requestId === 'string';

/**
 * 네이티브가 보낸 문자열을 파싱한다.
 *
 * 남이 보낸 입력이므로 **실패를 정상 경로로 취급한다** — 던지지 않고 null 을 준다.
 * 스펙 5.3절이 요구하는 origin 제한은 네이티브(`originWhitelist`)가 담당한다.
 */
export const parseEnvelope = (raw: unknown): BridgeEnvelope | null => {
  if (typeof raw !== 'string') {
    return null;
  }

  try {
    const parsed: unknown = JSON.parse(raw);

    if (typeof parsed !== 'object' || parsed === null) {
      return null;
    }

    const message = parsed as BridgeEnvelope;

    return typeof message.type === 'string' ? message : null;
  } catch {
    return null;
  }
};

/** 웹 → 네이티브 요청과 짝이 맞는 성공 응답을 만든다. (네이티브 쪽에서 사용) */
export const makeResponse = (requestId: string, type: string, payload?: unknown): BridgeEnvelope => ({
  v: BRIDGE_VERSION,
  type,
  requestId,
  payload,
});

/** 실패 응답을 만든다. (네이티브 쪽에서 사용) */
export const makeErrorResponse = (
  requestId: string,
  type: string,
  code: BridgeErrorCode | string,
  message?: string,
): BridgeEnvelope => ({
  v: BRIDGE_VERSION,
  type,
  requestId,
  error: { code, message },
});
