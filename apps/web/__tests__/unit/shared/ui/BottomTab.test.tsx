import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { PATH } from '@/shared/config/paths';
import { BottomTab } from '@/shared/ui/BottomTab/BottomTab';

afterEach(() => cleanup());

describe('BottomTab', () => {
  it('사전/즐겨찾기/학습 세 탭의 이름이 화면에 보인다', () => {
    render(<BottomTab />);

    expect(screen.getByRole('link', { name: '사전' })).not.toBeNull();
    expect(screen.getByRole('link', { name: '즐겨찾기' })).not.toBeNull();
    expect(screen.getByRole('link', { name: '학습' })).not.toBeNull();
  });

  it('활성 탭에만 aria-current="page" 가 선다', () => {
    render(<BottomTab current="favorites" />);

    expect(screen.getByRole('link', { name: '즐겨찾기' }).getAttribute('aria-current')).toBe('page');
    expect(screen.getByRole('link', { name: '사전' }).getAttribute('aria-current')).toBeNull();
    expect(screen.getByRole('link', { name: '학습' }).getAttribute('aria-current')).toBeNull();
  });

  it('각 탭이 올바른 경로로 링크된다', () => {
    render(<BottomTab />);

    expect(screen.getByRole('link', { name: '사전' }).getAttribute('href')).toBe(PATH.dictionary);
    expect(screen.getByRole('link', { name: '즐겨찾기' }).getAttribute('href')).toBe(PATH.favorites);
    expect(screen.getByRole('link', { name: '학습' }).getAttribute('href')).toBe(PATH.learn);
  });

  it('활성 표시는 색 외에도 아이콘 굵기로 구분된다', () => {
    render(<BottomTab current="learn" />);

    const activeIcon = screen.getByRole('link', { name: '학습' }).querySelector('svg');
    const inactiveIcon = screen.getByRole('link', { name: '사전' }).querySelector('svg');

    expect(activeIcon?.getAttribute('stroke-width')).toBe('2.5');
    expect(inactiveIcon?.getAttribute('stroke-width')).toBe('2');
  });
});
