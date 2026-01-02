# Ventry Documentation

Ventry is a multi-tenant SaaS platform enabling organizations to capture leads through AI-powered communication channels (phone, SMS, WhatsApp, web chat).

## Core Value Proposition

When a customer calls a business after hours (e.g., a plumber at 8:30 PM), an AI agent answers, qualifies the lead, captures contact information, and schedules a callback for the next business day.

---

## Documentation Index

### Architecture & Design

| Document | Description |
|----------|-------------|
| [Architecture](./architecture.md) | System overview, integrations, tech stack |
| [Multi-Tenancy](./multi-tenancy.md) | Agencies, organizations, hierarchy, transfers |
| [Permissions](./permissions.md) | Roles, permission matrix, SSO/directory sync |
| [Entities](./entities.md) | Data model, entity relationships, Convex schema |

### User Flows

| Document | Description |
|----------|-------------|
| [Inbound Call Flow](./flows/inbound-call.md) | Phone call handling with conversation example |
| [Messaging Flow](./flows/messaging.md) | SMS, WhatsApp, web chat handling |
| [Lead Qualification](./flows/lead-qualification.md) | Scoring and qualification engine |
| [Billing Flow](./flows/billing.md) | Payment links, subscriptions, money flow |

### Features

| Document | Description |
|----------|-------------|
| [Bot Configuration](./bot-configuration.md) | Bot builder, RAG knowledge base, channels |
| [Dashboard](./dashboard.md) | UI layouts for agencies vs individual orgs |
| [Routes](./routes.md) | Application routes structure |

### Technical

| Document | Description |
|----------|-------------|
| [Convex](./convex.md) | Convex features, workflows, vector search, HTTP actions |
| [Security](./security.md) | Authentication, authorization, data isolation |

---

## Tech Stack

| Layer | Technology | Purpose |
|-------|------------|---------|
| **Frontend** | TanStack Start + React 19 | Full-stack framework with SSR |
| **Styling** | Tailwind CSS 4 + Shadcn/ui | Component library |
| **Database** | Convex | Real-time database with TypeScript |
| **Auth** | WorkOS (via Convex component) | Enterprise SSO + Directory Sync |
| **Payments** | Stripe (via Convex component) | Subscriptions + Payment Links |
| **Voice/SMS** | Twilio | Inbound/outbound communications |
| **AI** | Claude (primary), OpenAI (embeddings) | Conversation + RAG |
| **Hosting** | Cloudflare Workers | Edge deployment |
| **Monitoring** | Sentry | Error tracking + tracing |

---

## Quick Links

- [Convex Dashboard](https://dashboard.convex.dev)
- [WorkOS Dashboard](https://dashboard.workos.com)
- [Stripe Dashboard](https://dashboard.stripe.com)
- [Twilio Console](https://console.twilio.com)
