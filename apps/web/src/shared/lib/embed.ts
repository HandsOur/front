/**
 * 임베드 모드 — 앱 웹뷰 안인지 일반 브라우저인지.
 *
 * 앱 안에서는 **네이티브가 탭 바를 그린다**(스펙 4.1절). 웹이 탭 바를 또 그리면 두 개가 된다.
 * 같은 페이지가 두 모드를 모두 지원해야 한다(스펙 7절).
 *
 * 식별 방식은 아직 미정이다(스펙 9절: 쿼리 vs User-Agent). **둘 다 여기서만 판정한다** —
 * 정해지면 고칠 파일은 이 하나다.
 */
export const EMBED_QUERY_KEY = 'embed';
export const EMBED_QUERY_VALUE = 'app';

/** 미들웨어가 판정 결과를 실어 보내는 헤더. 레이아웃은 `searchParams` 를 못 읽어서 필요하다. */
export const EMBED_HEADER = 'x-hands-our-embed';

/** 앱 셸이 붙이는 User-Agent 조각. 네이티브 WebView 설정과 **같은 문자열이어야 한다.** */
export const EMBED_UA_TOKEN = 'HandsOurApp';

/** 요청 하나가 임베드인지. 쿼리와 User-Agent 를 모두 본다. */
export const detectEmbed = ({
  searchParams,
  userAgent,
}: {
  searchParams?: URLSearchParams;
  userAgent?: string | null;
}): boolean =>
  searchParams?.get(EMBED_QUERY_KEY) === EMBED_QUERY_VALUE || Boolean(userAgent?.includes(EMBED_UA_TOKEN));

/**
 * 링크를 만들 때 임베드 모드를 유지한다.
 * 안 하면 목록에서 상세로 들어가는 순간 웹 탭 바가 네이티브 탭 바 위에 겹쳐 뜬다.
 * (User-Agent 로 식별되는 경우에는 필요 없지만, 붙어 있어도 해가 없다.)
 */
export const withEmbed = (href: string, embedded: boolean): string => {
  if (!embedded) {
    return href;
  }

  const separator = href.includes('?') ? '&' : '?';

  return `${href}${separator}${EMBED_QUERY_KEY}=${EMBED_QUERY_VALUE}`;
};
