import { useAuth } from "@workos-inc/authkit-react";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useEffect, useState } from "react";

/**
 * Hook to get the current authenticated user from Convex
 * Uses useConvexAuth() for backend-validated authentication status
 * Automatically syncs WorkOS user to Convex on login
 */
export function useCurrentUser() {
  const { user: workosUser, isLoading: workosLoading } = useAuth();
  // Use Convex auth state for backend-validated authentication
  const { isAuthenticated: isConvexAuthenticated, isLoading: convexAuthLoading } = useConvexAuth();
  const [isSyncing, setIsSyncing] = useState(false);

  const syncUser = useMutation(api.users.getOrCreateFromWorkOS);

  const convexUser = useQuery(
    api.users.getByWorkosId,
    workosUser?.id ? { workosUserId: workosUser.id } : "skip"
  );

  // Sync WorkOS user to Convex when user logs in
  useEffect(() => {
    async function sync() {
      if (workosUser && isConvexAuthenticated && !convexUser && !isSyncing) {
        setIsSyncing(true);
        try {
          await syncUser({
            workosUserId: workosUser.id,
            email: workosUser.email || "",
            name: `${workosUser.firstName || ""} ${workosUser.lastName || ""}`.trim() || "User",
            avatarUrl: workosUser.profilePictureUrl || undefined,
          });
        } catch (error) {
          console.error("Failed to sync user:", error);
        } finally {
          setIsSyncing(false);
        }
      }
    }
    sync();
  }, [workosUser, isConvexAuthenticated, convexUser, isSyncing, syncUser]);

  const isLoading = workosLoading || convexAuthLoading || isSyncing || (isConvexAuthenticated && !convexUser);

  return {
    user: convexUser,
    workosUser,
    isLoading,
    // Use Convex auth state for reliable backend-validated authentication
    isAuthenticated: isConvexAuthenticated,
  };
}
