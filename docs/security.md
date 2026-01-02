# Security

## Overview

Ventry implements multiple layers of security to protect user data, ensure proper authorization, and maintain system integrity.

---

## Security Model

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         SECURITY MODEL                                      │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  AUTHENTICATION                                                             │
│  • All auth flows through WorkOS                                            │
│  • JWT tokens validated by Convex                                           │
│  • Sessions managed server-side                                             │
│                                                                             │
│  AUTHORIZATION                                                              │
│  • Row-level security in Convex queries                                     │
│  • Agency membership checked on every request                               │
│  • Org access verified against member.orgAccess[]                          │
│                                                                             │
│  DATA ISOLATION                                                             │
│  • All queries filtered by orgId or agencyId                               │
│  • No cross-tenant data leakage possible                                   │
│  • Vector search filtered by botId                                         │
│                                                                             │
│  API SECURITY                                                               │
│  • Webhook signature verification (Twilio, Stripe)                         │
│  • Rate limiting on public endpoints                                       │
│  • API keys for enterprise integrations                                    │
│                                                                             │
│  SENSITIVE DATA                                                             │
│  • PII encrypted at rest (Convex default)                                  │
│  • Call recordings stored securely in Twilio                               │
│  • Payment info never touches our servers (Stripe)                         │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Authentication

### WorkOS Integration

All authentication flows through WorkOS:

```typescript
// convex/auth.ts
import { WorkOS } from "@workos/convex";

export const workos = new WorkOS({
  clientId: process.env.WORKOS_CLIENT_ID,
  apiKey: process.env.WORKOS_API_KEY,
});

// Verify session
export const getSession = query({
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;

    const user = await ctx.db
      .query("users")
      .withIndex("workosUserId", (q) => q.eq("workosUserId", identity.subject))
      .first();

    return user;
  },
});
```

### Supported Auth Methods

| Method | Description | Use Case |
|--------|-------------|----------|
| Email + Password | Standard authentication | Individual users |
| Magic Link | Passwordless email | Simple onboarding |
| Google OAuth | Social login | Quick signup |
| SSO (SAML/OIDC) | Enterprise single sign-on | Large organizations |

### Enterprise SSO

For enterprise customers:

1. Configure SSO in WorkOS dashboard
2. Connect identity provider (Azure AD, Okta, etc.)
3. Enable directory sync for automatic user provisioning
4. Map groups to org access

---

## Authorization

### Row-Level Security

Every Convex query validates user access:

```typescript
// convex/leads.ts
export const listByOrg = query({
  args: { orgId: v.id("organizations") },
  handler: async (ctx, args) => {
    // 1. Get current user
    const user = await getAuthenticatedUser(ctx);
    if (!user) throw new Error("Not authenticated");

    // 2. Verify org access
    const hasAccess = await verifyOrgAccess(ctx, user._id, args.orgId);
    if (!hasAccess) throw new Error("Access denied");

    // 3. Return filtered data
    return await ctx.db
      .query("leads")
      .withIndex("orgId", (q) => q.eq("orgId", args.orgId))
      .collect();
  },
});
```

### Access Verification

```typescript
// convex/lib/auth.ts
export async function verifyOrgAccess(
  ctx: QueryCtx,
  userId: Id<"users">,
  orgId: Id<"organizations">
): Promise<boolean> {
  // Check direct org membership
  const orgMember = await ctx.db
    .query("members")
    .withIndex("userOrg", (q) =>
      q.eq("userId", userId).eq("orgId", orgId)
    )
    .first();

  if (orgMember) return true;

  // Check agency membership with org access
  const agencyMembers = await ctx.db
    .query("members")
    .withIndex("userId", (q) => q.eq("userId", userId))
    .filter((q) => q.neq(q.field("agencyId"), undefined))
    .collect();

  for (const member of agencyMembers) {
    if (member.role === "agency_owner") {
      // Agency owners can access all orgs in their agency
      const org = await ctx.db.get(orgId);
      if (org?.agencyId === member.agencyId) return true;
    } else if (member.orgAccess) {
      // Check specific org access
      const access = member.orgAccess.find((a) => a.orgId === orgId);
      if (access) return true;
    }
  }

  return false;
}
```

