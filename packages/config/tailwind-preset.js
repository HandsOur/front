/**
 * 핸즈아워 디자인 토큰 — Tailwind CSS(웹) / NativeWind(RN) 공용 프리셋
 *
 * 원본: `hands-our-spec/docs/design-tokens.md` + `docs/tokens/tailwind-preset.js`
 * 쓰는 곳: `apps/web/tailwind.config.ts`, `apps/mobile/tailwind.config.js` 의 `presets`
 *
 * ## 스펙 문서와 의도적으로 다른 것 (두 가지)
 *
 * 1. **글자 크기에 `clamp()` 를 쓰지 않는다.** 스펙 1.1절은 웹에 `clamp(min, vw, max)` 를,
 *    네이티브에 px 를 쓰라고 한다. 그런데 Figma 화면 16개가 전부 **390x844 고정 모바일**로
 *    그려져 있어서, 웹에만 vw 를 먹이면 (a) 같은 화면이 웹과 앱에서 다른 크기로 보이고
 *    (b) 디자인과 대조할 기준값이 사라진다. 웹뷰 안에서 같은 화면을 띄우는 구조
 *    (`webview-strategy.md`)에서는 이 어긋남이 바로 눈에 띈다.
 *    → 양쪽 모두 **고정 rem** 으로 둔다. 유동 크기가 필요해지면 그때 되돌린다.
 *
 * 2. **`fontSize` 에 `lineHeight` 를 묶지 않는다.** 스펙 프리셋은 `[크기, {lineHeight}]`
 *    쌍으로 두는데, 그러면 `text-300` 이 줄 높이까지 조용히 바꾼다. 줄 높이는
 *    `leading-130 / 150 / 160` 으로 **쓰는 자리에서 명시**한다 (스펙 1.3절의 용도 구분을
 *    코드에서도 읽히게 한다).
 *
 * 그 밖의 값(색·간격·굵기)은 스펙과 **글자 단위로 같다.**
 */

/** 팔레트 — 스펙 3절. 하드코딩 hex 는 이 파일에만 있다. */
const palette = {
  grayscale: {
    0: '#FFFFFF',
    50: '#FDFDFD',
    100: '#F8F8F8',
    200: '#E6E6E6',
    300: '#D5D5D5',
    400: '#B1B1B1',
    500: '#909090',
    600: '#6C6C6C',
    700: '#464646',
    800: '#222222',
    900: '#000000',
  },
  /** 브랜드. 500(#FF6B00)은 글자가 없는 요소 전용 — 스펙 3.2절 대비 규칙 */
  primary: {
    50: '#FFE9D9',
    100: '#FFE1CC',
    200: '#FFDABF',
    300: '#FFC499',
    400: '#FF974D',
    500: '#FF6B00',
    600: '#E66000',
    700: '#BF5000',
    800: '#994000',
    900: '#7D3400',
  },
  secondary: {
    50: '#FDF7E9',
    100: '#FAEFD3',
    200: '#F5DFA7',
    300: '#F1CF7A',
    400: '#ECBF4E',
    500: '#E7AF22',
    600: '#B98C1B',
    700: '#8B6914',
    800: '#5C460E',
    900: '#2E2307',
  },
  lime: {
    50: '#F7FFEA',
    100: '#EEFED6',
    200: '#DEFFAB',
    300: '#CEFE83',
    400: '#BCF95D',
    500: '#A1F524',
    600: '#8EDD13',
    700: '#699B1C',
    800: '#476912',
    900: '#253709',
  },
  blue: {
    50: '#F0F3FF',
    100: '#D2DCFE',
    200: '#A4B8FE',
    300: '#7795FD',
    400: '#4971FD',
    500: '#1C4EFC',
    600: '#163ECA',
    700: '#112F97',
    800: '#0B1F65',
    900: '#061032',
  },
  violet: {
    50: '#E8EAFA',
    100: '#E1E4F8',
    200: '#D9DDF7',
    300: '#C3C8F1',
    400: '#959FE7',
    500: '#6976DD',
    600: '#5E6AC7',
    700: '#4E59A6',
    800: '#3E4785',
    900: '#333A6C',
  },
  /** 오류·삭제 동작과 상태 — 스펙 3.7절 */
  red: {
    50: '#F9E1D9',
    100: '#F7D6CC',
    200: '#F6CCBF',
    300: '#F0AE99',
    400: '#E4714D',
    500: '#D93400',
    600: '#C32F00',
    700: '#A32700',
    800: '#821F00',
    900: '#6A1900',
  },
  /** 글자 없는 강조 요소 전용 (알림 점, 배지, 녹화 중 표시) */
  scarletRed: {
    50: '#FEE2DF',
    100: '#FED8D4',
    200: '#FECEC9',
    300: '#FDB1A9',
    400: '#FC7769',
    500: '#FA3C28',
    600: '#E13624',
    700: '#BC2D1E',
    800: '#962418',
    900: '#7B1D14',
  },
  /** 경고·오류 문장 (흰 배경 위 본문 텍스트) */
  systemRed: {
    50: '#F9F2F0',
    100: '#EED8D3',
    200: '#DCB0A7',
    300: '#CB897C',
    400: '#B96150',
    500: '#A83A24',
    600: '#862E1D',
    700: '#652316',
    800: '#43170E',
    900: '#220C07',
  },
};

