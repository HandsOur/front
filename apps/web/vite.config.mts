import { fileURLToPath } from 'node:url';

import { tanstackStart } from '@tanstack/react-start/plugin/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

/**
 * **SPA 모드**다 (2026-12-08 결정). 서버 없이 정적 파일로 빌드해 정적 호스팅에 올린다.
 * 웹에 남는 건 웹뷰로 띄울 페이지뿐이고, 렌더링은 클라이언트가 맡는다.
 * SSR 이 필요한 페이지가 생기면 그 라우트만 selective SSR(`ssr: true`)로 켠다.
 *
 * `srcDirectory: 'app'` 인 이유 — 라우트 · 라우터를 `src/` **밖**에 둬서
 * FSD 린트(eslint-plugin-boundaries, `src/**`) 범위와 겹치지 않게 한다.
 * 화면 조립은 여전히 `src/` 의 FSD 레이어가 한다.
 */
export default defineConfig({
  // 앱의 `WEB_BASE_URL`(apps/mobile/src/shared/config/env.ts) 이 개발 중 3000 을 본다.
  server: { port: 3000 },
  resolve: {
    // `vite-tsconfig-paths` 를 쓰지 않는 이유는 vitest.config.mts 주석과 같다 (TS 6 peer 불일치).
    // `tsconfig.json` 의 `paths` 를 고치면 여기도 같이 고친다.
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  optimizeDeps: {
    /**
     * 프리셋은 CommonJS 다 (tailwind 설정과 RN 쪽이 `require` 로 읽는다 — ESM 으로 못 바꾼다).
     * Vite 는 워크스페이스 패키지를 dev 에서 사전 번들하지 않아서, 그대로 두면 브라우저가
     * `module.exports` 를 받고 named import(`tokenKeys`, `palette`)가 깨진다. 빌드는 통과하므로 dev 에서만 드러난다.
     */
    include: ['@hands-our/config/tailwind-preset'],
  },
  plugins: [
    tanstackStart({
      srcDirectory: 'app',
      spa: { enabled: true },
    }),
    // Start 플러그인 뒤에 와야 한다.
    react(),
  ],
});
