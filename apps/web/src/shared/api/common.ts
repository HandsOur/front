import { getAccessToken } from '@/shared/api/accessTokenProvider';
import { isTokenExpiredError } from '@/shared/lib/auth/isTokenExpiredError';
import { refreshSession } from '@/shared/lib/auth/sessionRefresh';

/**
 * HTTP 클라이언트.
 *
 * 백엔드가 **HTTP 상태코드를 지키므로** 성공/실패 판정은 `response.ok` 하나로 끝난다.
 * 응답 봉투를 벗겨 `success` 를 다시 보는 레이어를 두지 않는다.
 *
 * 앱 웹뷰도 **백엔드를 직접 호출한다**(BFF 를 거치지 않는다).
 * 토큰은 `accessTokenProvider` 가 공급하고, 그게 브릿지에서 왔는지 브라우저
 * 로그인에서 왔는지 이 파일은 모른다.
 */

/** 서버가 보낸 실패 정보. 모양이 확정되기 전까지 전부 선택적으로 둔다. */
export interface ApiErrorBody {
  message?: string;
  code?: string;
}

/**
 * 요청 실패. **`status` 로 분기한다** — 메시지 문자열로 분기하지 말 것.
 */
export class ApiError extends Error {
  readonly status: number;
  readonly code?: string;

  constructor(status: number, message: string, code?: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? '/api';

/** 네트워크가 영영 안 돌아오면 무한 스피너가 된다. 15초에서 끊는다. */
const TIMEOUT_MS = 15_000;

interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  /** false 면 Authorization 헤더를 붙이지 않는다 (공개 API) */
  withAuth?: boolean;
  /**
   * 만료로 한 번 갱신한 뒤의 재시도인지.
   * **내부 전용이다.** 이게 없으면 갱신 → 또 401 → 갱신 … 으로 무한히 돈다.
   */
  isRetry?: boolean;
}

const parseBody = async (response: Response): Promise<unknown> => {
  if (response.status === 204) {
    return undefined;
  }

  const text = await response.text();

  if (!text) {
    return undefined;
  }

  try {
    return JSON.parse(text);
  } catch {
    // JSON 이 아닌 본문(프록시 오류 페이지 등). 던지지 않고 문자열 그대로 올린다.
    return text;
  }
};

const request = async <T>(path: string, { withAuth = true, isRetry = false, body, ...init }: RequestOptions = {}) => {
  const headers = new Headers(init.headers);

  if (body !== undefined && !(body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  if (withAuth) {
    const token = getAccessToken();

    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
  }

  const response = await fetch(`${BASE_URL}${path}`, {
    ...init,
    headers,
    body: body instanceof FormData ? body : body === undefined ? undefined : JSON.stringify(body),
    signal: init.signal ?? AbortSignal.timeout(TIMEOUT_MS),
  });

  if (response.ok) {
    return (await parseBody(response)) as T;
  }

  /**
   * 만료면 **한 번만** 갱신하고 원요청을 다시 보낸다.
   *
   * `isRetry` 가 그 "한 번"을 강제한다. 갱신 방법이 등록돼 있지 않으면
   * (`refreshSession` 이 false) 재시도하지 않고 만료를 그대로 위로 올린다 —
   * 비로그인 브라우저에서 무의미한 루프를 도는 걸 막는다.
   */
  if (isTokenExpiredError(response.status) && withAuth && !isRetry) {
    const refreshed = await refreshSession();

    if (refreshed) {
      return request<T>(path, { ...init, body, withAuth, isRetry: true });
    }
  }

  const errorBody = (await parseBody(response)) as ApiErrorBody | string | undefined;
  const message =
    (typeof errorBody === 'object' && errorBody?.message) ||
    (typeof errorBody === 'string' && errorBody) ||
    `요청에 실패했어요. (${response.status})`;

  throw new ApiError(response.status, message, typeof errorBody === 'object' ? errorBody?.code : undefined);
};

const makeClient = (withAuth: boolean) => ({
  get: <T>(path: string, init?: RequestOptions) => request<T>(path, { ...init, withAuth, method: 'GET' }),
  post: <T>(path: string, body?: unknown, init?: RequestOptions) =>
    request<T>(path, { ...init, withAuth, method: 'POST', body }),
  put: <T>(path: string, body?: unknown, init?: RequestOptions) =>
    request<T>(path, { ...init, withAuth, method: 'PUT', body }),
  patch: <T>(path: string, body?: unknown, init?: RequestOptions) =>
    request<T>(path, { ...init, withAuth, method: 'PATCH', body }),
  delete: <T>(path: string, init?: RequestOptions) => request<T>(path, { ...init, withAuth, method: 'DELETE' }),
});

/** 인증이 필요한 호출. 토큰이 있으면 붙는다. */
export const apiFetch = makeClient(true);

/**
 * 인증 없이 나가는 호출.
 *
 * **토큰 갱신 자체는 반드시 이걸로 부른다** — 만료된 토큰을 달고 갱신을 요청하면
 * 그 요청이 또 401 이 되어 갱신을 부르는 재귀에 빠진다.
 */
export const publicApiFetch = makeClient(false);
