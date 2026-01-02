# Convex Architecture

## Overview

Ventry uses Convex as its real-time database with automatic TypeScript types, vector search, workflows, and scheduled functions.

---

## Convex Components

Ventry leverages official Convex components for authentication and payments:

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                      CONVEX COMPONENT ARCHITECTURE                          │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌─────────────────────┐         ┌─────────────────────┐                   │
│  │  @workos/convex     │         │  @convex-dev/stripe │                   │
│  │  ────────────────   │         │  ────────────────── │                   │
│  │                     │         │                     │                   │
│  │  • User sync        │         │  • Customer sync    │                   │
│  │  • SSO callbacks    │         │  • Subscription     │                   │
│  │  • Directory sync   │         │    management       │                   │
│  │  • Session mgmt     │         │  • Invoice sync     │                   │
│  │                     │         │  • Webhook handling │                   │
│  └──────────┬──────────┘         └──────────┬──────────┘                   │
│             │                               │                               │
│             └───────────────┬───────────────┘                               │
│                             │                                               │
│                             ▼                                               │
│              ┌──────────────────────────────┐                               │
│              │      CONVEX DATABASE         │                               │
│              │                              │                               │
│              │  Automatic sync keeps        │                               │
│              │  Stripe & WorkOS data        │                               │
│              │  in Convex tables            │                               │
│              └──────────────────────────────┘                               │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### WorkOS Component

Handles authentication, SSO, and directory sync:

```typescript
// convex/auth.config.ts
import { WorkOS } from "@workos/convex";

export const workos = new WorkOS({
  clientId: process.env.WORKOS_CLIENT_ID,
  apiKey: process.env.WORKOS_API_KEY,
});
```

### Stripe Component

Handles billing, subscriptions, and payments:

```typescript
// convex/billing.ts
import { Stripe } from "@convex-dev/stripe";

export const stripe = new Stripe({
  secretKey: process.env.STRIPE_SECRET_KEY,
});
```

---

## Convex Workflows

Long-running processes use Convex Workflows for reliability:

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         CONVEX WORKFLOWS                                    │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  DOCUMENT PROCESSING WORKFLOW                                               │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │  1. Upload document                                                 │   │
│  │  2. Extract text (PDF, DOCX, etc.)                                  │   │
│  │  3. Chunk into segments                                             │   │
│  │  4. Generate embeddings (batched)                                   │   │
│  │  5. Store in vector index                                           │   │
│  │  6. Update document status                                          │   │
│  │                                                                     │   │
│  │  • Automatically resumes if interrupted                             │   │
│  │  • Progress tracked in workflow state                               │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  LEAD QUALIFICATION WORKFLOW                                                │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │  1. Conversation completed                                          │   │
│  │  2. Analyze transcript with AI                                      │   │
│  │  3. Extract contact info, intent, urgency                           │   │
│  │  4. Calculate qualification score                                   │   │
│  │  5. Update lead record                                              │   │
│  │  6. Trigger notifications (email, SMS)                              │   │
│  │  7. Schedule callback reminders                                     │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  SCHEDULED FUNCTIONS                                                        │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │  • Callback reminders (send at scheduled time)                      │   │
│  │  • Usage aggregation (nightly rollup)                               │   │
│  │  • Invoice generation (monthly)                                     │   │
│  │  • Analytics computation (hourly)                                   │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Document Processing Workflow

```typescript
// convex/workflows/documentProcessing.ts
import { workflow } from "convex/workflows";

export const processDocument = workflow({
  args: { documentId: v.id("knowledgeDocuments") },
  handler: async (ctx, args) => {
    const doc = await ctx.runQuery(api.documents.get, { id: args.documentId });

    // 1. Extract text
    const text = await ctx.runAction(api.documents.extractText, {
      storageId: doc.storageId,
      type: doc.type,
    });

    // 2. Chunk into segments
    const chunks = chunkText(text, { maxSize: 500, overlap: 50 });

    // 3. Generate embeddings (batched)
    for (let i = 0; i < chunks.length; i += 10) {
      const batch = chunks.slice(i, i + 10);
      const embeddings = await ctx.runAction(api.ai.generateEmbeddings, {
        texts: batch.map(c => c.text)
      });

      // 4. Store chunks
      for (let j = 0; j < batch.length; j++) {
        await ctx.runMutation(api.knowledge.insertChunk, {
          documentId: args.documentId,
          botId: doc.botId,
          content: batch[j].text,
          embedding: embeddings[j],
          metadata: batch[j].metadata,
        });
      }
    }

    // 5. Update status
    await ctx.runMutation(api.documents.updateStatus, {
      id: args.documentId,
      status: "ready",
      chunkCount: chunks.length,
    });
  },
});
```

---

## HTTP Actions & Webhooks

