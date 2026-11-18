/**
 * 라우트 상수.
 *
 * 탭마다 진입 경로가 분리돼 있다 — 웹뷰 하나가 독립적으로 로드할 수 있어야 하기 때문이다
 * (스펙 7절). 탭 이름(`TabName`)과 이 경로가 1:1 로 대응한다.
 */
export const PATH = {
  home: '/',
  dictionary: '/dictionary',
  category: (categoryId: string) => `/dictionary/categories/${categoryId}`,
  search: '/dictionary/search',
  signDetail: (signId: string) => `/dictionary/signs/${signId}`,
  favorites: '/favorites',
  learn: '/learn',
  settings: '/settings',
} as const;
