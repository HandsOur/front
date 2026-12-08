import { createFileRoute, redirect } from '@tanstack/react-router';

import { PATH } from '@/shared/config/paths';

/** 루트는 공용 컴포넌트 미리보기로 보낸다. 웹에는 웹뷰로 띄울 페이지만 둔다. */
export const Route = createFileRoute('/')({
  beforeLoad: () => {
    throw redirect({ to: PATH.designSystem });
  },
});