/**
 * 의미 토큰 — 스펙 3.8절.
 *
 * 화면 코드는 되도록 이쪽을 쓴다 (`bg-brand-strong`, `text-text-muted`).
 * 팔레트를 직접 쓰면 나중에 값을 바꿀 때 전수 조사를 해야 한다.
 */
const semantic = {
  brand: {
    DEFAULT: palette.primary[500], // 로고·아이콘·활성 탭·하트 (글자 없는 요소)
    strong: palette.primary[700], // 채움 버튼 배경 + 흰 글자, 흰 배경 위 주황 텍스트
    pressed: palette.primary[800],
    tint: palette.primary[50],
    'on-tint': palette.primary[900],
  },
  bg: {
    DEFAULT: palette.grayscale[0],
    subtle: palette.grayscale[100], // 검색창, 비활성 칩
    video: palette.grayscale[900], // 영상 플레이어 배경
  },
  border: {
    DEFAULT: palette.grayscale[200],
    strong: palette.grayscale[300],
  },
  text: {
    DEFAULT: palette.grayscale[800],
    strong: palette.grayscale[900],
    muted: palette.grayscale[600],
    disabled: palette.grayscale[400],
    inverse: palette.grayscale[0],
  },
  error: palette.red[500],
  badge: palette.scarletRed[500],
  'warning-text': palette.systemRed[500],
  warning: palette.secondary[500],
  success: palette.lime[700],
  info: palette.blue[500],
};

/** 글자 크기 — 스펙 1.1절의 기본(px) 값을 rem 으로. 위 주석 1번 참고 */
const fontSize = {
  50: '0.5625rem', // 9px
  75: '0.625rem', // 10px
  100: '0.75rem', // 12px
  200: '0.875rem', // 14px
  300: '1rem', // 16px — 본문 기본
  400: '1.125rem', // 18px
  500: '1.25rem', // 20px
  600: '1.5rem', // 24px — 화면 큰 제목
  700: '1.75rem', // 28px — 수어 표현명(상세)
  800: '2rem', // 32px
  900: '2.25rem', // 36px
  1000: '2.5rem', // 40px
  1100: '2.75rem', // 44px — 분석 점수 숫자
  1200: '3rem', // 48px
  1300: '3.5rem', // 56px
};

const fontWeight = {
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
};

/** 줄 높이 — 스펙 1.3절. 130 제목 / 150 본문·버튼 / 160 긴 설명문 */
const lineHeight = {
  130: '1.3',
  150: '1.5',
  160: '1.6',
};

/**
 * 간격 — 스펙 2절. 웹·네이티브 모두 고정 px (스펙에서 확정).
 * Tailwind 기본 spacing 과 숫자가 겹치지 않게 `s-` 접두사를 쓴다 (`p-s-40` = 16px).
 */
const spacing = {
  's-10': '4px',
  's-20': '8px',
  's-25': '10px',
  's-30': '12px',
  's-35': '14px',
  's-40': '16px', // 카드 내부 여백
  's-50': '20px', // 화면 가장자리 여백
  's-60': '24px',
  's-65': '32px',
  's-70': '36px',
  's-75': '40px',
  's-80': '48px',
  's-90': '60px',
  's-100': '72px',
};

/**
 * 글꼴 — Pretendard 확정 (스펙 1.0절).
 * 웹은 Variable woff2 1개, RN 은 정적 4종(Regular/Medium/SemiBold/Bold)을 번들한다.
 */
const fontFamily = {
  sans: [
    'Pretendard',
    '-apple-system',
    'BlinkMacSystemFont',
    'system-ui',
    'Roboto',
    'Helvetica Neue',
    'Segoe UI',
    'Apple SD Gothic Neo',
    'Noto Sans KR',
    'Malgun Gothic',
    'sans-serif',
  ],
  pretendard: ['Pretendard'],
};

module.exports = {
  theme: {
    extend: {
      fontFamily,
      fontSize,
      fontWeight,
      lineHeight,
      spacing,
      colors: { ...palette, ...semantic },
    },
  },
};

module.exports.palette = palette;
module.exports.semantic = semantic;

/**
 * 토큰 **키** 목록.
 *
 * `tailwind-merge` 에게 우리 스케일을 가르치는 데 쓴다 (`apps/web/src/shared/lib/utils.ts`).
 * 안 가르치면 `text-300`(크기)과 `text-text-inverse`(색)를 같은 종류로 보고 뒤엣것만 남겨서
 * **채움 버튼의 흰 글자가 조용히 사라진다**(실측). `font-sans` + `font-regular` 도 같은 일이 난다.
 *
 * 값이 아니라 여기서 **키를 꺼내 쓰는 이유** — 토큰을 추가했는데 저 목록을 같이 못 고치면
 * 그 토큰만 다시 조용히 사라진다. 한쪽만 고치는 일이 불가능해야 한다.
 */
module.exports.tokenKeys = {
  fontSize: Object.keys(fontSize),
  fontWeight: Object.keys(fontWeight),
  lineHeight: Object.keys(lineHeight),
  spacing: Object.keys(spacing),
};
