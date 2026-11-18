import { setupServer } from 'msw/node';

import { signHandlers } from './handlers/sign.handlers';

/**
 * 테스트 전용 서버. 브라우저 worker(`setupWorker`)는 두지 않는다 —
 * MSW 를 개발 서버에서까지 띄우면 "되는데 왜 안 되지"의 원인이 하나 늘어난다.
 */
export const server = setupServer(...signHandlers);
