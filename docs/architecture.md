# System Architecture

## Overview

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           VENTRY PLATFORM                                   │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌─────────────┐    ┌─────────────┐    ┌─────────────┐    ┌─────────────┐  │
│  │   WorkOS    │    │   Convex    │    │   Twilio    │    │   Stripe    │  │
│  │    Auth     │    │  Database   │    │   Comms     │    │  Payments   │  │
│  │  (SSO/Dir)  │    │ (Real-time) │    │(Voice/SMS)  │    │ (Billing)   │  │
│  └──────┬──────┘    └──────┬──────┘    └──────┬──────┘    └──────┬──────┘  │
│         │                  │                  │                  │          │
│         │    Convex        │                  │      Convex      │          │
│         │   Component      │                  │     Component    │          │
│         └──────────────────┼──────────────────┼──────────────────┘          │
│                            │                  │                             │
│                   ┌────────┴──────────────────┴────────┐                    │
│                   │       VENTRY CORE ENGINE           │                    │
│                   │  ┌──────────────────────────────┐  │                    │
│                   │  │  AI Conversation Manager     │  │                    │
│                   │  │  Lead Qualification Engine   │  │                    │
│                   │  │  Multi-Channel Router        │  │                    │
│                   │  │  RAG Knowledge Base          │  │                    │
│                   │  │  Convex Workflows            │  │                    │
│                   │  └──────────────────────────────┘  │                    │
│                   └────────────────────────────────────┘                    │
│                                    │                                        │
│         ┌──────────────────────────┼──────────────────────────┐             │
│         │                          │                          │             │
│    ┌────┴────┐              ┌──────┴──────┐            ┌──────┴──────┐      │
│    │  Phone  │              │    SMS /    │            │    Web /    │      │
│    │  Calls  │              │  WhatsApp   │            │    Chat     │      │
│    └─────────┘              └─────────────┘            └─────────────┘      │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Core Integrations

| Integration | Purpose | Convex Component |
|-------------|---------|------------------|
| **WorkOS** | Authentication, SSO, Directory Sync | `@workos/convex` |
| **Stripe** | Billing, Subscriptions, Payment Links | `@convex-dev/stripe` |
| **Twilio** | Voice calls, SMS, WhatsApp | Custom HTTP actions |
| **Claude/OpenAI** | AI conversation, lead qualification | Custom integration |

---

## Integration Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                            VENTRY CORE                                      │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                    INTEGRATION LAYER                                │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│       │              │              │              │              │         │
│       ▼              ▼              ▼              ▼              ▼         │
│  ┌─────────┐   ┌─────────┐   ┌─────────┐   ┌─────────┐   ┌─────────┐       │
│  │ COMMS   │   │   AI    │   │ PAYMENT │   │   CRM   │   │CALENDAR │       │
│  └────┬────┘   └────┬────┘   └────┬────┘   └────┬────┘   └────┬────┘       │
│       │             │             │             │             │             │
│       ▼             ▼             ▼             ▼             ▼             │
│  ┌─────────┐   ┌─────────┐   ┌─────────┐   ┌─────────┐   ┌─────────┐       │
│  │ Twilio  │   │ Claude  │   │ Stripe  │   │Hubspot  │   │ Google  │       │
│  │ Vonage  │   │ OpenAI  │   │ Connect │   │Salesfrc │   │ Cal.com │       │
│  │ Telnyx  │   │ Gemini  │   │         │   │ Zoho    │   │ Calendly│       │
│  └─────────┘   └─────────┘   └─────────┘   └─────────┘   └─────────┘       │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Channel Integrations

| Channel | Capability | Setup Requirements |
|---------|------------|-------------------|
| Phone | Inbound + Outbound | Phone number purchase |
| SMS | Inbound + Outbound | Phone number (same as voice) |
| WhatsApp | Inbound + Outbound | WhatsApp Business API approval |
| Web Chat | Inbound only | Embed widget on website |
| Facebook | Inbound only | FB Page + App connection |
| Instagram | Inbound only | IG Business + FB App |

---

## AI Provider Abstraction

```typescript
interface AIProvider {
  generateResponse(messages, context, config): Promise<Response>
  generateEmbedding(text): Promise<number[]>
  analyzeConversation(transcript): Promise<LeadQualification>
}

// Implementations:
// ├── ClaudeProvider (primary, best for conversation)
// ├── OpenAIProvider (fallback, embeddings)
// └── GeminiProvider (cost-effective option)
```

---

## Tech Stack Summary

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
