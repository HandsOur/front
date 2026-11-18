import type { Metadata, Viewport } from 'next';

import { AppProviders } from '@/app/providers';
import '@/app/styles/globals.css';

export const metadata: Metadata = {
  title: '핸즈아워',
  description: '손으로 세상을 말해요.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  // 웹뷰 안에서 확대가 되면 네이티브 탭 바와 웹 콘텐츠가 어긋난다.
  maximumScale: 1,
  themeColor: '#FFFFFF',
};

const RootLayout = ({ children }: { children: React.ReactNode }) => (
  <html lang="ko">
    <head>
      {/*
        글꼴을 미리 받는다. @font-face 는 그 글꼴을 쓰는 요소를 만나야 받기 시작해서,
        preload 가 없으면 교체가 눈에 띄게 늦는다 (스펙 6절의 콜드스타트).
      */}
      <link rel="preload" href="/fonts/PretendardVariable.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
    </head>
    <body>
      <AppProviders>{children}</AppProviders>
    </body>
  </html>
);

export default RootLayout;
