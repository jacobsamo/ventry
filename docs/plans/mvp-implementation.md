# Ventry MVP Implementation Plan

## Overview

Build an MVP for Ventry - a SaaS platform enabling organizations to capture leads through AI-powered web chat, with architecture designed to expand to SMS, voice, and WhatsApp.

**MVP Focus:** Single organization flow (no agency features yet), web chat widget as first channel.

---

## What Already Exists

### Infrastructure (Complete)
- [x] TanStack Start + React 19 project
- [x] Tailwind CSS 4 configured
- [x] Shadcn/ui components installed (Button, Input, Select, etc.)
- [x] Convex backend connected
- [x] Sentry error tracking configured
- [x] Environment variables structure
- [x] Cloudflare Workers deployment config

### Zod Schemas (Complete)
All schemas exist in `src/zod-schemas/`:
- [x] `helpers.ts` - zodTable helper
- [x] `users.ts`, `agencies.ts`, `organizations.ts`, `members.ts`
- [x] `bots.ts`, `channels.ts`, `knowledge.ts`
- [x] `leads.ts`, `conversations.ts`, `billing.ts`

### Convex Schema (Complete)
- [x] `convex/schema.ts` with all tables and indexes
- [x] Vector index for knowledgeChunks (RAG)
- [x] `convex/helpers.ts` with zodQuery/zodMutation

### Authentication (Partial)
- [x] WorkOS provider configured (`@workos-inc/authkit-react`)
- [x] `convex/auth.config.ts` with JWT validation
- [ ] User sync to Convex users table (needs implementation)
- [ ] Auth routes (`/login`, `/signup`)

### Demo Pages (Exist - to be replaced/refactored)
- Demo routes at `/demo/*` - will serve as reference patterns

---

## MVP Phase 1: Authentication & User Flow

### 1.1 Complete Authentication
- [ ] Create `/login` route with WorkOS redirect
- [ ] Create `/signup` route
- [ ] Implement user sync: WorkOS user → Convex `users` table
- [ ] Create `convex/users.ts` with `getOrCreateFromWorkOS` mutation
- [ ] Add post-login redirect to `/dashboard`
- [ ] Protected route wrapper component

### 1.2 Authorization Helpers
- [ ] Create `convex/lib/auth.ts`:
  - `getAuthenticatedUser(ctx)` - get current user from session
  - `verifyOrgAccess(ctx, userId, orgId)` - check org membership
  - `requireOrgRole(ctx, userId, orgId, roles[])` - role check

**Files to create/modify:**
- `src/routes/login.tsx`
- `src/routes/signup.tsx`
- `convex/users.ts`
- `convex/lib/auth.ts`

---

## MVP Phase 2: Organization & Member Setup

### 2.1 Organization Management
- [ ] Create `convex/organizations.ts`:
  - `create` - create new org (used during onboarding)
  - `get` - get org by ID
  - `getBySlug` - get org by slug
  - `update` - update org settings
  - `listByUser` - list orgs user has access to

### 2.2 Member Management
- [ ] Create `convex/members.ts`:
  - `create` - add member to org
  - `getByUserAndOrg` - check membership
  - `listByOrg` - list org members
  - Org role management (org_owner, org_admin, org_member)

### 2.3 Onboarding Flow
- [ ] Create `/onboarding` route:
  - Step 1: Create organization (name, slug)
  - Step 2: Basic setup complete → redirect to dashboard
- [ ] Auto-create member record with `org_owner` role

**Files to create/modify:**
- `convex/organizations.ts`
- `convex/members.ts`
- `src/routes/onboarding.tsx`

---

## MVP Phase 3: Dashboard & Navigation

### 3.1 Dashboard Layout
- [ ] Create authenticated layout (`src/routes/_authenticated.tsx`)
- [ ] Sidebar navigation component with:
  - Overview, Bots, Leads, Conversations
  - Settings (Coming Soon badge for integrations)
  - Billing (Coming Soon badge)
- [ ] Header with org switcher and user menu
- [ ] Mobile-responsive sidebar (collapsible)

### 3.2 Organization Dashboard
- [ ] Create `/org/$orgId/` route structure
- [ ] Overview page (`/org/$orgId/index.tsx`):
  - Today's leads count
  - Active conversations count
  - Recent leads list
  - Quick action: Create first bot CTA

### 3.3 Coming Soon Components
- [ ] Create `ComingSoon` badge component
- [ ] Create `ComingSoonPage` component for locked features
- [ ] Apply to: SMS, Voice, WhatsApp, Analytics, Integrations

**Files to create/modify:**
- `src/routes/_authenticated.tsx`
- `src/components/Sidebar.tsx`
- `src/components/Header.tsx`
- `src/components/ComingSoon.tsx`
- `src/routes/org.$orgId/index.tsx`

---

## MVP Phase 4: Bot Management

