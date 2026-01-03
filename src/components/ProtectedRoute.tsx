import { useAuth } from "@workos-inc/authkit-react";
import { useConvexAuth } from "convex/react";
import { useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";

interface ProtectedRouteProps {
  children: React.ReactNode;
}

/**
 * Wrapper component that protects routes requiring authentication
 * Uses Convex's useConvexAuth() for backend-validated auth state
 * Redirects to /login if not authenticated
 */
export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { isAuthenticated, isLoading } = useConvexAuth();
  const { user: workosUser, isLoading: workosLoading } = useAuth();
  const { signIn } = useAuth();
  const navigate = useNavigate();

  // Combined loading state - wait for both WorkOS and Convex to be ready
  const isAuthLoading = isLoading || workosLoading;

  // Debug logging
  useEffect(() => {
    console.log("[ProtectedRoute] Auth state:", {
      convexIsAuthenticated: isAuthenticated,
      convexIsLoading: isLoading,
      workosUser: workosUser?.email,
      workosLoading,
    });
  }, [isAuthenticated, isLoading, workosUser, workosLoading]);

  useEffect(() => {
    if (!isAuthLoading && !isAuthenticated) {
      console.log("[ProtectedRoute] Not authenticated, redirecting to /login");
      navigate({ to: "/login" });
    }
  }, [isAuthenticated, isAuthLoading, navigate]);

  if (isAuthLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <p className="text-muted-foreground mb-4">Please sign in to continue</p>
          <button
            onClick={() => signIn()}
            className="text-primary hover:underline"
          >
            Sign In
          </button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
