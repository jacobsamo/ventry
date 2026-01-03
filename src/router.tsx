import { createRouter } from "@tanstack/react-router";
import { setupRouterSsrQueryIntegration } from "@tanstack/react-router-ssr-query";
import { Providers, getContext } from "@/components/providers";

// Import the generated route tree
import { routeTree } from "./routeTree.gen";

// Create a new router instance
export const getRouter = () => {
  const rqContext = getContext();

  const router = createRouter({
    routeTree,
    context: { ...rqContext },
    defaultPreload: "intent",
    defaultPreloadDelay: 100,
    defaultPreloadStaleTime: 30_000,
    defaultGcTime: 1800_000,
    defaultStructuralSharing: true,
    scrollRestoration: true,
    Wrap: (props) => <Providers {...rqContext}>{props.children}</Providers>,
  });

  setupRouterSsrQueryIntegration({
    router,
    queryClient: rqContext.queryClient,
  });

  // Initialize Sentry only on client and when DSN is configured
  if (!router.isServer && import.meta.env.VITE_SENTRY_DSN) {
    import("@sentry/tanstackstart-react").then((Sentry) => {
      Sentry.init({
        dsn: import.meta.env.VITE_SENTRY_DSN,
        integrations: [],
        tracesSampleRate: 1.0,
        sendDefaultPii: true,
      });
    });
  }

  return router;
};