### 4.1 Bot CRUD
- [ ] Create `convex/bots.ts`:
  - `create` - create new bot
  - `get` - get bot by ID
  - `listByOrg` - list bots for org
  - `update` - update bot config
  - `delete` - soft delete bot
  - `updateStatus` - draft/active/paused

### 4.2 Bot List Page
- [ ] Create `/org/$orgId/bots/index.tsx`:
  - Bot cards with status indicators
  - Create bot button
  - Empty state with CTA

### 4.3 Create Bot Flow
- [ ] Create `/org/$orgId/bots/new.tsx`:
  - Name and description
  - Personality/tone textarea
  - Opening message
  - Instructions textarea
  - Goals checkboxes (capture_contact, understand_problem, etc.)

### 4.4 Bot Configuration Page
- [ ] Create `/org/$orgId/bots/$botId/index.tsx`:
  - Settings tab (personality, instructions, goals)
  - Business hours configuration
  - AI provider settings (default Claude)
  - Status toggle (draft/active/paused)

**Files to create/modify:**
- `convex/bots.ts`
- `src/routes/org.$orgId/bots/index.tsx`
- `src/routes/org.$orgId/bots/new.tsx`
- `src/routes/org.$orgId/bots/$botId/index.tsx`

---

## MVP Phase 5: Web Chat Channel

### 5.1 Channel CRUD
- [ ] Create `convex/channels.ts`:
  - `create` - create channel for bot
  - `get` - get channel by ID
  - `getByWidgetId` - lookup by public widget ID
  - `listByBot` - list channels for bot
  - `update` - update channel config
  - `generateWidgetId` - create unique widget ID

### 5.2 Channel Management UI
- [ ] Create `/org/$orgId/bots/$botId/channels.tsx`:
  - Web Chat section (active)
  - SMS section with "Coming Soon" badge
  - Voice section with "Coming Soon" badge
  - WhatsApp section with "Coming Soon" badge

### 5.3 Web Chat Channel Config
- [ ] Web chat settings:
  - Widget ID display with copy button
  - Embed code snippet
  - Allowed domains configuration
  - Primary color picker
  - Position selector (bottom-right/left)
  - Enable/disable toggle

**Files to create/modify:**
- `convex/channels.ts`
- `src/routes/org.$orgId/bots/$botId/channels.tsx`

---

## MVP Phase 6: Embeddable Chat Widget

### 6.1 Widget Route
- [ ] Create `/widget/$widgetId.tsx`:
  - Standalone chat interface (no app chrome)
  - Designed to work in iframe
  - Loads bot config from widgetId
  - Real-time message display

### 6.2 Widget Components
- [ ] Chat container component
- [ ] Message bubble component (user/assistant styles)
- [ ] Message input with send button
- [ ] Typing indicator
- [ ] Connection status indicator

### 6.3 Widget Loader Script
- [ ] Create `/public/widget-loader.js`:
  - `Ventry.init({ widgetId, position, primaryColor })`
  - Creates iframe pointed to `/widget/$widgetId`
  - Floating button to open/close
  - Responsive positioning

**Files to create/modify:**
- `src/routes/widget.$widgetId.tsx`
- `src/components/widget/ChatContainer.tsx`
- `src/components/widget/MessageBubble.tsx`
- `src/components/widget/MessageInput.tsx`
- `public/widget-loader.js`

---

## MVP Phase 7: AI Conversation Engine

### 7.1 Conversation & Message Management
- [ ] Create `convex/conversations.ts`:
  - `create` - start new conversation
  - `get` - get conversation with messages
  - `getOrCreateBySession` - find/create by session ID
  - `updateStatus` - active/completed/abandoned

- [ ] Create `convex/messages.ts`:
  - `create` - add message to conversation
  - `listByConversation` - get conversation messages

### 7.2 AI Integration
- [ ] Create `convex/actions/ai.ts`:
  - `generateResponse` action - call Claude API
  - Build system prompt from bot config
  - Include conversation history
  - Extract and return response

### 7.3 Chat HTTP Endpoint
- [ ] Create/update `convex/http.ts`:
  - `POST /api/widget/message` - receive message, generate AI response
  - Validate widget ID
  - Create/continue conversation
  - Store messages
  - Return AI response

### 7.4 Real-time Updates
- [ ] Use Convex subscriptions for live message updates
- [ ] Widget subscribes to conversation messages
- [ ] New messages appear instantly

**Files to create/modify:**
- `convex/conversations.ts`
- `convex/messages.ts`
- `convex/actions/ai.ts`
- `convex/http.ts`

---

## MVP Phase 8: Lead Management

### 8.1 Lead CRUD
- [ ] Create `convex/leads.ts`:
  - `create` - create lead from conversation
  - `get` - get lead by ID
  - `listByOrg` - list leads with filters
  - `update` - update lead info
  - `updateStatus` - status transitions

### 8.2 Lead Extraction
- [ ] Create `convex/actions/leadExtraction.ts`:
  - Analyze conversation for contact info
  - Extract: name, email, phone, problem description
  - Calculate basic qualification score
  - Assign priority (hot/warm/cold)
  - Create/update lead record

