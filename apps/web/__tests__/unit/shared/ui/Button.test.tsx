import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { Button } from '@/shared/ui/Button/Button';

afterEach(() => cleanup());

describe('Button', () => {
  it('채움 버튼은 흰 글자와 대비가 보장되는 진한 배경을 쓰고, 대비가 부족한 배경은 쓰지 않는다', () => {
    render(<Button>따라하기</Button>);

    const button = screen.getByRole('button', { name: '따라하기' });
    const classes = button.className.split(' ');

    // 스펙 3.2절 대비 규칙: bg-brand-strong(primary-700) + 흰 글자 = 4.8:1(AA 통과).
    // bg-brand(primary-500) 를 배경으로 쓰면 흰 글자와 2.9:1 로 떨어져 이 규칙을 어긴다.
    expect(classes).toContain('bg-brand-strong');
    expect(classes).not.toContain('bg-brand');
    expect(classes).toContain('text-text-inverse');
  });

  it('로딩 중에는 버튼이 눌리지 않고, 글자 대신 스피너가 보이며 스크린리더에 로딩 상태가 전달된다', () => {
    const { container } = render(<Button isLoading>따라하기</Button>);

    const button = screen.getByRole('button') as HTMLButtonElement;

    expect(button.disabled).toBe(true);
    expect(button.getAttribute('aria-busy')).toBe('true');
    expect(screen.queryByText('따라하기')).toBeNull();
    expect(container.querySelector('svg[aria-hidden]')).not.toBeNull();
  });

  it('disabled 단독으로도 버튼이 눌리지 않는다', () => {
    render(<Button disabled>따라하기</Button>);

    const button = screen.getByRole('button') as HTMLButtonElement;

    expect(button.disabled).toBe(true);
    expect(button.getAttribute('aria-busy')).toBeNull();
    expect(screen.getByText('따라하기')).not.toBeNull();
  });
});
