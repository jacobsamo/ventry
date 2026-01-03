import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { useCurrentUser } from "@/hooks/use-current-user";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { MessageSquare, Bot, Users, LogOut } from "lucide-react";
import { useAuth } from "@workos-inc/authkit-react";

export const Route = createFileRoute("/org/$orgId/")({
  component: OrgDashboardPage,
});

function OrgDashboardPage() {
  return (
    <ProtectedRoute>
      <OrgDashboardContent />
    </ProtectedRoute>
  );
}

function OrgDashboardContent() {
  const { orgId } = Route.useParams();
  const { user } = useCurrentUser();
  const { signOut } = useAuth();

  const org = useQuery(api.organizations.get, { id: orgId });

  if (!org) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">Loading organization...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-background/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <MessageSquare className="h-6 w-6 text-primary" />
              <span className="font-bold text-xl">Ventry</span>
            </div>
            <span className="text-muted-foreground">/</span>
            <span className="font-medium">{org.name}</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">{user?.email}</span>
            <Button variant="ghost" size="sm" onClick={() => signOut()}>
              <LogOut className="h-4 w-4 mr-2" />
              Sign Out
            </Button>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Welcome to {org.name}</h1>
          <p className="text-muted-foreground">
            Your AI-powered lead capture is ready to go. Let's set up your first bot.
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Today's Leads</CardDescription>
              <CardTitle className="text-3xl">0</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Active Conversations</CardDescription>
              <CardTitle className="text-3xl">0</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Active Bots</CardDescription>
              <CardTitle className="text-3xl">0</CardTitle>
            </CardHeader>
          </Card>
        </div>

        {/* Getting Started */}
        <Card>
          <CardHeader>
            <CardTitle>Get Started</CardTitle>
            <CardDescription>
              Create your first AI bot to start capturing leads
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row gap-4">
              <Button disabled>
                <Bot className="h-4 w-4 mr-2" />
                Create Your First Bot
                <span className="ml-2 text-xs bg-primary-foreground/20 px-2 py-0.5 rounded">Coming Soon</span>
              </Button>
              <Button variant="outline" disabled>
                <Users className="h-4 w-4 mr-2" />
                View Leads
                <span className="ml-2 text-xs bg-muted px-2 py-0.5 rounded">Coming Soon</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
