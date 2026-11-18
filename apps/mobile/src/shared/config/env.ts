import type { TabName } from '@hands-our/bridge';

/**
 * 웹(Next.js) 베이스 URL — 탭마다 이 뒤에 {@link TAB_PATHS} 를 붙여 WebView 가 연다.
 *
 * 운영 도메인은 아직 미정이다 (hands-our-spec webview-strategy 9절 "남은 결정").
 * `__DEV__` 에서는 로컬 Next 개발 서버(`pnpm --filter web dev`, 기본 3000 포트)를 가리킨다.
 * 운영 도메인이 정해지면 이 상수 하나만 바꾸면 된다.
 */
export const WEB_BASE_URL: string = __DEV__ ? 'http://localhost:3000' : 'https://app.handsour.kr';

/** 탭 이름 → 웹 경로. `apps/web/src/shared/config/paths.ts` 의 PATH 와 짝이다. */
export const TAB_PATHS: Record<TabName, string> = {
  dictionary: '/dictionary',
  favorites: '/favorites',
  learn: '/learn',
};

/**
 * WebView `originWhitelist` — 스펙 5.3절: "네이티브는 originWhitelist 로 허용 도메인을 제한한다."
 * `WEB_BASE_URL` 하나로만 좁힌다. 운영 도메인이 바뀌면 위 상수만 따라서 바뀐다.
 */
export const WEB_ORIGIN_WHITELIST: string[] = [`${WEB_BASE_URL}/*`];

/**
 * 앱 버전. `package.json` 의 version 과 수동으로 맞춘다.
 * (react-native-device-info 등 런타임 조회 패키지는 이번 범위에서 도입하지 않았다.)
 */
export const APP_VERSION = '0.0.1';
