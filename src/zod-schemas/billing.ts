import { zid } from "convex-helpers/server/zod4";
import * as z from "zod";
import { zodTable } from "./helpers";

/**
 * Subscription status
 */
export const subscriptionStatusSchema = z.enum([
  "active",
  "past_due",
  "canceled",
  "trialing",
  "incomplete",
]);

/**
 * Subscriptions table - Synced from Stripe via Convex component
 */
export const subscriptionsTable = zodTable("subscriptions", {
  orgId: zid("organizations"),
  stripeSubscriptionId: z.string(),
  stripePriceId: z.string(),
  stripeCustomerId: z.string(),
  status: subscriptionStatusSchema,
  currentPeriodStart: z.number(),
  currentPeriodEnd: z.number(),
  cancelAtPeriodEnd: z.boolean().default(false),
  canceledAt: z.number().optional(),
});

/**
 * Payment link status
 */
export const paymentLinkStatusSchema = z.enum([
  "pending",
  "paid",
  "expired",
  "canceled",
]);

/**
 * Payment links table - Agency-created payment links for clients
 */
export const paymentLinksTable = zodTable("paymentLinks", {
  createdByAgencyId: zid("agencies"),
  targetOrgId: zid("organizations"),

  stripePaymentLinkId: z.string(),
  stripeUrl: z.string().url(),

  amount: z.number().positive(),
  currency: z.string().default("USD"),
  description: z.string(),
  recurring: z.boolean().default(true),
  interval: z.enum(["month", "year"]).default("month"),

  status: paymentLinkStatusSchema.default("pending"),
  paidAt: z.number().optional(),

  // Fee structure
  platformFee: z.number().describe("Fixed platform fee amount"),
  transactionFeePercent: z.number().default(2.5).describe("Transaction fee percentage"),
});

/**
 * Usage metrics for billing
 */
export const usageMetricsSchema = z.object({
  phoneMinutes: z.number().default(0),
  smsCount: z.number().default(0),
  webChatMessages: z.number().default(0),
  aiTokens: z.number().default(0),
  leadsGenerated: z.number().default(0),
  conversationsCount: z.number().default(0),
});

/**
 * Usage records table - Aggregated usage for billing
 */
export const usageRecordsTable = zodTable("usageRecords", {
  orgId: zid("organizations"),
  botId: zid("bots").optional(),
  period: z.string().describe("YYYY-MM format"),
  metrics: usageMetricsSchema.default(() => ({
    phoneMinutes: 0,
    smsCount: 0,
    webChatMessages: 0,
    aiTokens: 0,
    leadsGenerated: 0,
    conversationsCount: 0,
  })),
});

/**
 * Invoice status
 */
export const invoiceStatusSchema = z.enum([
  "draft",
  "open",
  "paid",
  "void",
  "uncollectible",
]);

/**
 * Invoices table - Synced from Stripe
 */
export const invoicesTable = zodTable("invoices", {
  orgId: zid("organizations"),
  stripeInvoiceId: z.string(),
  stripeCustomerId: z.string(),
  subscriptionId: zid("subscriptions").optional(),

  status: invoiceStatusSchema,
  amountDue: z.number(),
  amountPaid: z.number(),
  currency: z.string(),

  periodStart: z.number(),
  periodEnd: z.number(),
  dueDate: z.number().optional(),
  paidAt: z.number().optional(),

  hostedInvoiceUrl: z.string().url().optional(),
  invoicePdf: z.string().url().optional(),
});

export type SubscriptionStatus = z.infer<typeof subscriptionStatusSchema>;
export type Subscription = z.infer<typeof subscriptionsTable.schema>;
export type InsertSubscription = z.infer<typeof subscriptionsTable.insertSchema>;
export type UpdateSubscription = z.infer<typeof subscriptionsTable.updateSchema>;

export type PaymentLinkStatus = z.infer<typeof paymentLinkStatusSchema>;
export type PaymentLink = z.infer<typeof paymentLinksTable.schema>;
export type InsertPaymentLink = z.infer<typeof paymentLinksTable.insertSchema>;
export type UpdatePaymentLink = z.infer<typeof paymentLinksTable.updateSchema>;

export type UsageMetrics = z.infer<typeof usageMetricsSchema>;
export type UsageRecord = z.infer<typeof usageRecordsTable.schema>;
export type InsertUsageRecord = z.infer<typeof usageRecordsTable.insertSchema>;
export type UpdateUsageRecord = z.infer<typeof usageRecordsTable.updateSchema>;

export type InvoiceStatus = z.infer<typeof invoiceStatusSchema>;
export type Invoice = z.infer<typeof invoicesTable.schema>;
export type InsertInvoice = z.infer<typeof invoicesTable.insertSchema>;
export type UpdateInvoice = z.infer<typeof invoicesTable.updateSchema>;
