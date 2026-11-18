import { afterAll, afterEach, beforeAll, vi } from 'vitest';

import { server } from './setup/msw/server';

/**
 * MSW 생명주기는 **여기서만** 부른다.
 * 테스트 파일에서 또 부르면 다른 파일의 핸들러까지 걷어내 순서 의존이 생긴다.
 *
 * `onUnhandledRequest: 'error'` 인 이유 — 'warn' 이면 URL 오타가 경고만 남기고
 * 테스트는 통과한다. 핸들러가 안 물린 걸 **실패로 알려야** 한다.
 */
beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

/**
 * `next/navigation` — 라우터는 앱 런타임이 주입하므로 테스트에는 없다.
 * 여기서 한 번 mock 해 두고, 호출을 단언해야 하는 테스트만 자기 파일에서 덮는다.
 */
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn(), refresh: vi.fn() }),
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(),
  redirect: vi.fn(),
  notFound: vi.fn(),
}));

/** `next/link` 는 테스트에서 평범한 앵커면 충분하다. */
vi.mock('next/link', () => ({
  default: ({ children, href, ...props }: { children: React.ReactNode; href: string }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));
