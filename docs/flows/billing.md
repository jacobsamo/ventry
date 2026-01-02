# Billing Flow

## Overview

Ventry uses a marketplace billing model where:
1. **Platform (Ventry)** charges agencies/orgs a base fee
2. **Agencies** can charge their client orgs custom amounts
3. **Platform** takes a transaction fee on agency-to-client payments

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                                                                             │
│   PLATFORM FEES (Ventry collects)                                           │
│   ─────────────────────────────────                                         │
│                                                                             │
│   Agency/Direct Business pays Ventry:                                       │
│   • Base fee: $X per org/month                                              │
│   • Usage fees: Per minute/message (AI + Twilio costs + margin)            │
│   • Transaction fee: % of client payments processed                        │
│                                                                             │
└───────────────────────────────────────────────────────┬─────────────────────┘
                                                        │
                                                        │ Stripe Connect
                                                        ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                         PAYMENT LINK FLOW                                   │
│                   (Agency charging their clients)                           │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  Agency (Salesperson) creates payment link for client:                      │
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │  CREATE PAYMENT LINK                                                │   │
│  │                                                                     │   │
│  │  Client: Jim's Plumbing                                             │   │
│  │  Amount: $400/month                                                 │   │
│  │  Description: AI Phone Answering Service                            │   │
│  │                                                                     │   │
│  │  ┌─────────────────────────────────────────────────┐               │   │
│  │  │ Breakdown:                                      │               │   │
│  │  │   Agency Revenue:    $400.00                    │               │   │
│  │  │   Platform Fee:      -$200.00 (base)            │               │   │
│  │  │   Transaction Fee:   -$10.00 (2.5%)             │               │   │
│  │  │   ─────────────────────────────                 │               │   │
│  │  │   Agency Net:        $190.00                    │               │   │
│  │  └─────────────────────────────────────────────────┘               │   │
│  │                                                                     │   │
│  │  [Generate Payment Link]                                            │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Money Flow

```
    Client (Jim)          Agency              Ventry Platform
         │                   │                      │
         │  $400/month       │                      │
         │──────────────────►│                      │
         │                   │                      │
         │                   │    $200 base fee     │
         │                   │─────────────────────►│
         │                   │                      │
         │                   │    $10 transaction   │
         │                   │─────────────────────►│
         │                   │                      │
         │                   │                      │
         │              $190 net                    │
         │              revenue                     │
         │                   │                      │
```

---

## Payment Link Page

When a client receives a payment link, they see:

```
┌───────────────────────────────────────────────────────────┐
│         VENTRY AI PHONE ANSWERING                         │
│              for Jim's Plumbing                           │
│                                                           │
│  Monthly subscription: $400.00/month                      │
│  Includes:                                                │
│  • 24/7 AI phone answering                                │
│  • Lead capture & qualification                           │
│  • SMS & web chat support                                 │
│                                                           │
│  ┌─────────────────────────────────────────────────┐     │
│  │ Card Number: [____________________]             │     │
│  │ Expiry: [__/__]  CVC: [___]                    │     │
│  │                                                 │     │
│  │        [Subscribe - $400/month]                 │     │
│  └─────────────────────────────────────────────────┘     │
└───────────────────────────────────────────────────────────┘
```

---

## Stripe Integration

### Using Convex Stripe Component

```typescript
// convex/billing.ts
import { Stripe } from "@convex-dev/stripe";

const stripe = new Stripe({
  secretKey: process.env.STRIPE_SECRET_KEY,
});

// Create payment link for agency client
export const createPaymentLink = mutation({
  args: {
    agencyId: v.id("agencies"),
    targetOrgId: v.id("organizations"),
    amount: v.number(),
    description: v.string(),
  },
  handler: async (ctx, args) => {
    // Calculate fees
    const platformFee = 20000; // $200 base
    const transactionFeePercent = 2.5;
    const transactionFee = Math.round(args.amount * (transactionFeePercent / 100));

    // Create Stripe payment link
    const paymentLink = await stripe.paymentLinks.create({
      line_items: [{
        price_data: {
          currency: "usd",
          product_data: {
            name: args.description,
          },
          unit_amount: args.amount,
          recurring: { interval: "month" },
        },
        quantity: 1,
      }],
      application_fee_amount: platformFee + transactionFee,
    });

    // Store in Convex
    return await ctx.db.insert("paymentLinks", {
      agencyId: args.agencyId,
      targetOrgId: args.targetOrgId,
      stripePaymentLinkId: paymentLink.id,
      stripeUrl: paymentLink.url,
      amount: args.amount,
      currency: "usd",
      description: args.description,
      status: "pending",
      platformFee,
      transactionFeePercent,
    });
  },
});
```

### Webhook Handling

The `@convex-dev/stripe` component automatically handles:

- `checkout.session.completed` - Payment link converted
- `customer.subscription.created` - New subscription started
- `customer.subscription.updated` - Subscription changed
- `customer.subscription.deleted` - Subscription cancelled
- `invoice.paid` - Successful payment
- `invoice.payment_failed` - Failed payment

---

## Billing Scenarios

### Scenario 1: Direct Organization

Organization signs up directly without an agency.

```
┌────────────┐     ┌────────────┐
│    Org     │────►│   Ventry   │
│  $200/mo   │     │  Platform  │
└────────────┘     └────────────┘
```

- Org pays Ventry directly
- No agency involvement
- Full self-service

### Scenario 2: Agency-Managed Organization

Agency creates and manages the organization.

```
┌────────────┐     ┌────────────┐     ┌────────────┐
│   Client   │────►│   Agency   │────►│   Ventry   │
│  $400/mo   │     │  Net $190  │     │   $210     │
└────────────┘     └────────────┘     └────────────┘
```

- Client pays agency's custom rate
- Agency keeps margin after platform fees
- Ventry collects base + transaction fee

### Scenario 3: Transferred Organization

Organization transfers to an agency.

```
Before: Org pays Ventry $200/mo

After transfer:
┌────────────┐     ┌────────────┐     ┌────────────┐
│  Org Owner │────►│   Agency   │────►│   Ventry   │
│  $300/mo   │     │  Net $90   │     │   $210     │
└────────────┘     └────────────┘     └────────────┘
```

- Billing responsibility moves to agency
- Agency can set their own pricing
- Original owner can still access org

---

## Usage Tracking

Usage is tracked per org per month:

```typescript
interface UsageRecord {
  orgId: Id<"organizations">;
  botId: Id<"bots">;
  period: string; // "2024-01"
  metrics: {
    phoneMinutes: number;
    smsCount: number;
    webChatMessages: number;
    aiTokens: number;
    leadsGenerated: number;
  };
}
```

Usage can be:
- Included in base fee (up to limits)
- Charged as overage
- Used for analytics only (no billing impact)
