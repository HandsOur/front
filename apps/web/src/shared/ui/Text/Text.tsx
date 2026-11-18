import type { ElementType, HTMLAttributes, ReactNode } from 'react';

import { type VariantProps, cva } from 'class-variance-authority';

import { cn } from '@/shared/lib/utils';

/**
 * 타이포그래피.
 *
 * 변형 이름은 **쓰이는 자리**로 짓는다(`screenTitle`, `description`) — 크기(`text-600`)로 지으면
 * 디자인이 바뀔 때 이름과 값이 어긋난다. 스펙 1.4절의 "화면별 적용 제안" 표가 원본이다.
 *
 * ## 주 사용자가 40~50대라서 스펙과 다르게 간 곳 (세 가지)
 *
 * 40~45세부터 수정체 조절력이 떨어져 가까운 글자의 초점이 안 잡힌다(노안).
 * 고령자용(65세+) 설계까지 갈 필요는 없지만, 20대 기준으로 그리면 읽기 힘든 화면이 된다.
 * 노안은 **대비보다 크기**에서 먼저 무너지므로 크기를 우선 조정했다.
 *
 * 1. `caption`(주의 문구)을 12 → **14px**. 스펙 1.4절은 12px 이지만, 여기 들어가는 문장이
 *    "이건 동작 유사도 점수지 수어 실력이 아니다" 같은 **오해를 막으려는 문장**이다.
 *    12px 이면 그 역할을 못 한다. 스펙 1.4절 메모의 "본문 최소 14px" 와도 맞는다.
 *    12px 은 `label`(칩·탭)에만 남긴다.
 * 2. `description`(수어 설명)을 **18px** 로 새로 둔다. 앱에서 유일하게 긴 글이다.
 *    `body`(일반 본문)는 16px 그대로다 — 전부 올리면 화면이 통째로 성겨진다.
 * 3. **14px 이하에서만** `muted` 를 한 단계 진하게 보상한다 (아래 compoundVariants).
 */
const textVariants = cva('', {
  variants: {
    variant: {
      /** 앱 이름 · 화면 큰 제목 — 24px bold 130 */
      screenTitle: 'text-600 font-bold leading-130',
      /** 수어 표현명(상세) — 28px bold 130 */
      signName: 'text-700 font-bold leading-130',
      /** 섹션 제목 · 카드 제목 — 16px semibold 150 */
      sectionTitle: 'text-300 font-semibold leading-150',
      /** 일반 본문 — 16px regular 160 */
      body: 'text-300 font-regular leading-160',
      /** 수어 설명 — 18px regular 160. 화면에서 가장 긴 글이라 한 단계 크다 */
      description: 'text-400 font-regular leading-160',
      /** 목록 부제 · 메타 정보 — 14px regular 150 */
      meta: 'text-200 font-regular leading-150',
      /** 칩 · 태그 · 탭 라벨 — 12px medium 150. **읽는 문장에 쓰지 않는다** */
      label: 'text-100 font-medium leading-150',
      /** 주의 문구(유사도 참고 안내 등) — 14px regular 150 */
      caption: 'text-200 font-regular leading-150',
      /** 분석 점수 숫자 — 44px bold 130 */
      score: 'text-1100 font-bold leading-130',
    },
    tone: {
      default: 'text-text',
      strong: 'text-text-strong',
      muted: 'text-text-muted',
      disabled: 'text-text-disabled',
      inverse: 'text-text-inverse',
      /** 흰 배경 위의 주황 글자는 primary-700 이다 (스펙 3.2절, 4.8:1) */
      brand: 'text-brand-strong',
      error: 'text-error',
      /** 경고·오류 **문장**. 배지가 아니다 (스펙 3.7절) */
      warning: 'text-warning-text',
    },
  },
  compoundVariants: [
    /**
     * **작은 글자만 대비로 보상한다.**
     *
     * `muted`(grayscale-600)는 흰 배경에서 5.25:1 로 AA 는 넘지만 AAA(7:1)에 못 미친다.
     * 노안에서 가장 먼저 무너지는 조합이 "작은 글자 + 중간 대비"라, 14px 이하에서만
     * grayscale-700(9.44:1)으로 올린다.
     *
     * **16px 이상까지 올리지 않는 이유** — 본문이 grayscale-800(15.91:1)이라
     * 보조 텍스트를 700 으로 올리면 둘이 가까워져 **계층이 사라진다.**
     * 카테고리 카드에서 "일상생활"과 "18개"가 같은 무게로 보이면 뭘 먼저 읽을지 알 수 없다.
     */
    { variant: 'meta', tone: 'muted', class: 'text-grayscale-700' },
    { variant: 'caption', tone: 'muted', class: 'text-grayscale-700' },
    { variant: 'label', tone: 'muted', class: 'text-grayscale-700' },
  ],
  defaultVariants: {
    variant: 'body',
    tone: 'default',
  },
});

interface TextProps extends HTMLAttributes<HTMLElement>, VariantProps<typeof textVariants> {
  /** 의미에 맞는 태그를 고른다. 크기는 변형이 정하므로 h1 이 작아도 된다. */
  as?: ElementType;
  children: ReactNode;
}

const Text = ({ as: Component = 'p', variant, tone, className, children, ...props }: TextProps) => (
  <Component className={cn(textVariants({ variant, tone }), className)} {...props}>
    {children}
  </Component>
);

export { Text, textVariants };
export type { TextProps };
