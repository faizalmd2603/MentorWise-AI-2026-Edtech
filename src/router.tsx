import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { createIsomorphicFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";
import { routeTree } from "./routeTree.gen";

const requestNonce = createIsomorphicFn()
  .server(() => getRequestHeader('x-mentorwise-csp-nonce'))
  .client(() => undefined);

export const getRouter = () => {
  const queryClient = new QueryClient();
  const nonce = requestNonce();

  const router = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    // Jump to the top of the next page at once; a smooth scroll here made every page change feel slow.
    scrollRestorationBehavior: "instant",
    // Cross-fades between pages where the browser supports it; a no-op elsewhere.
    defaultViewTransition: true,
    // Start loading a page as soon as a link is hovered or touched, so it opens without a wait.
    defaultPreload: "intent",
    defaultPreloadDelay: 40,
    defaultPreloadStaleTime: 0,
    ssr: { nonce },
  });

  return router;
};
