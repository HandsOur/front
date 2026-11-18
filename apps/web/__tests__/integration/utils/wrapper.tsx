import type { ReactNode } from 'react';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

/**
 * 통합테스트용 래퍼.
 *
 * **테스트마다 새 QueryClient 를 만든다** — 공유하면 앞 테스트의 캐시가 남아
 * 네트워크를 안 타고도 통과하는 가짜 초록불이 생긴다.
 *
 * `retry: false` 가 핵심이다. 기본값(3회)이면 실패 케이스가 세 번 재시도하다
 * 타임아웃으로 죽는데, 원인이 재시도라는 걸 알아채기 어렵다.
 */
export const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: 0 },
      mutations: { retry: false },
    },
  });

  const Wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );

  return Wrapper;
};
