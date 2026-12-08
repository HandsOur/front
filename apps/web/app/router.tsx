import { createRouter } from '@tanstack/react-router';

import { routeTree } from './routeTree.gen';

/** Start 가 이 이름(`getRouter`)으로 찾아 부른다. */
export const getRouter = () =>
  createRouter({
    routeTree,
    scrollRestoration: true,
  });

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof getRouter>;
  }
}