---

## Data Isolation

### Multi-Tenant Security

Data is strictly isolated between tenants:

```typescript
// All queries must include tenant filter
export const getLeads = query({
  args: { orgId: v.id("organizations") },
  handler: async (ctx, args) => {
    // Always filter by orgId - never return all leads
    return await ctx.db
      .query("leads")
      .withIndex("orgId", (q) => q.eq("orgId", args.orgId))
      .collect();
  },
});

// Vector search also filtered
export const searchKnowledge = query({
  args: {
    botId: v.id("bots"),
    query: v.array(v.float64()),
  },
  handler: async (ctx, args) => {
    // Vector search filtered by botId
    return await ctx.db
      .query("knowledgeChunks")
      .withIndex("embedding", (q) =>
        q.vector(args.query, 5).filter("botId", args.botId)
      )
      .collect();
  },
});
```

### Index-Based Filtering

Every table that contains tenant data has appropriate indexes:

```typescript
// convex/schema.ts
leads: defineTable({...})
  .index("orgId", ["orgId"])      // Required for tenant isolation
  .index("botId", ["botId"])
  .index("status", ["status"]),

conversations: defineTable({...})
  .index("botId", ["botId"])      // Required for tenant isolation
  .index("leadId", ["leadId"]),
```

---

## API Security

### Webhook Verification

All incoming webhooks are verified:

```typescript
// convex/http.ts
import { validateTwilioSignature } from "./lib/twilio";

http.route({
  path: "/twilio/voice/incoming",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    // Verify Twilio signature
    const signature = request.headers.get("X-Twilio-Signature");
    const body = await request.text();

    if (!validateTwilioSignature(signature, body, process.env.TWILIO_AUTH_TOKEN)) {
      return new Response("Invalid signature", { status: 401 });
    }

    // Process webhook...
  }),
});
```

### Rate Limiting

Public endpoints are rate limited:

```typescript
// convex/http.ts
import { rateLimit } from "./lib/rateLimit";

http.route({
  path: "/widget/message",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    // Rate limit by IP
    const clientIp = request.headers.get("CF-Connecting-IP");
    const limited = await rateLimit(clientIp, {
      windowMs: 60000,    // 1 minute
      maxRequests: 30,    // 30 requests per minute
    });

    if (limited) {
      return new Response("Rate limit exceeded", { status: 429 });
    }

    // Process message...
  }),
});
```

### API Keys

Enterprise customers use API keys:

```typescript
// convex/http.ts
http.route({
  path: "/api/v1/leads",
  method: "GET",
  handler: httpAction(async (ctx, request) => {
    // Validate API key
    const apiKey = request.headers.get("X-API-Key");
    const keyData = await ctx.runQuery(api.apiKeys.validate, { key: apiKey });

    if (!keyData) {
      return new Response("Invalid API key", { status: 401 });
    }

    // API key is scoped to an org
    const leads = await ctx.runQuery(api.leads.listByOrg, {
      orgId: keyData.orgId,
    });

    return new Response(JSON.stringify(leads), {
      headers: { "Content-Type": "application/json" },
    });
  }),
});
```

---

## Sensitive Data Handling

### PII Protection

- User data encrypted at rest (Convex default)
- Minimal data collection (only what's needed)
- Data retention policies configurable per org

### Call Recordings

- Stored in Twilio (not in Ventry database)
- Accessible via secure URLs with expiration
- Retention configurable in Twilio console

### Payment Data

- All payment processing through Stripe
- No card numbers stored in Ventry
- PCI compliance handled by Stripe

---

## Security Checklist

### Development

- [ ] All queries filter by tenant (orgId/agencyId)
- [ ] Access control verified before data operations
- [ ] Webhook signatures validated
- [ ] API keys properly scoped
- [ ] Sensitive data not logged

### Deployment

- [ ] Environment variables secured
- [ ] HTTPS enforced
- [ ] CORS configured correctly
- [ ] Rate limiting enabled
- [ ] Error messages don't leak information

### Operations

- [ ] Regular security audits
- [ ] Dependency updates monitored
- [ ] Access logs reviewed
- [ ] Incident response plan documented