External services communicate via Convex HTTP actions:

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         HTTP ACTIONS                                        │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  TWILIO WEBHOOKS                                                            │
│  ─────────────────                                                          │
│  POST /twilio/voice/incoming    → Handle inbound call                      │
│  POST /twilio/voice/status      → Call status updates                      │
│  POST /twilio/sms/incoming      → Handle inbound SMS                       │
│  POST /twilio/whatsapp/incoming → Handle WhatsApp messages                 │
│                                                                             │
│  STRIPE WEBHOOKS (via Convex Component)                                     │
│  ─────────────────────────────────────                                      │
│  Automatically handled by @convex-dev/stripe:                              │
│  • checkout.session.completed                                              │
│  • customer.subscription.created/updated/deleted                           │
│  • invoice.paid/payment_failed                                             │
│                                                                             │
│  WORKOS WEBHOOKS (via Convex Component)                                     │
│  ─────────────────────────────────────                                      │
│  Automatically handled by @workos/convex:                                  │
│  • directory_user.created/updated/deleted                                  │
│  • directory_group.created/updated/deleted                                 │
│                                                                             │
│  WIDGET API                                                                 │
│  ──────────                                                                 │
│  POST /widget/message      → Send message from web widget                  │
│  GET  /widget/history      → Get conversation history                      │
│  WS   /widget/stream       → Real-time message streaming                   │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Twilio Webhook Example

```typescript
// convex/http.ts
import { httpRouter } from "convex/server";
import { httpAction } from "./_generated/server";

const http = httpRouter();

http.route({
  path: "/twilio/voice/incoming",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    const formData = await request.formData();
    const to = formData.get("To") as string;
    const from = formData.get("From") as string;

    // Look up channel
    const channel = await ctx.runQuery(api.channels.getByPhone, {
      phoneNumber: to,
    });

    if (!channel) {
      return new Response(
        `<Response><Say>Sorry, this number is not configured.</Say></Response>`,
        { headers: { "Content-Type": "text/xml" } }
      );
    }

    // Start conversation
    const result = await ctx.runAction(api.conversations.startCall, {
      channelId: channel._id,
      callerNumber: from,
    });

    return new Response(result.twiml, {
      headers: { "Content-Type": "text/xml" },
    });
  }),
});

export default http;
```

---

## Vector Search for RAG

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                      CONVEX VECTOR SEARCH                                   │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  knowledgeChunks table with vectorIndex:                                   │
│                                                                             │
│  .vectorIndex("embedding", {                                               │
│    vectorField: "embedding",                                               │
│    dimensions: 1536,           // OpenAI ada-002 dimensions                │
│    filterFields: ["botId"]     // Filter by bot for multi-tenant           │
│  })                                                                        │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Schema Definition

```typescript
// convex/schema.ts
knowledgeChunks: defineTable({
  documentId: v.id("knowledgeDocuments"),
  botId: v.id("bots"),
  content: v.string(),
  embedding: v.array(v.float64()),
  metadata: v.object({
    pageNumber: v.optional(v.number()),
    section: v.optional(v.string()),
  }),
})
  .index("botId", ["botId"])
  .index("documentId", ["documentId"])
  .vectorIndex("embedding", {
    vectorField: "embedding",
    dimensions: 1536,
    filterFields: ["botId"],
  }),
```

### Query Pattern

```typescript
// convex/knowledge.ts
export const search = query({
  args: {
    botId: v.id("bots"),
    queryEmbedding: v.array(v.float64()),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const results = await ctx.db
      .query("knowledgeChunks")
      .withIndex("embedding", (q) =>
        q
          .vector(args.queryEmbedding, args.limit ?? 5)
          .filter("botId", args.botId)
      )
      .collect();

    return results.map((r) => ({
      content: r.content,
      score: r._score,
      metadata: r.metadata,
    }));
  },
});
```

---

## Scheduled Functions

```typescript
// convex/crons.ts
import { cronJobs } from "convex/server";

const crons = cronJobs();

// Nightly usage aggregation
crons.daily(
  "aggregate-usage",
  { hourUTC: 2 }, // 2 AM UTC
  api.usage.aggregateDaily
);

// Hourly analytics computation
crons.hourly(
  "compute-analytics",
  { minuteUTC: 0 },
  api.analytics.computeHourly
);

export default crons;
```

### Callback Reminders

```typescript
// convex/reminders.ts
export const scheduleCallback = mutation({
  args: {
    leadId: v.id("leads"),
    callbackTime: v.number(),
  },
  handler: async (ctx, args) => {
    await ctx.scheduler.runAt(
      args.callbackTime,
      api.reminders.sendCallbackReminder,
      { leadId: args.leadId }
    );
  },
});

export const sendCallbackReminder = action({
  args: { leadId: v.id("leads") },
  handler: async (ctx, args) => {
    const lead = await ctx.runQuery(api.leads.get, { id: args.leadId });
    const org = await ctx.runQuery(api.orgs.get, { id: lead.orgId });

    // Send SMS to org owner
    await sendSMS({
      to: org.ownerPhone,
      message: `Reminder: Call ${lead.name} about ${lead.aiSummary}`,
    });

    // Send email
    await sendEmail({
      to: org.ownerEmail,
      subject: `Callback Reminder: ${lead.name}`,
      body: renderCallbackEmail(lead),
    });
  },
});
```

---

## Real-time Subscriptions

Convex provides automatic real-time updates:

```typescript
// React component
function LeadList({ orgId }: { orgId: Id<"organizations"> }) {
  // Automatically re-renders when data changes
  const leads = useQuery(api.leads.listByOrg, { orgId });

  return (
    <ul>
      {leads?.map((lead) => (
        <LeadRow key={lead._id} lead={lead} />
      ))}
    </ul>
  );
}
```

No additional configuration needed - changes are pushed to connected clients automatically.
