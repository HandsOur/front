import { HeadContent, Outlet, Scripts, createRootRoute } from '@tanstack/react-router';

import { AppProviders } from '@/app/providers';
import appCss from '@/app/styles/globals.css?url';

const RootShell = ({ children }: { children: React.ReactNode }) => (
  <html lang="ko">
    <head>
      <HeadContent />
    </head>
    <body>
      {children}
      <Scripts />
    </body>
  </html>
);

const RootComponent = () => (
  <AppProviders>
    <Outlet />
  </AppProviders>
);

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      // 웹뷰 안에서 확대가 되면 네이티브 화면과 웹 콘텐츠가 어긋난다.
      { name: 'viewport', content: 'width=device-width, initial-scale=1, maximum-scale=1' },
      { name: 'theme-color', content: '#FFFFFF' },
      { title: '핸즈아워' },
      { name: 'description', content: '손으로 세상을 말해요.' },
    ],
    links: [
      { rel: 'stylesheet', href: appCss },
      { rel: 'icon', href: '/icon.svg', type: 'image/svg+xml' },
      /**
       * 글꼴을 미리 받는다. @font-face 는 그 글꼴을 쓰는 요소를 만나야 받기 시작해서,
       * preload 가 없으면 교체가 눈에 띄게 늦는다 (스펙 6절의 콜드스타트).
       */
      {
        rel: 'preload',
        href: '/fonts/PretendardVariable.woff2',
        as: 'font',
        type: 'font/woff2',
        crossOrigin: 'anonymous',
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
});
