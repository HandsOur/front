import { palette } from '@hands-our/config/tailwind-preset';

import { cn } from '@/shared/lib/utils';

interface LogoProps {
  /** 바탕 둥근 사각형까지 그릴지. 앱 아이콘 자리에서만 true. */
  withPlate?: boolean;
  className?: string;
}

/**
 * 핸즈아워 마크 — "움직임".
 *
 * 색을 하드코딩하지 않고 프리셋에서 읽는다. 토큰이 바뀌면 마크도 따라 바뀐다.
 * 네 자리의 역할이 다르다는 점이 중요하다 —
 *
 * | 자리 | 토큰 | 왜 |
 * | --- | --- | --- |
 * | 잔상 바깥 | `red-100` | 면적이 커서 연한 색이 살아나는 자리 |
 * | 잔상 안 | `red-300` | 팔레트의 성격을 결정한다 (살구와 분홍 사이) |
 * | 본 획 | `primary-500` | 브랜드 색. 글자가 없으니 대비 규칙에 걸리지 않는다 |
 * | 기점 | `red-700` | 32px 에서 4px 이 된다. **연한 색으로 바꾸면 사라진다** |
 *
 * 바탕은 흰색이다. 틴트 위에 올리면 잔상이 배경에 먹힌다(대비 1.1~1.6, 실측).
 * 정적 파비콘은 `app/icon.svg` 에 같은 그림이 있다 — 한쪽만 고치지 말 것.
 */
export const Logo = ({ withPlate = false, className }: LogoProps) => (
  <svg
    viewBox="0 0 120 120"
    role="img"
    aria-label="핸즈아워"
    className={cn('size-10', className)}
    xmlns="http://www.w3.org/2000/svg"
  >
    {withPlate ? <rect width="120" height="120" rx="27" fill={palette.grayscale[0]} /> : null}
    <path
      d="M28 94 C28 54 46 32 70 30"
      fill="none"
      stroke={palette.red[100]}
      strokeWidth="8"
      strokeLinecap="round"
    />
    <path
      d="M40 94 C40 52 58 28 84 26"
      fill="none"
      stroke={palette.red[300]}
      strokeWidth="11"
      strokeLinecap="round"
    />
    <path
      d="M53 94 C53 50 72 24 98 22"
      fill="none"
      stroke={palette.primary[500]}
      strokeWidth="13"
      strokeLinecap="round"
    />
    <circle cx="53" cy="94" r="8" fill={palette.red[700]} />
  </svg>
);
