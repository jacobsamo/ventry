import { defineSchema } from "convex/server";

// Import all table definitions from shared Zod schemas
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
  // ============ USERS & AUTH ============
  users: usersTable.table()
    .index("by_workosUserId", ["workosUserId"])
    .index("by_email", ["email"]),

  // ============ AGENCIES ============
  agencies: agenciesTable.table()
    .index("by_slug", ["slug"])
    .index("by_stripeCustomerId", ["stripeCustomerId"]),

  // ============ ORGANIZATIONS ============
  organizations: organizationsTable.table()
    .index("by_slug", ["slug"])
    .index("by_agencyId", ["agencyId"])
    .index("by_stripeCustomerId", ["stripeCustomerId"]),

  // ============ MEMBERS ============
  members: membersTable.table()
    .index("by_userId", ["userId"])
    .index("by_agencyId", ["agencyId"])
    .index("by_orgId", ["orgId"])
    .index("by_userId_agencyId", ["userId", "agencyId"])
    .index("by_userId_orgId", ["userId", "orgId"]),

  // ============ BOTS ============
  bots: botsTable.table()
    .index("by_orgId", ["orgId"])
    .index("by_status", ["status"]),

  // ============ CHANNELS ============
  channels: channelsTable.table()
    .index("by_botId", ["botId"])
    .index("by_type", ["type"])
    .index("by_externalId", ["externalId"]),

  // ============ KNOWLEDGE BASE ============
  knowledgeDocuments: knowledgeDocumentsTable.table()
    .index("by_botId", ["botId"])
    .index("by_status", ["status"]),

  knowledgeChunks: knowledgeChunksTable.table()
    .index("by_botId", ["botId"])
    .index("by_documentId", ["documentId"])
    .vectorIndex("by_embedding", {
      vectorField: "embedding",
      dimensions: 1536,
      filterFields: ["botId"],
    }),

  // ============ LEADS ============
  leads: leadsTable.table()
    .index("by_botId", ["botId"])
    .index("by_orgId", ["orgId"])
    .index("by_status", ["status"])
    .index("by_priority", ["priority"])
    .index("by_assignedTo", ["assignedTo"])
    .index("by_orgId_status", ["orgId", "status"]),

  // ============ CONVERSATIONS ============
  conversations: conversationsTable.table()
    .index("by_leadId", ["leadId"])
    .index("by_channelId", ["channelId"])
    .index("by_botId", ["botId"])
    .index("by_status", ["status"])
    .index("by_externalCallId", ["externalCallId"]),

  messages: messagesTable.table()
    .index("by_conversationId", ["conversationId"]),

  // ============ BILLING ============
  subscriptions: subscriptionsTable.table()
    .index("by_orgId", ["orgId"])
    .index("by_stripeSubscriptionId", ["stripeSubscriptionId"])
    .index("by_stripeCustomerId", ["stripeCustomerId"]),

  paymentLinks: paymentLinksTable.table()
    .index("by_createdByAgencyId", ["createdByAgencyId"])
    .index("by_targetOrgId", ["targetOrgId"])
    .index("by_status", ["status"])
    .index("by_stripePaymentLinkId", ["stripePaymentLinkId"]),

  usageRecords: usageRecordsTable.table()
    .index("by_orgId", ["orgId"])
    .index("by_botId", ["botId"])
    .index("by_period", ["period"])
    .index("by_orgId_period", ["orgId", "period"]),

  invoices: invoicesTable.table()
    .index("by_orgId", ["orgId"])
    .index("by_stripeInvoiceId", ["stripeInvoiceId"])
    .index("by_subscriptionId", ["subscriptionId"])
    .index("by_status", ["status"]),
});
