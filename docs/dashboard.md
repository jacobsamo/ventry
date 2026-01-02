# Dashboard Experience

## Overview

The dashboard adapts based on whether the user is an individual org owner or part of an agency managing multiple organizations.

---

## Individual Org View

When a user has a single organization (not an agency), they see a simplified dashboard focused on their business:

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  VENTRY                                              [Settings] [Profile]   │
├────────────────┬────────────────────────────────────────────────────────────┤
│                │                                                            │
│  📊 Overview   │   JIM'S PLUMBING                                           │
│                │   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━   │
│  🤖 Bots       │                                                            │
│                │   Today's Leads         Active Conversations               │
│  📞 Leads      │   ┌────────────┐        ┌────────────┐                    │
│                │   │     12     │        │     3      │                    │
│  💬 Convos     │   │  (+4 vs    │        │  ongoing   │                    │
│                │   │  yesterday)│        │            │                    │
│  📈 Analytics  │   └────────────┘        └────────────┘                    │
│                │                                                            │
│  ⚙️ Settings   │   Recent Leads                                             │
│                │   ┌────────────────────────────────────────────────────┐  │
│  💳 Billing    │   │ 🔴 Jason M. - Pipe burst (8:30 PM) - HOT           │  │
│                │   │ 🟡 Sarah K. - Faucet leak (7:15 PM) - WARM         │  │
│                │   │ 🟢 Mike T. - Quote request (6:00 PM) - COLD        │  │
│                │   └────────────────────────────────────────────────────┘  │
│                │                                                            │
└────────────────┴────────────────────────────────────────────────────────────┘
```

### Navigation

| Section | Description |
|---------|-------------|
| Overview | Dashboard with key metrics |
| Bots | Manage AI bots and channels |
| Leads | View and manage captured leads |
| Conversations | Full conversation history |
| Analytics | Performance metrics and reports |
| Settings | Org settings, integrations |
| Billing | Subscription and invoices |

---

## Agency View

When a user is part of an agency, they see a multi-org dashboard:

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  VENTRY                                              [Settings] [Profile]   │
├────────────────┬────────────────────────────────────────────────────────────┤
│                │                                                            │
│  AGENCY        │   ACME LEAD SERVICES                                       │
│  ━━━━━━━━━━    │   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━   │
│                │                                                            │
│  📊 Overview   │   All Organizations                    Total Leads Today   │
│                │   ┌────────────────────────────────┐   ┌────────────┐     │
│  🏢 Orgs (12)  │   │ 12 Active                      │   │    47      │     │
│                │   └────────────────────────────────┘   └────────────┘     │
│  👥 Team       │                                                            │
│                │   Organization Performance                                 │
│  💰 Billing    │   ┌────────────────────────────────────────────────────┐  │
│                │   │ ORG            │ LEADS │ CALLS │ STATUS │ ACTION   │  │
│  ⚙️ Settings   │   ├────────────────┼───────┼───────┼────────┼──────────┤  │
│                │   │ Jim's Plumbing │   12  │   8   │  ✓     │ [View]   │  │
│  ━━━━━━━━━━    │   │ ABC Electric   │    8  │   5   │  ✓     │ [View]   │  │
│                │   │ Mike's HVAC    │   15  │  11   │  ⚠️    │ [View]   │  │
│  QUICK ACCESS  │   │ City Locksmith │    6  │   4   │  ✓     │ [View]   │  │
│  ━━━━━━━━━━    │   └────────────────────────────────────────────────────┘  │
│                │                                                            │
│  Jim's Plumb.  │   [+ Add Organization]  [Send Payment Link]               │
│  ABC Electric  │                                                            │
│  Mike's HVAC   │                                                            │
│                │                                                            │
└────────────────┴────────────────────────────────────────────────────────────┘
```

### Agency Navigation

| Section | Description |
|---------|-------------|
| Overview | Aggregate metrics across all orgs |
| Organizations | List of all managed organizations |
| Team | Manage team members and permissions |
| Billing | Agency billing, payment links |
| Settings | Agency settings, SSO, directory sync |
| Quick Access | Jump to frequently accessed orgs |

---

## Context Switching