### 8.3 Lead List Page
- [ ] Create `/org/$orgId/leads/index.tsx`:
  - Lead table with columns: Name, Contact, Issue, Status, Priority
  - Filter by status, priority
  - Sort by date, priority
  - Pagination

### 8.4 Lead Detail Page
- [ ] Create `/org/$orgId/leads/$leadId.tsx`:
  - Contact information card
  - Lead info card (priority, status, score)
  - AI-generated summary
  - Conversation history (linked)
  - Notes section (simple textarea)

**Files to create/modify:**
- `convex/leads.ts`
- `convex/actions/leadExtraction.ts`
- `src/routes/org.$orgId/leads/index.tsx`
- `src/routes/org.$orgId/leads/$leadId.tsx`

---

## MVP Phase 9: Conversation History

### 9.1 Conversation List
- [ ] Create `/org/$orgId/conversations/index.tsx`:
  - Table: Lead name, Channel, Duration, Status, Date
  - Filter by status (active/completed)
  - Link to full transcript

### 9.2 Conversation Detail
- [ ] Create `/org/$orgId/conversations/$conversationId.tsx`:
  - Full message transcript
  - Lead info sidebar
  - Conversation metadata (duration, channel, timestamps)

**Files to create/modify:**
- `src/routes/org.$orgId/conversations/index.tsx`
- `src/routes/org.$orgId/conversations/$conversationId.tsx`

---

## MVP Phase 10: Settings & Polish

### 10.1 Organization Settings
- [ ] Create `/org/$orgId/settings/index.tsx`:
  - Organization name edit
  - Timezone setting
  - Delete organization (with confirmation)

### 10.2 User Profile
- [ ] Create `/settings/profile.tsx`:
  - Name update
  - Avatar display (from WorkOS)
  - Sign out button

### 10.3 Coming Soon Pages
- [ ] `/org/$orgId/analytics` - Analytics coming soon
- [ ] `/org/$orgId/settings/integrations` - Integrations coming soon
- [ ] `/org/$orgId/billing` - Billing coming soon

**Files to create/modify:**
- `src/routes/org.$orgId/settings/index.tsx`
- `src/routes/settings/profile.tsx`
- `src/routes/org.$orgId/analytics.tsx`

---

## Future Phases (Post-MVP)

### Phase 11: RAG Knowledge Base
- Document upload and processing
- Vector embeddings with OpenAI
- Context injection in AI responses

### Phase 12: Lead Qualification Engine
- Automatic scoring after conversation
- Priority assignment
- Notification triggers

### Phase 13: SMS Channel
- Twilio integration
- SMS webhook handlers
- Two-way messaging

### Phase 14: Voice Channel
- Twilio Voice integration
- Speech-to-text / Text-to-speech
- Call recording

### Phase 15: Agency Features
- Multi-org management
- Team permissions
- Agency billing

### Phase 16: Billing & Subscriptions
- Stripe integration
- Usage tracking
- Payment links

---

## Critical File Paths

### Authentication
- `src/routes/login.tsx`
- `src/routes/signup.tsx`
- `convex/users.ts`
- `convex/lib/auth.ts`

### Core Backend
- `convex/organizations.ts`
- `convex/members.ts`
- `convex/bots.ts`
- `convex/channels.ts`
- `convex/conversations.ts`
- `convex/messages.ts`
- `convex/leads.ts`

### AI
- `convex/actions/ai.ts`
- `convex/actions/leadExtraction.ts`
- `convex/http.ts`

### Frontend Routes
- `src/routes/_authenticated.tsx` (layout)
- `src/routes/org.$orgId/` (org routes)
- `src/routes/widget.$widgetId.tsx`

### Components
- `src/components/Sidebar.tsx`
- `src/components/Header.tsx`
- `src/components/ComingSoon.tsx`
- `src/components/widget/` (chat widget components)

---

## Tech Stack (MVP)

| Layer | Technology | Status |
|-------|------------|--------|
| Frontend | TanStack Start + React 19 | Ready |
| Styling | Tailwind CSS 4 + Shadcn/ui | Ready |
| Database | Convex | Ready |
| Auth | WorkOS | Configured |
| AI | Claude (Anthropic API) | To implement |
| Hosting | Cloudflare Workers | Ready |
| Monitoring | Sentry | Ready |

---

## Implementation Order

1. **Phase 1-2**: Auth + Org setup (foundation)
2. **Phase 3**: Dashboard layout (navigation structure)
3. **Phase 4**: Bot management (core feature)
4. **Phase 5-6**: Web chat channel + widget (first channel)
5. **Phase 7**: AI conversation (the "magic")
6. **Phase 8-9**: Leads + conversation history (value delivery)
7. **Phase 10**: Settings + polish (completeness)

Each phase builds on the previous, creating a working product incrementally.
