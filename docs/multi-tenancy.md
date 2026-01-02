# Multi-Tenancy

## Hierarchy Overview

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              PLATFORM LEVEL                                 │
│                          (Ventry - You Own This)                            │
├─────────────────────────────────────────────────────────────────────────────┤
│  • Platform billing (per org/month)                                         │
│  • Transaction fees on agency-to-client payments                            │
│  • Global analytics & monitoring                                            │
│  • Integration management (Twilio, AI providers)                            │
│  • API access for enterprise customers                                      │
└─────────────────────────────┬───────────────────────────────────────────────┘
                              │
        ┌─────────────────────┼─────────────────────────────────────────┐
        │                     │                                         │
        ▼                     ▼                                         ▼
┌───────────────┐     ┌───────────────┐                         ┌───────────────┐
│    AGENCY     │     │    AGENCY     │                         │  INDIVIDUAL   │
│               │     │               │                         │     ORG       │
├───────────────┤     ├───────────────┤                         ├───────────────┤
│ • Team mgmt   │     │ • Team mgmt   │                         │ • Self-serve  │
│ • Manages     │     │ • Manages     │     ┌──────────────┐    │ • Single org  │
│   multiple    │     │   multiple    │     │   UPGRADE    │    │ • Own bots    │
│   orgs        │     │   orgs        │◄────│   PATHWAY    │────│               │
│ • SSO/Dir     │     │ • Client      │     └──────────────┘    │ Can upgrade   │
│   Sync        │     │   billing     │                         │ to Agency     │
└───────┬───────┘     └───────┬───────┘                         └───────┬───────┘
        │                     │                                         │
   ┌────┴────┐           ┌────┴────┐                                    │
   │         │           │         │                                    │
   ▼         ▼           ▼         ▼                                    ▼
┌──────┐  ┌──────┐    ┌──────┐  ┌──────┐                            ┌──────┐
│ Org  │  │ Org  │    │ Org  │  │ Org  │                            │ Bots │
│  A   │  │  B   │    │  C   │  │  D   │                            └──────┘
├──────┤  ├──────┤    ├──────┤  ├──────┤
│ Bots │  │ Bots │    │ Bots │  │ Bots │
└──────┘  └──────┘    └──────┘  └──────┘

                    ORG TRANSFER CAPABILITY
                   ┌───────────────────────┐
                   │ Individual orgs can   │
                   │ be transferred to an  │
                   │ agency for management │
                   └───────────────────────┘
```

---

## Account Types

| Account Type | Description | Capabilities |
|--------------|-------------|--------------|
| **Individual Org** | Single user/team managing one organization | Create bots, manage leads, basic billing |
| **Agency** | Team managing multiple client organizations | All individual features + multi-org dashboard, client billing, team permissions |
| **Enterprise** | Large organization with SSO requirements | All agency features + SSO (Azure AD, Google Workspace), Directory Sync, API access |

---

## Flexible Pathways

### 1. Start Simple
Sign up → Create single org → Manage your own bots

Best for: Small businesses managing their own AI assistants.

### 2. Upgrade to Agency
Have multiple orgs? → Convert to Agency → Manage all from one dashboard

Best for: Consultants or service providers who started with one client and grew.

### 3. Transfer Ownership
Individual org → Transfer to an Agency → Agency manages for you

Best for: Businesses who want a managed service provider to handle their bots.

### 4. Enterprise Onboarding
Large company → Create Agency → Connect SSO/Directory Sync → Invite team via identity provider

Best for: Large organizations with existing identity infrastructure.

---

## Organization Transfer Flow

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    ORG TRANSFER PROCESS                                     │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  1. Individual Org Owner initiates transfer                                 │
│     └─► Selects target Agency                                               │
│     └─► Reviews terms (billing responsibility moves to Agency)              │
│                                                                             │
│  2. Agency receives transfer request                                        │
│     └─► Reviews org details (bots, channels, leads)                        │
│     └─► Accepts or declines                                                │
│                                                                             │
│  3. Upon acceptance:                                                        │
│     └─► Org's agencyId updated                                             │
│     └─► Original owner becomes Org Owner role                              │
│     └─► Agency can assign Account Managers                                 │
│     └─► Billing responsibility transfers to Agency                         │
│                                                                             │
│  4. Original owner retains:                                                 │
│     └─► Access to their org (as Org Owner)                                 │
│     └─► Ability to view leads and conversations                            │
│     └─► Can be removed by Agency if needed                                 │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Agency vs Individual Dashboard

### Individual Org User Sees:
- Single org dashboard
- Their bots, leads, conversations
- Own billing/subscription
- No team management (unless they invite others to their org)

### Agency User Sees:
- Multi-org overview dashboard
- Quick access to all managed orgs
- Team management with org-level permissions
- Consolidated billing for all orgs
- Payment link generation for clients
- SSO/Directory sync settings (if enterprise)
