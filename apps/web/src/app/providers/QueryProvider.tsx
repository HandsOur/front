'use client';

import { useState } from 'react';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

/**
 * `useState` 로 한 번만 만드는 이유 — 모듈 스코프에 두면 **서버에서 모든 요청이 캐시를 공유한다.**
 * 사용자 A 가 받은 즐겨찾기가 사용자 B 에게 보인다.
 */
const makeQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        // 웹뷰는 탭을 오갈 때마다 포커스 이벤트가 난다. 기본값이면 그때마다 다시 긁는다.
        refetchOnWindowFocus: false,
        staleTime: 60_000,
        retry: 1,
      },
    },
  });

export const QueryProvider = ({ children }: { children: React.ReactNode }) => {
  const [queryClient] = useState(makeQueryClient);

  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
};
