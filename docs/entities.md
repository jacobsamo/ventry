# Data Model & Entities

## Overview

Ventry uses a unified schema approach where Zod schemas defined in `src/zod-schemas/` serve as the single source of truth for:
- Convex database schema
- API validation
- Frontend form validation
- Type inference

This eliminates duplication between backend and frontend validation logic.

---

## Entity Relationship Diagram

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                        ENTITY RELATIONSHIPS                                 │
└─────────────────────────────────────────────────────────────────────────────┘

                              IDENTITY & ACCESS

┌──────────────┐         ┌──────────────┐         ┌──────────────┐
│    users     │◄────────│   members    │────────►│   agencies   │
├──────────────┤   1:M   ├──────────────┤   M:1   ├──────────────┤
│ _id          │         │ _id          │         │ _id          │
│ workosUserId │         │ userId       │         │ name         │
│ email        │         │ agencyId     │         │ slug         │
│ name         │         │ agencyRole   │         │ ssoEnabled   │
│ avatarUrl    │         │ orgAccess[]  │         │ directorySyncId│
└──────────────┘         │ invitedBy    │         │ stripeCustomerId│
                         └──────────────┘         └──────┬───────┘
                                                         │
                                                         │ 1:M
                                                         ▼
                                                  ┌──────────────┐
                                                  │organizations │
                                                  ├──────────────┤
                                                  │ _id          │
                                                  │ agencyId     │
                                                  │ name         │
                                                  │ slug         │
                                                  │ settings     │
                                                  │ transferredAt│
                                                  └──────┬───────┘
                                                         │
                              ┌───────────────────────────┘
                              │ 1:M
                              ▼

                             CORE ENTITIES

┌──────────────┐         ┌──────────────┐         ┌──────────────┐
│   channels   │◄────────│    bots      │────────►│    leads     │
├──────────────┤   M:1   ├──────────────┤   1:M   ├──────────────┤
│ _id          │         │ _id          │         │ _id          │
│ botId        │         │ orgId        │         │ botId        │
│ type         │         │ name         │         │ orgId        │
│ config       │         │ personality  │         │ name         │
│ status       │         │ instructions │         │ email        │
│ externalId   │         │ ragEnabled   │         │ phone        │
└──────────────┘         │ aiProvider   │         │ status       │
                         │ goals[]      │         │ priority     │
                         └──────┬───────┘         │ qualScore    │
                                │                 │ assignedTo   │
                                │ 1:M             └──────┬───────┘
                                ▼                        │ 1:M
       ┌──────────────┐  ┌──────────────┐                ▼
       │  knowledge   │  │  knowledge   │         ┌──────────────┐
       │  Documents   │  │   Chunks     │         │conversations │
       ├──────────────┤  ├──────────────┤         ├──────────────┤
       │ _id          │  │ _id          │         │ _id          │
       │ botId        │  │ botId        │         │ leadId       │
       │ name         │  │ documentId   │         │ channelId    │
       │ type         │  │ content      │         │ status       │
       │ status       │  │ embedding[]  │         │ duration     │
       └──────────────┘  └──────────────┘         │ recordingUrl │
                                                  └──────┬───────┘
                                                         │ 1:M
                                                         ▼
                                                  ┌──────────────┐
                                                  │   messages   │
                                                  ├──────────────┤
                                                  │ _id          │
                                                  │ conversationId│
                                                  │ role         │
                                                  │ content      │
                                                  │ metadata     │
                                                  └──────────────┘

                              BILLING

┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐
│subscriptions │  │   invoices   │  │payment_links │  │usageRecords  │
├──────────────┤  ├──────────────┤  ├──────────────┤  ├──────────────┤
│ orgId        │  │ orgId        │  │ agencyId     │  │ orgId        │
│ stripeSubId  │  │ stripeInvId  │  │ targetOrgId  │  │ botId        │
│ status       │  │ status       │  │ amount       │  │ period       │
│ currentPeriod│  │ amountDue    │  │ description  │  │ metrics      │
└──────────────┘  └──────────────┘  │ stripeUrl    │  └──────────────┘
                                    │ platformFee  │
                                    └──────────────┘
