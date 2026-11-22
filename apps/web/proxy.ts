import { type NextRequest, NextResponse } from 'next/server';

import { EMBED_HEADER, detectEmbed } from '@/shared/lib/embed';

/**
 * 임베드 여부를 **요청 헤더에 실어** 서버 레이아웃이 읽을 수 있게 한다.
 *
 * 왜 여기서 하는가 — App Router 의 `layout.tsx` 는 `searchParams` 를 받지 못한다.
 * 클라이언트에서 판정하면 브라우저용 요소가 한 번 그려졌다 사라진다(깜빡임).
 *
 * 지금 이 헤더를 읽는 레이아웃은 없다 (탭 화면이 RN 으로 옮겨 갔다). 웹뷰 페이지를 만들 때 쓴다.
 *
 * 파일 이름이 `middleware` 가 아니라 `proxy` 인 이유 — Next 16 에서 `middleware` 규약이
 * deprecated 되었다. 동작은 같다.
 */
export const proxy = (request: NextRequest) => {
  const embedded = detectEmbed({
    searchParams: request.nextUrl.searchParams,
    userAgent: request.headers.get('user-agent'),
  });

  const headers = new Headers(request.headers);

  headers.set(EMBED_HEADER, embedded ? '1' : '0');

  return NextResponse.next({ request: { headers } });
};

export const config = {
  // 정적 자산까지 거치면 글꼴·이미지 요청마다 쓸데없이 돈다.
  matcher: ['/((?!_next/static|_next/image|fonts|favicon.ico).*)'],
};
