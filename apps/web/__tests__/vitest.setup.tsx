import { afterAll, afterEach, beforeAll } from 'vitest';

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
