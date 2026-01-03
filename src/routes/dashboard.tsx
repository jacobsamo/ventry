import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery } from "convex/react";
import { useEffect } from "react";
import { api } from "../../convex/_generated/api";
import { useCurrentUser } from "@/hooks/use-current-user";
import { ProtectedRoute } from "@/components/ProtectedRoute";

export const Route = createFileRoute("/dashboard")({
  component: DashboardPage,
});

function DashboardPage() {
  return (
    <ProtectedRoute>
      <DashboardContent />
    </ProtectedRoute>
  );
}

function DashboardContent() {
  const { user, isLoading } = useCurrentUser();
  const navigate = useNavigate();

  // Query user's organizations
  const orgs = useQuery(
    api.organizations.listByUser,
    user?._id ? { userId: user._id } : "skip"
  );

  useEffect(() => {
    if (isLoading || !user || orgs === undefined) return;

    // If user has organizations, redirect to the first one
    if (orgs && orgs.length > 0) {
      navigate({ to: "/org/$orgId", params: { orgId: orgs[0]._id } });
    } else {
      // No organizations - redirect to onboarding
      navigate({ to: "/onboarding" });
    }
  }, [user, orgs, isLoading, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-4">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        <p className="text-muted-foreground">Setting up your workspace...</p>
      </div>
    </div>
  );
}
