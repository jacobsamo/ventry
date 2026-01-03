import { AuthKitProvider, useAuth } from "@workos-inc/authkit-react";
import { ConvexReactClient } from "convex/react";
import { ConvexProviderWithAuthKit } from "@convex-dev/workos";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import PosthogProvider from "./posthog";
import { useNavigate } from "@tanstack/react-router";

const convex = new ConvexReactClient(import.meta.env.VITE_CONVEX_URL);

export function getContext() {
  const queryClient = new QueryClient();
  return {
    queryClient,
  };
}

export const Providers = ({
  children,
  queryClient,
}: {
  children: React.ReactNode;
  queryClient: QueryClient;
}) => {
  const navigate = useNavigate();
  return (
    <QueryClientProvider client={queryClient}>
      <AuthKitProvider
        clientId={import.meta.env.VITE_WORKOS_CLIENT_ID}
        redirectUri={import.meta.env.VITE_WORKOS_REDIRECT_URI}
        onRedirectCallback={({ state }) => {
          // After successful auth, redirect to returnTo or default to dashboard
          const destination = state?.returnTo || "/dashboard";
          navigate({ to: destination });
        }}
      >
        <ConvexProviderWithAuthKit client={convex} useAuth={useAuth}>
          <PosthogProvider>{children}</PosthogProvider>
        </ConvexProviderWithAuthKit>
      </AuthKitProvider>
    </QueryClientProvider>
  );
};
