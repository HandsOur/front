import { Loader2 } from 'lucide-react';

import { cn } from '@/shared/lib/utils';

import { type ButtonProps as BaseButtonProps, Button as LibButton } from '../ui/button';

interface ButtonProps extends BaseButtonProps {
  isLoading?: boolean;
}

/**
 * 로딩 중에는 **스피너로 바꾸되 버튼 크기는 유지한다.**
 * 글자를 지우면 버튼이 줄어들어 아래 레이아웃이 튀고, 사용자가 누르던 자리가 사라진다.
 */
const Button = ({ children, isLoading = false, disabled, className, ...props }: ButtonProps) => (
  <LibButton
    disabled={disabled || isLoading}
    aria-busy={isLoading || undefined}
    className={cn('disabled:cursor-not-allowed', className)}
    {...props}
  >
    {isLoading ? <Loader2 aria-hidden className="size-5 animate-spin" /> : children}
  </LibButton>
);

export { Button };
export type { ButtonProps };
