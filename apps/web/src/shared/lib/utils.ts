import { type ClassValue, clsx } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

import { tokenKeys } from '@hands-our/config/tailwind-preset';

/**
 * 우리 토큰 스케일을 아는 `tailwind-merge`.
 *
 * ## 왜 기본 twMerge 를 쓰면 안 되는가 (실측)
 *
 * `tailwind-merge` 는 **클래스 이름만 보고** 어떤 종류인지 추측한다. Tailwind 기본 스케일
 * (`text-sm`, `p-4`)은 알지만 우리 스케일(`text-300`, `p-s-40`)은 모른다. 그래서:
 *
 * ```
 * cn('bg-brand-strong text-text-inverse', 'h-12 text-300')
 * // → 'bg-brand-strong h-12 text-300'   ← 흰 글자가 사라진다
 * ```
 *
 * `text-300`(크기)과 `text-text-inverse`(색)를 **같은 종류로 보고 뒤엣것만 남긴** 결과다.
 * 채움 버튼이 조용히 어두운 글자가 되어 대비 4.8:1 계약이 깨졌다.
 * `font-sans` + `font-regular` 도 같은 식으로 글꼴이 날아가고,
 * 반대로 `p-s-40 p-s-50` 은 **둘 다 살아남아** 덮어쓰기가 안 됐다.
 *
 * 목록을 여기 적지 않고 프리셋의 `tokenKeys` 에서 꺼내는 이유 —
 * 토큰을 추가하고 이 목록을 같이 못 고치면 그 토큰만 또 조용히 사라진다.
 * 한쪽만 고치는 일이 불가능해야 한다.
 */
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      spacing: tokenKeys.spacing,
    },
    classGroups: {
      'font-size': [{ text: tokenKeys.fontSize }],
      'font-weight': [{ font: tokenKeys.fontWeight }],
      leading: [{ leading: tokenKeys.lineHeight }],
    },
  },
});

/**
 * 조건부 클래스 + Tailwind 충돌 해소.
 *
 * `twMerge` 가 뒤에 오는 이유 — `clsx` 만 쓰면 `px-s-40 px-s-50` 둘 다 살아남아
 * CSS 선언 순서가 이기는, 읽어서는 알 수 없는 결과가 된다.
 */
export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));
