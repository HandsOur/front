import { fileURLToPath } from 'node:url';

import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

/**
 * 축이 **하나**다. 디렉토리가 레벨을 정하고, 환경은 전부 jsdom 으로 고정한다.
 * node/jsdom 프로젝트 분리도, `.dom.` 같은 환경 접미사도 두지 않는다.
 *
 * 별칭을 `vite-tsconfig-paths` 로 읽지 않고 직접 적는 이유 —
 * 그 패키지가 끌고 오는 `tsconfck` 가 `typescript@^5` 를 요구해서
 * TypeScript 6 과 peer 가 안 맞는다. 별칭은 한 줄이라 직접 두는 쪽이 싸다.
 * `tsconfig.json` 의 `paths` 를 고치면 **여기도 같이 고쳐야 한다.**
 */
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  test: {
    environment: 'jsdom',
    globals: false, // describe/it/expect 를 vitest 에서 import 한다
    setupFiles: ['./__tests__/vitest.setup.tsx'],
    include: ['__tests__/{unit,integration}/**/*.{test,spec}.{ts,tsx}', 'src/**/*.{test,spec}.{ts,tsx}'],
    exclude: ['**/node_modules/**', '__tests__/e2e/**'],
    // 인증 호출의 base 가 되는 origin. MSW 핸들러 URL 이 이 값을 기준으로 절대경로다.
    environmentOptions: { jsdom: { url: 'http://localhost' } },
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/**/*.d.ts', 'src/**/index.ts'],
    },
  },
});
