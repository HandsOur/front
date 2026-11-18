import { HttpResponse, http } from 'msw';

const BASE = 'http://localhost/api';

/**
 * **성공 경로만 둔다.** 실패·빈 결과·지연은 각 테스트가 `server.use()` 로 덮는다.
 *
 * 전역 핸들러에 에러를 섞으면 그걸 기대하지 않은 테스트가 조용히 그 경로를 타고,
 * 왜 깨졌는지 추적하기 어려워진다.
 */
export const signHandlers = [
  http.get(`${BASE}/categories`, () =>
    HttpResponse.json({
      results: [
        { id: 'greeting', name: '인사 · 기본', signCount: 12 },
        { id: 'daily', name: '일상생활', signCount: 18 },
      ],
    }),
  ),

  http.get(`${BASE}/signs`, () =>
    HttpResponse.json({
      results: [{ id: 'hello', name: '안녕하세요', categoryId: 'greeting' }],
      totalCount: 1,
    }),
  ),
];