```

---

## Zod Schema Architecture

### File Structure

```
src/zod-schemas/
├── helpers.ts          # zodTable helper function
├── users.ts            # User schema
├── agencies.ts         # Agency schema
├── organizations.ts    # Organization schema
├── members.ts          # Member & permissions schemas
├── bots.ts             # Bot configuration schema
├── channels.ts         # Channel schema
├── knowledge.ts        # Knowledge base schemas
├── leads.ts            # Lead schema
├── conversations.ts    # Conversation & message schemas
├── billing.ts          # Billing-related schemas
└── index.ts            # Barrel export
```

### The zodTable Helper

The `zodTable` helper creates unified schemas that work across Convex and the frontend:

```typescript
// src/zod-schemas/helpers.ts
import { zid, zodToConvex } from "convex-helpers/server/zod4";
import { defineTable } from "convex/server";
import * as z from "zod";

export const zodTable = <Table extends string, T extends { [key: string]: z.ZodType }>(
  tableName: Table,
  schema: T,
) => {
  // Adds _id, _creationTime, and updatedAt automatically
  const fullSchema = z.object({
    ...schema,
    _id: zid(tableName),
    _creationTime: z.number(),
    updatedAt: z.iso.datetime().default(new Date().toISOString()),
  });

  const insertSchema = fullSchema.partial({
    _id: true,
    _creationTime: true,
    updatedAt: true,
  });

  const updateSchema = fullSchema
    .omit({ _id: true, _creationTime: true })
    .partial();

  return {
    tableName,
    schema: fullSchema,      // Full schema with system fields
    insertSchema,            // For creating new records
    updateSchema,            // For partial updates
    table: () => defineTable(zodToConvex(fullSchema)),
  };
};
```

---

## Schema Definitions

### Users

```typescript
// src/zod-schemas/users.ts
import { zodTable } from "./helpers";
import * as z from "zod";

export const usersTable = zodTable("users", {
  workosUserId: z.string().describe("WorkOS user identifier"),
  email: z.string().email(),
  name: z.string(),
  avatarUrl: z.string().url().optional(),
});

export type User = z.infer<typeof usersTable.schema>;
export type InsertUser = z.infer<typeof usersTable.insertSchema>;
export type UpdateUser = z.infer<typeof usersTable.updateSchema>;
```

### Agencies

```typescript
// src/zod-schemas/agencies.ts
export const agenciesTable = zodTable("agencies", {
  name: z.string().min(1),
  slug: z.string().min(1).regex(/^[a-z0-9-]+$/),
  ssoEnabled: z.boolean().default(false),
  directorySyncId: z.string().optional(),
  stripeCustomerId: z.string().optional(),
  stripeConnectId: z.string().optional(),
  settings: z.object({
    timezone: z.string().default("America/New_York"),
    defaultCurrency: z.string().default("USD"),
  }).default({}),
});
```

### Organizations

```typescript
// src/zod-schemas/organizations.ts
export const organizationsTable = zodTable("organizations", {
  name: z.string().min(1),
  slug: z.string().min(1).regex(/^[a-z0-9-]+$/),
  agencyId: zid("agencies").optional(),
  transferredAt: z.number().optional(),
  stripeCustomerId: z.string().optional(),
  settings: z.object({
    timezone: z.string().default("America/New_York"),
    defaultCurrency: z.string().default("USD"),
    features: z.array(z.string()).default([]),
  }).default({}),
});
```

### Members & Permissions

```typescript
// src/zod-schemas/members.ts
export const agencyRoleSchema = z.enum([
  "agency_owner",
  "account_manager",
  "agency_viewer",
]);

export const orgRoleSchema = z.enum([
  "org_owner",
  "org_admin",
  "org_member",
]);

export const orgAccessSchema = z.object({
  orgId: zid("organizations"),
  role: orgRoleSchema,
});

