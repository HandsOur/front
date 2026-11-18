'use client';

import { useEffect } from 'react';

import { getSafeArea, on } from '@hands-our/bridge/web';

/**
 * 네이티브가 알려준 안전 영역을 CSS 변수로 옮긴다 (스펙 7절).
 *
 * Tailwind 의 `pt-safe-top` / `pb-safe-bottom` 이 이 변수를 읽는다.
 * 브라우저에서는 0 이라 아무 여백도 생기지 않는다.
 */
const applySafeArea = ({ top, bottom }: { top: number; bottom: number }) => {
  const style = document.documentElement.style;

  style.setProperty('--safe-area-top', `${top}px`);
  style.setProperty('--safe-area-bottom', `${bottom}px`);
};

export const SafeAreaProvider = ({ children }: { children: React.ReactNode }) => {
  useEffect(() => {
    applySafeArea(getSafeArea());

    // 웹뷰가 다시 로드되면 초기 상태가 이벤트로 다시 온다.
    return on('app.init', (init) => applySafeArea(init.safeArea));
  }, []);

  return children;
};
