import type { Config } from 'tailwindcss';

/** 색 한 계열의 50~900 단계 */
type ColorScale = Record<'50' | '100' | '200' | '300' | '400' | '500' | '600' | '700' | '800' | '900', string>;

/**
 * 팔레트. `grayscale` 만 0 단계(흰색)가 더 있다.
 * 미리보기·차트처럼 **값 자체가 필요한 곳**에서만 쓴다. 화면은 Tailwind 클래스를 쓴다.
 */
export declare const palette: {
  grayscale: ColorScale & { 0: string };
  primary: ColorScale;
  secondary: ColorScale;
  lime: ColorScale;
  blue: ColorScale;
  violet: ColorScale;
  red: ColorScale;
  scarletRed: ColorScale;
  systemRed: ColorScale;
};

/** 의미 토큰. 값 대신 이름을 쓰는 쪽이 낫지만, 값이 필요하면 여기 있다. */
export declare const semantic: {
  brand: { DEFAULT: string; strong: string; pressed: string; tint: string; 'on-tint': string };
  bg: { DEFAULT: string; subtle: string; video: string };
  border: { DEFAULT: string; strong: string };
  text: { DEFAULT: string; strong: string; muted: string; disabled: string; inverse: string };
  error: string;
  badge: string;
  'warning-text': string;
  warning: string;
  success: string;
  info: string;
};

/**
 * 토큰 키 목록. `tailwind-merge` 설정이 읽는다 —
 * 자세한 이유는 `tailwind-preset.js` 의 같은 이름 주석 참고.
 */
export declare const tokenKeys: {
  fontSize: string[];
  fontWeight: string[];
  lineHeight: string[];
  spacing: string[];
};

declare const preset: Pick<Config, 'theme'>;

export default preset;
