import { redirect } from 'next/navigation';

import { PATH } from '@/shared/config/paths';

/**
 * 루트는 사전 탭으로 보낸다.
 *
 * 탭마다 진입 경로가 분리돼 있어야 웹뷰 하나가 독립적으로 로드할 수 있다 (스펙 7절).
 * 그래서 `/` 에 화면을 두지 않고 `/dictionary` 하나만 둔다.
 */
const RootPage = () => redirect(PATH.dictionary);

export default RootPage;