export const membersTable = zodTable("members", {
  userId: zid("users"),
  agencyId: zid("agencies").optional(),
  agencyRole: agencyRoleSchema.optional(),
  orgId: zid("organizations").optional(),
  orgRole: orgRoleSchema.optional(),
  orgAccess: z.array(orgAccessSchema).optional(),
  invitedBy: zid("users").optional(),
  invitedAt: z.number().optional(),
  joinedAt: z.number().optional(),
  status: z.enum(["pending", "active", "suspended"]).default("pending"),
});
```

### Bots

```typescript
// src/zod-schemas/bots.ts
export const botGoalSchema = z.enum([
  "capture_contact",
  "understand_problem",
  "schedule_callback",
  "book_appointment",
  "provide_pricing",
  "answer_faqs",
  "transfer_to_human",
]);

export const aiProviderSchema = z.enum(["claude", "openai", "gemini"]);

export const botsTable = zodTable("bots", {
  orgId: zid("organizations"),
  name: z.string().min(1),
  description: z.string().optional(),
  status: z.enum(["draft", "active", "paused"]).default("draft"),
  personality: z.string(),
  openingMessage: z.string(),
  instructions: z.string(),
  goals: z.array(botGoalSchema).default(["capture_contact", "understand_problem"]),
  businessHours: businessHoursSchema.default({}),
  afterHoursBehavior: afterHoursBehaviorSchema.default("capture_lead"),
  afterHoursConfig: afterHoursConfigSchema.optional(),
  ragEnabled: z.boolean().default(true),
  aiProvider: aiProviderSchema.default("claude"),
  aiModel: z.string().default("claude-3-sonnet-20240229"),
  temperature: z.number().min(0).max(1).default(0.7),
  maxTokens: z.number().default(1000),
});
```

### Leads

```typescript
// src/zod-schemas/leads.ts
export const leadStatusSchema = z.enum([
  "new",
  "qualified",
  "contacted",
  "converted",
  "lost",
]);

export const leadPrioritySchema = z.enum(["hot", "warm", "cold"]);

export const leadsTable = zodTable("leads", {
  botId: zid("bots"),
  orgId: zid("organizations"),
  name: z.string().optional(),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  address: z.string().optional(),
  status: leadStatusSchema.default("new"),
  priority: leadPrioritySchema.default("cold"),
  qualificationScore: z.number().min(0).max(100).optional(),
  source: leadSourceSchema,
  aiSummary: z.string().optional(),
  aiInsights: z.object({
    intent: z.string().optional(),
    urgency: z.string().optional(),
    problemDescription: z.string().optional(),
    estimatedValue: z.number().optional(),
  }).optional(),
  notes: z.string().optional(),
  tags: z.array(z.string()).default([]),
  callbackScheduledFor: z.number().optional(),
  assignedTo: zid("users").optional(),
});
```

---

## Convex Schema Integration

The Convex schema imports from the Zod schemas:

```typescript
// convex/schema.ts
import { defineSchema } from "convex/server";
import {
  usersTable,
  agenciesTable,
  organizationsTable,
  membersTable,
  botsTable,
  channelsTable,
  knowledgeDocumentsTable,
  knowledgeChunksTable,
  leadsTable,
  conversationsTable,
  messagesTable,
  subscriptionsTable,
  paymentLinksTable,
  usageRecordsTable,
  invoicesTable,
} from "../src/zod-schemas";

export default defineSchema({
  users: usersTable.table()
    .index("by_workosUserId", ["workosUserId"])
    .index("by_email", ["email"]),

  agencies: agenciesTable.table()
    .index("by_slug", ["slug"])
    .index("by_stripeCustomerId", ["stripeCustomerId"]),

  organizations: organizationsTable.table()
    .index("by_slug", ["slug"])
    .index("by_agencyId", ["agencyId"]),

  members: membersTable.table()
    .index("by_userId", ["userId"])
    .index("by_agencyId", ["agencyId"])
    .index("by_orgId", ["orgId"]),

  bots: botsTable.table()
    .index("by_orgId", ["orgId"])
    .index("by_status", ["status"]),

  // ... remaining tables with indexes
});
```

---

## Using Zod Schemas in Queries/Mutations

### With zodQuery/zodMutation

```typescript
// convex/leads.ts
import { zodMutation, zodQuery } from "./helpers";
import { leadsTable, leadStatusSchema } from "../src/zod-schemas";
import { zid } from "convex-helpers/server/zod4";
import * as z from "zod";