When viewing a specific org from the agency dashboard:

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  Agency: ACME Lead Services  >  Org: Jim's Plumbing                        │
│  [← Back to Agency]                                                         │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  The interface now shows the same view as an individual org,               │
│  but with agency-level controls visible:                                   │
│                                                                             │
│  • Can switch between orgs via sidebar                                      │
│  • Can access agency settings without leaving org context                  │
│  • Can see which team members have access to this org                      │
│  • Payment links and billing show agency-managed view                      │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Org Switcher

```
┌───────────────────────────────┐
│  SWITCH ORGANIZATION          │
├───────────────────────────────┤
│  🔍 Search orgs...            │
├───────────────────────────────┤
│  ✓ Jim's Plumbing             │
│    ABC Electric               │
│    Mike's HVAC                │
│    City Locksmith             │
│    ... (8 more)               │
├───────────────────────────────┤
│  ← Back to Agency Dashboard   │
└───────────────────────────────┘
```

---

## Lead List View

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  LEADS                                        [Filter] [Export] [+ Add]     │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌─────┬──────────────┬──────────────┬──────────┬──────────┬────────────┐  │
│  │ PRI │ NAME         │ CONTACT      │ ISSUE    │ STATUS   │ ASSIGNED   │  │
│  ├─────┼──────────────┼──────────────┼──────────┼──────────┼────────────┤  │
│  │ 🔴  │ Jason M.     │ 555-1234     │ Pipe     │ New      │ Unassigned │  │
│  │     │              │ jason@...    │ burst    │          │            │  │
│  ├─────┼──────────────┼──────────────┼──────────┼──────────┼────────────┤  │
│  │ 🟡  │ Sarah K.     │ 555-5678     │ Faucet   │ Contacted│ Jim S.     │  │
│  │     │              │ sarah@...    │ leak     │          │            │  │
│  ├─────┼──────────────┼──────────────┼──────────┼──────────┼────────────┤  │
│  │ 🟢  │ Mike T.      │ 555-9012     │ Quote    │ New      │ Unassigned │  │
│  │     │              │ mike@...     │ request  │          │            │  │
│  └─────┴──────────────┴──────────────┴──────────┴──────────┴────────────┘  │
│                                                                             │
│  Showing 1-10 of 47 leads                            [< Previous] [Next >]  │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Lead Filters

- Priority: Hot, Warm, Cold
- Status: New, Qualified, Contacted, Converted, Lost
- Date range
- Assigned to
- Source channel

---

## Lead Detail View

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  LEAD: Jason Martinez                                    [Edit] [Delete]    │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌─────────────────────────────────┐  ┌─────────────────────────────────┐  │
│  │ CONTACT INFO                    │  │ LEAD INFO                       │  │
│  │                                 │  │                                 │  │
│  │ 📱 (555) 123-4567               │  │ Priority: 🔴 HOT                │  │
│  │ 📧 jason@email.com              │  │ Status: New                     │  │
│  │ 📍 123 Main St                  │  │ Score: 92/100                   │  │
│  │                                 │  │ Source: Phone call              │  │
│  │ [Call] [Email] [SMS]            │  │ Created: Jan 2, 8:30 PM         │  │
│  └─────────────────────────────────┘  └─────────────────────────────────┘  │
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │ AI SUMMARY                                                          │   │
│  │                                                                     │   │
│  │ Customer called about a burst bathroom pipe causing flooding.       │   │
│  │ Emergency situation but water is now off. Requested callback at     │   │
│  │ 8:30 AM tomorrow to schedule service visit.                         │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │ CONVERSATION HISTORY                                   [View Full]  │   │
│  │                                                                     │   │
│  │ 8:30 PM - Phone call (3:42)                                         │   │
│  │ AI: "Hi, this is Jim's Plumbing, how can I help today?"            │   │
│  │ Customer: "My bathroom pipe burst, water everywhere!"               │   │
│  │ AI: "Oh no, I'm sorry to hear that!..."                            │   │
│  │ [... see full transcript]                                          │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │ NOTES & ACTIVITY                                         [+ Add]   │   │
│  │                                                                     │   │
│  │ No notes yet.                                                       │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Responsive Design

The dashboard adapts to different screen sizes:

| Breakpoint | Behavior |
|------------|----------|
| Desktop (1200px+) | Full sidebar + main content |
| Tablet (768-1199px) | Collapsible sidebar |
| Mobile (<768px) | Bottom navigation, stacked content |
