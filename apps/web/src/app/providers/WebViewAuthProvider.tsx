'use client';

import { useEffect, useState } from 'react';

import type { AuthState } from '@hands-our/bridge';
import { call, getAppInit, isWebView, notify, on } from '@hands-our/bridge/web';

import { setAccessTokenProvider } from '@/shared/api/accessTokenProvider';
import { registerSessionRefresh } from '@/shared/lib/auth/sessionRefresh';

/**
 * 앱 웹뷰 안에서 쓰는 토큰을 브릿지에 연결한다.
 *
 * **토큰의 주인은 앱이다**(스펙 5.3절). 웹은 받아서 `Authorization` 헤더에 쓰기만 하고,
 * 저장하지 않는다 — URL 에도, localStorage 에도 넣지 않는다. 웹뷰가 다시 로드되면
 * `app.init` 으로 다시 받는다.
 */

/** 현재 토큰. 모듈 스코프에 두는 이유는 아래 "타이밍" 참고. */
let accessToken: string | null = null;

const readToken = (state: AuthState | undefined): string | null =>
  state?.status === 'signedIn' ? state.accessToken : null;

/**
 * ## 타이밍 — 여기가 이 파일에서 가장 깨지기 쉬운 지점이다
 *
 * 화면의 첫 데이터 요청은 **React 이펙트 안에서** 나간다. 토큰 등록도 이펙트에서 하면
 * 둘의 순서가 보장되지 않아, 첫 요청만 토큰 없이 나가 401 을 받는 일이 생긴다.
 * (onsquad 가 실제로 밟았고, 거기선 "첫 화면이 빈 채로 남는다"로 나타났다.)
 *
 * 핸즈아워는 앱이 `injectedJavaScriptBeforeContentLoaded` 로 `window.__HANDS_OUR__` 를
 * **콘텐츠 로드 전에** 넣어주므로, 토큰이 이미 동기적으로 거기 있다.
 * 그래서 이 모듈이 평가되는 시점 — 어떤 이펙트보다 먼저 — 에 등록해 버린다.
 *
 * 공급 함수가 `accessToken` 을 **매번 새로 읽는다**는 점도 중요하다. 스냅샷을 넘기면
 * 갱신 후에도 옛 토큰이 계속 나간다.
 */
if (typeof window !== 'undefined') {
  accessToken = readToken(getAppInit()?.auth);
  setAccessTokenProvider(() => accessToken);
}

export const WebViewAuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [, forceRender] = useState(0);

  useEffect(() => {
    if (!isWebView()) {
      // 브라우저다. 토큰 출처는 웹 자체 로그인이 맡는다 (소셜 로그인 확정 후 연결).
      return;
    }

    const apply = (state: AuthState) => {
      accessToken = readToken(state);
      // 로그인/로그아웃으로 화면이 달라져야 하므로 다시 그린다.
      forceRender((n) => n + 1);
    };

    /**
     * 만료 시 갱신 방법을 등록한다. 갱신의 주인도 앱이다 —
     * 웹은 "다시 줘" 라고만 하고, 리프레시 토큰을 보지 못한다.
     */
    registerSessionRefresh(async () => {
      const state = await call('auth.refresh');

      apply(state);
    });

    // 웹뷰 재로드·로그인·로그아웃으로 상태가 바뀌면 앱이 알려준다.
    const offState = on('auth.state', apply);
    const offInit = on('app.init', (init) => apply(init.auth));

    return () => {
      offState();
      offInit();
      registerSessionRefresh(null);
    };
  }, []);

  return children;
};

/**
 * 로그아웃. **실제 토큰 삭제는 앱이 한다** — 웹은 알리기만 한다.
 *
 * 브라우저에서는 브릿지가 없어 `notify` 가 조용히 아무 일도 안 하므로,
 * 화면 코드가 환경을 구분하지 않아도 된다.
 */
export const requestSignOut = () => {
  accessToken = null;
  notify('auth.signOut');
};

/**
 * 인증이 필요한 동작을 사용자가 시도했다. 앱이 로그인 흐름을 띄운다.
 *
 * **앱이 이 메서드를 지원할 때만 부른다.** 소셜 로그인이 아직 안 붙었으므로
 * 지금은 `can('auth.request')` 가 false 이고, 호출부는 폴백(안내 문구)으로 가야 한다.
 */
export const requestSignIn = (reason: string, returnTo: string) => call('auth.request', { reason, returnTo });
