import { describe, expect, it } from 'vitest';

import { detectEmbed, withEmbed } from '@/shared/lib/embed';

describe('detectEmbed', () => {
  it('쿼리에 embed=app 이 있으면 임베드 모드로 판정한다', () => {
    const result = detectEmbed({ searchParams: new URLSearchParams('embed=app') });

    expect(result).toBe(true);
  });

  it('User-Agent 에 앱 토큰이 포함되면 임베드 모드로 판정한다', () => {
    const result = detectEmbed({ userAgent: 'Mozilla/5.0 HandsOurApp/1.0' });

    expect(result).toBe(true);
  });

  it('쿼리도 User-Agent 도 없으면 임베드 모드가 아니다', () => {
    const result = detectEmbed({ searchParams: new URLSearchParams(''), userAgent: 'Mozilla/5.0' });

    expect(result).toBe(false);
  });
});

describe('withEmbed', () => {
  it('쿼리가 없는 경로에는 ? 로 embed 파라미터를 붙인다', () => {
    const result = withEmbed('/dictionary', true);

    expect(result).toBe('/dictionary?embed=app');
  });

  it('이미 쿼리가 있는 경로에는 & 로 embed 파라미터를 이어붙인다', () => {
    const result = withEmbed('/dictionary/search?q=hello', true);

    expect(result).toBe('/dictionary/search?q=hello&embed=app');
  });

  it('임베드 모드가 아니면 경로를 그대로 돌려준다', () => {
    const result = withEmbed('/dictionary/search?q=hello', false);

    expect(result).toBe('/dictionary/search?q=hello');
  });
});
