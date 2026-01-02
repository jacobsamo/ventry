# Roles & Permissions

## Two-Tier Permission Model

Permissions are managed at two levels:
- **Agency Level**: Who can access which orgs?
- **Org Level**: What can users do within an org?

---

## Agency-Level Roles

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                        AGENCY-LEVEL ROLES                                   │
│                   (Who can access which orgs?)                              │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  AGENCY_OWNER ───────────────────────────────────────────────────────────   │
│       │  • Full control of agency settings                                  │
│       │  • Manages team members                                             │
│       │  • Creates/transfers orgs                                           │
│       │  • Controls billing for all orgs                                    │
│       │  • Assigns org access to team members                               │
│       │                                                                     │
│       ├──► ACCOUNT_MANAGER                                                  │
│       │        • Assigned to specific orgs                                  │
│       │        • Full control within assigned orgs                          │
│       │        • Can invite org members                                     │
│       │        • Cannot access unassigned orgs                              │
│       │                                                                     │
│       └──► AGENCY_VIEWER                                                    │
│                • Read-only access to assigned orgs                          │
│                • View leads, conversations, analytics                       │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Org-Level Roles

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         ORG-LEVEL ROLES                                     │
│                 (What can users do within an org?)                          │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ORG_OWNER ─────────────────────────────────────────────────────────────    │
│       │  • Full control of org settings                                     │
│       │  • Manages bots, channels, leads                                    │
│       │  • Views billing (if not agency-managed)                            │
│       │  • Can transfer org to agency                                       │
│       │                                                                     │
│       ├──► ORG_ADMIN                                                        │
│       │        • Manages bots and channels                                  │
│       │        • Views/manages all leads                                    │
│       │        • Configures integrations                                    │
│       │        • No billing access                                          │
│       │                                                                     │
│       └──► ORG_MEMBER                                                       │
│                • Views leads assigned to them                               │
│                • Responds to conversations                                  │
│                • Updates lead status                                        │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Permission Matrix

```
┌────────────────────┬──────────────────────────────────────────────────────────┐
│                    │                    CAPABILITIES                         │
│       ROLE         ├────────┬────────┬────────┬────────┬────────┬────────────┤
│                    │ Create │ Manage │  View  │ Manage │ Access │  Billing   │
│                    │  Orgs  │  Team  │  Orgs  │  Bots  │ Leads  │   Access   │
├────────────────────┼────────┼────────┼────────┼────────┼────────┼────────────┤
│ Agency Owner       │   ✓    │   ✓    │  All   │   ✓    │   ✓    │    ✓       │
│ Account Manager    │   ✗    │   ✗    │Assigned│   ✓    │   ✓    │    ✗       │
│ Agency Viewer      │   ✗    │   ✗    │Assigned│   ✗    │  View  │    ✗       │
├────────────────────┼────────┼────────┼────────┼────────┼────────┼────────────┤
│ Org Owner          │   -    │   ✓    │  Own   │   ✓    │   ✓    │ If direct  │
│ Org Admin          │   -    │   ✗    │  Own   │   ✓    │   ✓    │    ✗       │
│ Org Member         │   -    │   ✗    │  Own   │   ✗    │Assigned│    ✗       │
└────────────────────┴────────┴────────┴────────┴────────┴────────┴────────────┘
```

---

## Agency Permission Control Panel

Agencies can quickly manage user access across all orgs:

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  TEAM PERMISSIONS                                              [Agency: X]  │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  Team Member: Sarah Johnson (Account Manager)                               │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │  Organization Access:                                               │   │
│  │  ┌───────────────────────────────────────┬───────────────────────┐  │   │
│  │  │  Organization                         │  Access Level         │  │   │
│  │  ├───────────────────────────────────────┼───────────────────────┤  │   │
│  │  │  ☑ Jim's Plumbing                     │  [Full Access    ▼]   │  │   │
│  │  │  ☑ ABC Electric                       │  [Full Access    ▼]   │  │   │
│  │  │  ☐ Mike's HVAC                        │  [No Access      ▼]   │  │   │
│  │  │  ☑ City Locksmith                     │  [View Only      ▼]   │  │   │
│  │  └───────────────────────────────────────┴───────────────────────┘  │   │
│  │                                                                     │   │
│  │  [Select All]  [Clear All]  [Save Changes]                          │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Enterprise SSO & Directory Sync

For enterprise customers, WorkOS provides identity management:

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                      ENTERPRISE IDENTITY                                    │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌─────────────┐         ┌─────────────┐         ┌─────────────┐           │
│  │  Azure AD   │         │   Google    │         │    Okta     │           │
│  │             │         │  Workspace  │         │             │           │
│  └──────┬──────┘         └──────┬──────┘         └──────┬──────┘           │
│         │                       │                       │                   │
│         └───────────────────────┼───────────────────────┘                   │
│                                 │                                           │
│                                 ▼                                           │
│                        ┌───────────────┐                                    │
│                        │    WorkOS     │                                    │
│                        │  ┌─────────┐  │                                    │
│                        │  │   SSO   │  │  ← Single Sign-On                  │
│                        │  └─────────┘  │                                    │
│                        │  ┌─────────┐  │                                    │
│                        │  │Directory│  │  ← Auto-sync users & groups        │
│                        │  │  Sync   │  │                                    │
│                        │  └─────────┘  │                                    │
│                        └───────┬───────┘                                    │
│                                │                                            │
│                                ▼                                            │
│                        ┌───────────────┐                                    │
│                        │    Ventry     │                                    │
│                        │               │                                    │
│                        │ Users auto-   │                                    │
│                        │ provisioned   │                                    │
│                        │ with correct  │                                    │
│                        │ org access    │                                    │
│                        └───────────────┘                                    │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Supported Identity Providers

- Azure Active Directory
- Google Workspace
- Okta
- OneLogin
- PingIdentity
- Any SAML 2.0 or OIDC compliant provider

### Directory Sync Features

- Automatic user provisioning/deprovisioning
- Group-based org access assignment
- Real-time sync via webhooks
- Managed by WorkOS Convex component
