import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  /**
   * 웹뷰가 이 웹을 띄운다. 앱 안에서는 네이티브가 탭 바를 그리므로
   * 웹 탭 바·헤더를 숨기는 임베드 모드가 필요하다 (webview-strategy 7절).
   * 식별 방식은 아직 미정(스펙 9절)이라 지금은 쿼리(`?embed=app`)로 간다 —
   * `src/shared/lib/embed` 한 곳만 보면 되게 묶어 뒀다.
   */
  transpilePackages: ['@hands-our/bridge'],
};

export default nextConfig;
