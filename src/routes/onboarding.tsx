import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery } from "convex/react";
import { useState } from "react";
import { api } from "../../convex/_generated/api";
import { useCurrentUser } from "@/hooks/use-current-user";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { MessageSquare } from "lucide-react";

export const Route = createFileRoute("/onboarding")({
  component: OnboardingPage,
});

function OnboardingPage() {
  return (
    <ProtectedRoute>
      <OnboardingContent />
    </ProtectedRoute>
  );
}

function OnboardingContent() {
  const { user } = useCurrentUser();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createOrg = useMutation(api.organizations.create);
  const slugAvailable = useQuery(
    api.organizations.isSlugAvailable,
    slug.length >= 3 ? { slug } : "skip"
  );

  // Generate slug from name
  const handleNameChange = (value: string) => {
    setName(value);
    // Auto-generate slug from name
    const generatedSlug = value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    setSlug(generatedSlug);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !name || !slug) return;

    setIsSubmitting(true);
    setError(null);

    try {
      const orgId = await createOrg({
        name,
        slug,
        ownerId: user._id,
      });
      navigate({ to: "/org/$orgId", params: { orgId } });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create organization");
    } finally {
      setIsSubmitting(false);
    }
  };

  const isSlugValid = slug.length >= 3 && /^[a-z0-9-]+$/.test(slug);
  const canSubmit = name.length >= 2 && isSlugValid && slugAvailable === true && !isSubmitting;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-background to-muted/20 p-4">
      <Card className="w-full max-w-lg">
        <CardHeader className="text-center">
          <div className="inline-flex items-center gap-2 mb-4 justify-center">
            <MessageSquare className="h-8 w-8 text-primary" />
            <span className="font-bold text-2xl">Ventry</span>
          </div>
          <CardTitle className="text-2xl font-bold">Create your organization</CardTitle>
          <CardDescription>
            Set up your first organization to start capturing leads
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="name">Organization Name</Label>
              <Input
                id="name"
                type="text"
                placeholder="My Business"
                value={name}
                onChange={(e) => handleNameChange(e.target.value)}
                required
                minLength={2}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="slug">URL Slug</Label>
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground text-sm">ventry.io/</span>
                <Input
                  id="slug"
                  type="text"
                  placeholder="my-business"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
                  required
                  minLength={3}
                  pattern="^[a-z0-9-]+$"
                />
              </div>
              {slug.length >= 3 && (
                <p className={`text-sm ${slugAvailable ? "text-green-600" : "text-red-600"}`}>
                  {slugAvailable === undefined
                    ? "Checking availability..."
                    : slugAvailable
                      ? "Slug is available"
                      : "Slug is already taken"}
                </p>
              )}
            </div>

            {error && (
              <p className="text-sm text-red-600 bg-red-50 dark:bg-red-900/20 p-3 rounded-md">
                {error}
              </p>
            )}

            <Button
              type="submit"
              className="w-full"
              size="lg"
              disabled={!canSubmit}
            >
              {isSubmitting ? "Creating..." : "Create Organization"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
