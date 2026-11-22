import { redirect } from 'next/navigation';

import { PATH } from '@/shared/config/paths';

/** 루트는 공용 컴포넌트 미리보기로 보낸다. 웹에는 웹뷰로 띄울 페이지만 둔다. */
const RootPage = () => redirect(PATH.designSystem);

export default RootPage;
