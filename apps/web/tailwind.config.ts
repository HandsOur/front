import type { Config } from 'tailwindcss';

// 토큰 원본은 워크스페이스 프리셋 하나다. 여기에 색 값을 적지 않는다.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const preset = require('@hands-our/config/tailwind-preset');

const config = {
  presets: [preset],
  content: ['./app/**/*.{ts,tsx}', './src/**/*.{ts,tsx}'],
  theme: {
    /**
     * 화면 폭 기준은 **모바일 세로 1차** (스펙 8절: 360~430px).
     * Figma 화면 16개가 전부 390x844 다.
     */
    extend: {
      screens: {
        S2: { max: '320px' },
        SE: { min: '321px', max: '400px' },
        mobile: { min: '401px', max: '560px' },
        tablet: { min: '561px', max: '720px' },
        PC: { min: '721px' },
      },
      /**
       * shadcn/ui 가 쓰는 의미 변수. 값은 `src/app/styles/globals.css` 의
       * CSS 변수가 들고 있고, 그 변수는 위 프리셋의 토큰을 가리킨다.
       * 프리셋에 직접 넣지 않는 이유 — NativeWind 는 `hsl(var(--x))` 를 못 읽는다.
       */
      colors: {
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      /** 네이티브가 알려준 안전 영역. 임베드 모드에서 여백으로 쓴다 (스펙 7절) */
      spacing: {
        'safe-top': 'var(--safe-area-top, 0px)',
        'safe-bottom': 'var(--safe-area-bottom, 0px)',
      },
    },
  },
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  plugins: [require('tailwindcss-animate')],
} satisfies Config;

export default config;