export const create = zodMutation({
  args: leadsTable.insertSchema.omit({ _id: true, _creationTime: true }),
  handler: async (ctx, args) => {
    return await ctx.db.insert("leads", {
      ...args,
      status: args.status ?? "new",
      priority: args.priority ?? "cold",
    });
  },
});

export const updateStatus = zodMutation({
  args: {
    leadId: zid("leads"),
    status: leadStatusSchema,
  },
  handler: async (ctx, { leadId, status }) => {
    await ctx.db.patch(leadId, { status, updatedAt: new Date().toISOString() });
  },
});

export const listByOrg = zodQuery({
  args: {
    orgId: zid("organizations"),
    status: leadStatusSchema.optional(),
  },
  handler: async (ctx, { orgId, status }) => {
    let query = ctx.db
      .query("leads")
      .withIndex("by_orgId", (q) => q.eq("orgId", orgId));

    if (status) {
      query = query.filter((q) => q.eq(q.field("status"), status));
    }

    return await query.collect();
  },
});
```

### Frontend Form Validation

```typescript
// src/components/lead-form.tsx
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { leadsTable, type InsertLead } from "@/zod-schemas";

export function LeadForm() {
  const form = useForm<InsertLead>({
    resolver: zodResolver(leadsTable.insertSchema),
    defaultValues: {
      status: "new",
      priority: "cold",
      tags: [],
    },
  });

  // Form is validated with the same schema as the backend
}
```

---

## Table Indexes

| Table | Indexes |
|-------|---------|
| users | `by_workosUserId`, `by_email` |
| agencies | `by_slug`, `by_stripeCustomerId` |
| organizations | `by_slug`, `by_agencyId`, `by_stripeCustomerId` |
| members | `by_userId`, `by_agencyId`, `by_orgId`, `by_userId_agencyId`, `by_userId_orgId` |
| bots | `by_orgId`, `by_status` |
| channels | `by_botId`, `by_type`, `by_externalId` |
| knowledgeDocuments | `by_botId`, `by_status` |
| knowledgeChunks | `by_botId`, `by_documentId`, `by_embedding` (vector) |
| leads | `by_botId`, `by_orgId`, `by_status`, `by_priority`, `by_assignedTo`, `by_orgId_status` |
| conversations | `by_leadId`, `by_channelId`, `by_botId`, `by_status`, `by_externalCallId` |
| messages | `by_conversationId` |
| subscriptions | `by_orgId`, `by_stripeSubscriptionId`, `by_stripeCustomerId` |
| paymentLinks | `by_createdByAgencyId`, `by_targetOrgId`, `by_status` |
| usageRecords | `by_orgId`, `by_botId`, `by_period`, `by_orgId_period` |
| invoices | `by_orgId`, `by_stripeInvoiceId`, `by_subscriptionId`, `by_status` |

---

## Vector Search Configuration

The `knowledgeChunks` table includes a vector index for RAG:

```typescript
knowledgeChunks: knowledgeChunksTable.table()
  .index("by_botId", ["botId"])
  .index("by_documentId", ["documentId"])
  .vectorIndex("by_embedding", {
    vectorField: "embedding",
    dimensions: 1536,       // OpenAI ada-002 dimensions
    filterFields: ["botId"], // Multi-tenant filtering
  }),
```

Query example:

```typescript
const results = await ctx.db
  .query("knowledgeChunks")
  .withIndex("by_embedding", (q) =>
    q.vector(queryEmbedding, 5)
     .filter("botId", botId)
  )
  .collect();
```
