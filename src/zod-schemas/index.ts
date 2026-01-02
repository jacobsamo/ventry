/**
 * Ventry Zod Schemas
 *
 * Unified schema definitions used across:
 * - Convex database schema
 * - API validation
 * - Frontend form validation
 * - Type inference
 */

// Helpers
export { zodTable } from "./helpers";

// Users & Auth
export {
  usersTable,
  type User,
  type InsertUser,
  type UpdateUser,
} from "./users";

// Agencies
export {
  agenciesTable,
  type Agency,
  type InsertAgency,
  type UpdateAgency,
} from "./agencies";

// Organizations
export {
  organizationsTable,
  type Organization,
  type InsertOrganization,
  type UpdateOrganization,
} from "./organizations";

// Members & Permissions
export {
  membersTable,
  agencyRoleSchema,
  orgRoleSchema,
  orgAccessSchema,
  type AgencyRole,
  type OrgRole,
  type OrgAccess,
  type Member,
  type InsertMember,
  type UpdateMember,
} from "./members";

// Bots
export {
  botsTable,
  scheduleEntrySchema,
  businessHoursSchema,
  afterHoursConfigSchema,
  botGoalSchema,
  aiProviderSchema,
  afterHoursBehaviorSchema,
  type ScheduleEntry,
  type BusinessHours,
  type AfterHoursConfig,
  type BotGoal,
  type AIProvider,
  type AfterHoursBehavior,
  type Bot,
  type InsertBot,
  type UpdateBot,
} from "./bots";

// Channels
export {
  channelsTable,
  channelTypeSchema,
  channelStatusSchema,
  channelConfigSchema,
  type ChannelType,
  type ChannelStatus,
  type ChannelConfig,
  type Channel,
  type InsertChannel,
  type UpdateChannel,
} from "./channels";

// Knowledge Base (RAG)
export {
  knowledgeDocumentsTable,
  knowledgeChunksTable,
  documentTypeSchema,
  documentStatusSchema,
  chunkMetadataSchema,
  type DocumentType,
  type DocumentStatus,
  type KnowledgeDocument,
  type InsertKnowledgeDocument,
  type UpdateKnowledgeDocument,
  type ChunkMetadata,
  type KnowledgeChunk,
  type InsertKnowledgeChunk,
  type UpdateKnowledgeChunk,
} from "./knowledge";

// Leads
export {
  leadsTable,
  leadStatusSchema,
  leadPrioritySchema,
  leadSourceSchema,
  type LeadStatus,
  type LeadPriority,
  type LeadSource,
  type Lead,
  type InsertLead,
  type UpdateLead,
} from "./leads";

// Conversations & Messages
export {
  conversationsTable,
  messagesTable,
  conversationStatusSchema,
  messageRoleSchema,
  messageMetadataSchema,
  type ConversationStatus,
  type Conversation,
  type InsertConversation,
  type UpdateConversation,
  type MessageRole,
  type MessageMetadata,
  type Message,
  type InsertMessage,
  type UpdateMessage,
} from "./conversations";

// Billing
export {
  subscriptionsTable,
  paymentLinksTable,
  usageRecordsTable,
  invoicesTable,
  subscriptionStatusSchema,
  paymentLinkStatusSchema,
  usageMetricsSchema,
  invoiceStatusSchema,
  type SubscriptionStatus,
  type Subscription,
  type InsertSubscription,
  type UpdateSubscription,
  type PaymentLinkStatus,
  type PaymentLink,
  type InsertPaymentLink,
  type UpdatePaymentLink,
  type UsageMetrics,
  type UsageRecord,
  type InsertUsageRecord,
  type UpdateUsageRecord,
  type InvoiceStatus,
  type Invoice,
  type InsertInvoice,
  type UpdateInvoice,
} from "./billing";
