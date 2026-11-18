'use client';

import { useEffect } from 'react';

import { install, notify } from '@hands-our/bridge/web';

/**
 * 네이티브 → 웹 입구를 연다. 앱 전체에서 **한 번만** 마운트한다.
 *
 * 브라우저에서는 `install()` 이 리스너만 달고 아무 일도 일어나지 않는다 —
 * 화면 코드가 브릿지 유무를 신경 쓰지 않아도 되는 이유다 (스펙 7절).
 */
export const BridgeProvider = ({ children }: { children: React.ReactNode }) => {
  useEffect(() => {
    const uninstall = install();

    /**
     * 네이티브 스플래시를 내리는 신호 (스펙 6.1절).
     * **마운트 시점에 보낸다** — 데이터를 다 받은 뒤에 보내면 그만큼 스플래시가 길어진다.
     * 셸에는 상한 시간이 있어서, 늦으면 스켈레톤으로 넘어간다.
     */
    notify('app.ready');

    return uninstall;
  }, []);

  return children;
};
