# Application Routes

## Overview

Routes are organized by access level and context (agency vs org).

---

## Public Routes

```
/                           Landing page
/login                      WorkOS authentication
/signup                     WorkOS signup
/pay/$linkId                Payment link page (Stripe checkout)
/widget/$widgetId           Embeddable chat widget (iframe)
```

### Landing Page (`/`)

- Marketing content
- Feature overview
- Pricing
- Login/signup CTAs

### Payment Link (`/pay/$linkId`)

- Displays payment details
- Stripe checkout integration
- Branded for the agency/org

### Widget (`/widget/$widgetId`)

- Embedded in iframe on client websites
- Full chat interface
- Connected to bot via WebSocket

---

## Authenticated Routes

```
/dashboard                  Main dashboard (redirects based on context)
```

The `/dashboard` route redirects users to the appropriate location:
- Agency members → `/agency`
- Individual org owners → `/org/$orgId`

---

## Agency Routes

Available to users who are part of an agency.

```
AGENCY OVERVIEW
─────────────────────────────────────────────────────────────
/agency                     Agency overview dashboard
/agency/orgs                All organizations list
/agency/orgs/new            Create new organization

TEAM MANAGEMENT
─────────────────────────────────────────────────────────────
/agency/team                Team management
/agency/team/invite         Invite team members
/agency/team/$memberId      Edit member permissions

BILLING
─────────────────────────────────────────────────────────────
/agency/billing             Agency billing & invoices
/agency/billing/links       Payment links for clients
/agency/billing/links/new   Create payment link

SETTINGS
─────────────────────────────────────────────────────────────
/agency/settings            Agency settings
/agency/settings/sso        SSO configuration
/agency/settings/directory  Directory sync setup
```

### Route Details

| Route | Description | Permission |
|-------|-------------|------------|
| `/agency` | Agency dashboard with aggregate metrics | All agency members |
| `/agency/orgs` | List all managed organizations | All agency members (filtered by access) |
| `/agency/orgs/new` | Create new organization form | Agency Owner only |
| `/agency/team` | View and manage team members | Agency Owner, Admin |
| `/agency/team/invite` | Invite new team members | Agency Owner, Admin |
| `/agency/billing` | Billing overview and invoices | Agency Owner |
| `/agency/billing/links` | Create/manage payment links | Agency Owner |
| `/agency/settings/sso` | Configure SSO provider | Agency Owner |
| `/agency/settings/directory` | Configure directory sync | Agency Owner |

---

## Organization Routes

Available to users with access to a specific organization.

```
ORG DASHBOARD
─────────────────────────────────────────────────────────────
/org/$orgId                 Org dashboard/overview

BOTS
─────────────────────────────────────────────────────────────
/org/$orgId/bots            Bot list
/org/$orgId/bots/new        Create new bot
/org/$orgId/bots/$botId     Bot detail & settings
/org/$orgId/bots/$botId/channels    Channel management
/org/$orgId/bots/$botId/knowledge   Knowledge base (RAG)
/org/$orgId/bots/$botId/test        Test conversation

LEADS
─────────────────────────────────────────────────────────────
/org/$orgId/leads           Lead list
/org/$orgId/leads/$leadId   Lead detail + conversation history

CONVERSATIONS
─────────────────────────────────────────────────────────────
/org/$orgId/conversations   All conversations
/org/$orgId/conversations/$convId   Conversation detail

ANALYTICS & SETTINGS
─────────────────────────────────────────────────────────────
/org/$orgId/analytics       Performance analytics
/org/$orgId/settings        Org settings
/org/$orgId/settings/integrations   Third-party integrations
/org/$orgId/billing         Billing (if not agency-managed)
```

### Route Details

| Route | Description | Permission |
|-------|-------------|------------|
| `/org/$orgId` | Org overview dashboard | All org members |
| `/org/$orgId/bots` | List of bots | All org members |
| `/org/$orgId/bots/new` | Create new bot | Org Owner, Admin |
| `/org/$orgId/bots/$botId` | Bot configuration | Org Owner, Admin |
| `/org/$orgId/leads` | Lead list | All org members (filtered by assignment) |
| `/org/$orgId/leads/$leadId` | Lead details | Owner of lead or Admin+ |
| `/org/$orgId/conversations` | All conversations | All org members |
| `/org/$orgId/analytics` | Performance reports | Org Owner, Admin |
| `/org/$orgId/settings` | Org settings | Org Owner |
| `/org/$orgId/billing` | Billing (direct orgs only) | Org Owner |

---

## API Routes

REST API for enterprise integrations.

```
/api/v1/leads               REST API for lead management
/api/v1/conversations       REST API for conversations
/api/v1/bots                REST API for bot configuration
/api/v1/webhooks            Incoming webhooks (Twilio, Stripe)
```

### API Authentication

- API keys for programmatic access
- Scoped to organization
- Rate limited

### Webhook Endpoints

| Endpoint | Purpose |
|----------|---------|
| `/api/v1/webhooks/twilio/voice` | Twilio voice webhooks |
| `/api/v1/webhooks/twilio/sms` | Twilio SMS webhooks |
| `/api/v1/webhooks/stripe` | Stripe webhooks |
| `/api/v1/webhooks/workos` | WorkOS directory sync webhooks |

---

## TanStack Router Structure

```
src/routes/
├── __root.tsx                    # Root layout
├── index.tsx                     # Landing page (/)
├── login.tsx                     # Login page
├── signup.tsx                    # Signup page
├── pay.$linkId.tsx              # Payment link page
├── widget.$widgetId.tsx         # Chat widget
├── dashboard.tsx                # Redirect to appropriate context
│
├── agency/
│   ├── index.tsx                # Agency dashboard
│   ├── orgs/
│   │   ├── index.tsx           # Org list
│   │   └── new.tsx             # New org form
│   ├── team/
│   │   ├── index.tsx           # Team list
│   │   ├── invite.tsx          # Invite form
│   │   └── $memberId.tsx       # Member detail
│   ├── billing/
│   │   ├── index.tsx           # Billing overview
│   │   ├── links/
│   │   │   ├── index.tsx       # Payment links list
│   │   │   └── new.tsx         # New payment link
│   └── settings/
│       ├── index.tsx           # Settings overview
│       ├── sso.tsx             # SSO config
│       └── directory.tsx       # Directory sync
│
└── org.$orgId/
    ├── index.tsx                # Org dashboard
    ├── bots/
    │   ├── index.tsx           # Bot list
    │   ├── new.tsx             # New bot
    │   └── $botId/
    │       ├── index.tsx       # Bot detail
    │       ├── channels.tsx    # Channels
    │       ├── knowledge.tsx   # RAG
    │       └── test.tsx        # Test mode
    ├── leads/
    │   ├── index.tsx           # Lead list
    │   └── $leadId.tsx         # Lead detail
    ├── conversations/
    │   ├── index.tsx           # Conversation list
    │   └── $convId.tsx         # Conversation detail
    ├── analytics.tsx            # Analytics
    ├── settings/
    │   ├── index.tsx           # Settings
    │   └── integrations.tsx    # Integrations
    └── billing.tsx              # Billing (direct orgs)
```
