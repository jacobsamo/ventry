# Messaging Flow

## Overview

Handles text-based communication channels: SMS, WhatsApp, and web chat widgets.

---

## Flow Diagram

```
              WEBSITE CHAT                           SMS / WHATSAPP
             ┌───────────┐                          ┌───────────┐
             │  Visitor  │                          │ Customer  │
             │  Browser  │                          │  Phone    │
             └─────┬─────┘                          └─────┬─────┘
                   │                                      │
                   │  Widget Embed                        │  Text Message
                   │  <script src="ventry.js">            │  "Need plumber"
                   ▼                                      ▼
┌──────────────────────────────┐        ┌──────────────────────────────┐
│     VENTRY CHAT WIDGET       │        │         TWILIO SMS           │
│  ┌────────────────────────┐  │        │  • Receive incoming SMS      │
│  │ ┌──────────────────┐   │  │        │  • Lookup number → Bot       │
│  │ │ Hi! How can we   │   │  │        │  • Forward to Ventry         │
│  │ │ help you today?  │   │  │        └─────────────┬────────────────┘
│  │ └──────────────────┘   │  │                      │
│  │ ┌──────────────────┐   │  │                      │
│  │ │ My sink is       │   │  │                      │
│  │ │ leaking          │   │  │                      │
│  │ └──────────────────┘   │  │                      │
│  │    ┌──────────────┐    │  │                      │
│  │    │ Type here... │    │  │                      │
│  │    └──────────────┘    │  │                      │
│  └────────────────────────┘  │                      │
└─────────────┬────────────────┘                      │
              │                                       │
              └───────────────────┬───────────────────┘
                                  │
                                  ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                        VENTRY MESSAGE ROUTER                                │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  1. Identify Channel (web_chat | sms | whatsapp | facebook | instagram)    │
│                                                                             │
│  2. Load/Create Conversation Session                                        │
│     • Check for existing open conversation with this contact               │
│     • If none, create new conversation + lead record                       │
│                                                                             │
│  3. Load Bot Configuration & Context                                        │
│     • Business info, services, hours                                       │
│     • Previous conversation history (if returning contact)                 │
│     • RAG knowledge base                                                   │
│                                                                             │
│  4. Generate AI Response                                                    │
│     ┌─────────────────────────────────────────────────────────────────┐    │
│     │ LLM (Claude/GPT) + RAG Context + Conversation History           │    │
│     │                                                                 │    │
│     │ System: You are an assistant for Jim's Plumbing...              │    │
│     │ Context: [Services, pricing, FAQs from knowledge base]          │    │
│     │ History: [Previous messages in this conversation]               │    │
│     │ User: "My sink is leaking"                                      │    │
│     │ → AI: "Sorry to hear about your leaky sink! Is it a steady     │    │
│     │        drip or more of a spray? And is it under the sink or    │    │
│     │        from the faucet itself?"                                 │    │
│     └─────────────────────────────────────────────────────────────────┘    │
│                                                                             │
│  5. Send Response via Appropriate Channel                                   │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Channel Differences

| Channel | Session Persistence | Rich Media | Real-time | Setup |
|---------|---------------------|------------|-----------|-------|
| **SMS** | By phone number | Limited (links only) | Near real-time | Twilio number |
| **WhatsApp** | By phone number | Yes (images, docs) | Real-time | Business API |
| **Web Chat** | By session/cookie | Yes | Real-time | Widget embed |
| **Facebook** | By FB user ID | Yes | Real-time | FB App |
| **Instagram** | By IG user ID | Yes | Real-time | IG + FB App |

---

## Web Chat Widget

### Embedding

```html
<!-- Add to website -->
<script src="https://widget.ventry.io/loader.js"></script>
<script>
  Ventry.init({
    widgetId: "abc123xyz",
    position: "bottom-right",
    primaryColor: "#0066cc"
  });
</script>
```

### Widget Features

- Real-time WebSocket connection
- Typing indicators
- Message history persistence
- File uploads (images, documents)
- Pre-chat form (optional)
- Business hours indicator

---

## SMS/WhatsApp Handling

### Twilio Webhook

```typescript
// convex/http.ts
export const twilioSmsIncoming = httpAction(async (ctx, request) => {
  const formData = await request.formData();
  const to = formData.get("To") as string;
  const from = formData.get("From") as string;
  const body = formData.get("Body") as string;

  // Find channel by phone number
  const channel = await ctx.runQuery(api.channels.getByPhoneNumber, {
    phoneNumber: to
  });

  if (!channel) {
    return new Response("Channel not found", { status: 404 });
  }

  // Process message
  const response = await ctx.runAction(api.messaging.processIncoming, {
    channelId: channel._id,
    from,
    body,
    channelType: "sms"
  });

  // Return TwiML response
  return new Response(`
    <?xml version="1.0" encoding="UTF-8"?>
    <Response>
      <Message>${response}</Message>
    </Response>
  `, {
    headers: { "Content-Type": "text/xml" }
  });
});
```

### Conversation Continuity

Messages from the same phone number are grouped into the same conversation until:
- 24 hours of inactivity (configurable)
- Lead status changes to "converted" or "lost"
- Manual conversation close

---

## Example: SMS Conversation

```
Customer: "Need plumber"

AI: "Hi! I'm Jim's Plumbing assistant. What plumbing issue
     are you experiencing?"

Customer: "Kitchen sink clogged"

AI: "Got it - clogged kitchen sink. We can usually resolve
     that in a single visit. Would you like to schedule a
     service call?"

Customer: "Yes how much"

AI: "Service calls start at $75, and most clogs are $100-150
     total. Would you like me to get your info to schedule?"

Customer: "Ok"

AI: "Great! What's your name?"

Customer: "Mike Johnson"

AI: "Thanks Mike! What's the best phone number to reach you?"

Customer: "This one works"

AI: "Perfect. And your address for the service call?"

Customer: "123 Main St"

AI: "Got it! Our team will call you within 2 hours to confirm
     a time. Is there anything else you need help with?"

Customer: "No thanks"

AI: "You're welcome, Mike! We'll be in touch soon."
```

**Lead created:**
- Name: Mike Johnson
- Phone: (from SMS)
- Issue: Kitchen sink clogged
- Priority: WARM
- Status: QUALIFIED
