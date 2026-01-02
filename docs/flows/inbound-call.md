# Inbound Call Flow

## Scenario: "Broken Pipe at 8:30 PM"

A customer's pipe breaks at 8:30 PM. They call their plumber (Jim), but Jim is off for the day. The AI agent handles the call, qualifies the lead, and schedules a callback for the next morning.

---

## Flow Diagram

```
┌─────────┐                                                       ┌─────────┐
│Customer │                                                       │ Plumber │
│ (Jason) │                                                       │  (Jim)  │
└────┬────┘                                                       └────┬────┘
     │                                                                 │
     │  1. Calls Jim's Plumbing                                        │
     │     (555-PLUMBER)                                               │
     ▼                                                                 │
┌─────────────────────────────────────────────────────────────────┐    │
│                        TWILIO                                    │    │
│  • Receives incoming call                                        │    │
│  • Looks up phone number → Maps to Bot ID                        │    │
│  • Initiates webhook to Ventry                                   │    │
└────────────────────────────┬────────────────────────────────────┘    │
                             │                                         │
                             ▼                                         │
┌─────────────────────────────────────────────────────────────────┐    │
│                    VENTRY CALL HANDLER                          │    │
├─────────────────────────────────────────────────────────────────┤    │
│                                                                 │    │
│  2. Load Bot Configuration                                      │    │
│     ┌─────────────────────────────────────────────────────┐     │    │
│     │ Bot: "Jim's Plumbing After-Hours"                   │     │    │
│     │ Personality: Friendly, professional                │     │    │
│     │ Business Hours: Off-hours mode                      │     │    │
│     │ Goal: Capture lead for next-day callback            │     │    │
│     └─────────────────────────────────────────────────────┘     │    │
│                                                                 │    │
│  3. Initialize AI Conversation                                  │    │
│     • Load RAG context (service areas, pricing, FAQs)           │    │
│     • Set up real-time speech-to-text                           │    │
│     • Configure text-to-speech voice                            │    │
│                                                                 │    │
└────────────────────────────┬────────────────────────────────────┘    │
                             │                                         │
                             ▼                                         │
┌─────────────────────────────────────────────────────────────────┐    │
│                    AI CONVERSATION                               │    │
├─────────────────────────────────────────────────────────────────┤    │
│                                                                 │    │
│  [See example conversation below]                               │    │
│                                                                 │    │
└────────────────────────────┬────────────────────────────────────┘    │
                             │                                         │
                             ▼                                         │
┌─────────────────────────────────────────────────────────────────┐    │
│                    POST-CALL PROCESSING                          │    │
├─────────────────────────────────────────────────────────────────┤    │
│                                                                 │    │
│  4. Create Lead Record                                          │    │
│     ┌─────────────────────────────────────────────────────┐     │    │
│     │ Lead: Jason                                         │     │    │
│     │ Phone: (captured from caller ID)                    │     │    │
│     │ Email: jason@email.com                              │     │    │
│     │ Issue: Bathroom pipe burst                          │     │    │
│     │ Priority: HIGH (emergency plumbing)                 │     │    │
│     │ Status: QUALIFIED                                   │     │    │
│     │ Callback: 8:30 AM next day                          │     │    │
│     └─────────────────────────────────────────────────────┘     │    │
│                                                                 │    │
│  5. Store Conversation Transcript                               │    │
│  6. Send Email Confirmation (to Jason)                          │    │
│  7. Notify Business (optional: SMS/email to Jim)            ────┼───►│
│  8. Schedule Reminder Task (8:30 AM callback)                   │    │
│                                                                 │    │
└─────────────────────────────────────────────────────────────────┘    │
                                                                       │
                                                                       ▼
                                                              ┌─────────────┐
                                                              │ Next Morning│
                                                              │ Jim sees    │
                                                              │ qualified   │
                                                              │ lead ready  │
                                                              │ for callback│
                                                              └─────────────┘
```

---

## Example Conversation

```
AI: "Hi, this is Jim's Plumbing, how can I help today?"

Customer: "My bathroom pipe burst, water everywhere!"

AI: "Oh no, I'm sorry to hear that! Let's get you sorted.
     Did you manage to turn off the water?"

Customer: "Yes, it's off now but the bathroom is flooded"

AI: "Good thinking. Our technicians are finished for today,
     but I can get someone out first thing tomorrow morning.
     Can I get your name?"

Customer: "Jason"

AI: "Thanks Jason! What's the best number to reach you?"

Customer: "This number is fine"

AI: "Perfect. And an email to send the appointment details?"

Customer: "jason@email.com"

AI: "Great! Would 8:30 AM work for a callback to schedule
     the visit?"

Customer: "Yes, that works"

AI: "Perfect, Jason! You'll hear from us at 8:30 AM sharp.
     I'll send an email confirmation shortly. Have a good
     evening and hang in there!"
```

---

## Technical Implementation

### 1. Twilio Webhook Handler

```typescript
// convex/http.ts
import { httpAction } from "./_generated/server";

export const twilioVoiceIncoming = httpAction(async (ctx, request) => {
  const formData = await request.formData();
  const phoneNumber = formData.get("To") as string;
  const callerNumber = formData.get("From") as string;

  // Look up bot by phone number
  const channel = await ctx.runQuery(api.channels.getByPhoneNumber, {
    phoneNumber
  });

  if (!channel) {
    return new Response(generateTwiML("Sorry, this number is not configured."));
  }

  // Start conversation workflow
  const workflowId = await ctx.runAction(api.workflows.startConversation, {
    botId: channel.botId,
    channelId: channel._id,
    callerNumber,
    type: "phone"
  });

  // Return TwiML to connect to AI
  return new Response(generateTwiML(/* ... */));
});
```

### 2. Conversation Workflow

```typescript
// convex/workflows/conversation.ts
export const startConversation = workflow({
  args: { botId, channelId, callerNumber, type },
  handler: async (ctx, args) => {
    // 1. Create or find lead
    const lead = await ctx.runMutation(api.leads.findOrCreate, {
      botId: args.botId,
      phone: args.callerNumber
    });

    // 2. Create conversation
    const conversation = await ctx.runMutation(api.conversations.create, {
      leadId: lead._id,
      channelId: args.channelId,
      botId: args.botId
    });

    // 3. Load bot context
    const bot = await ctx.runQuery(api.bots.get, { id: args.botId });
    const ragContext = await ctx.runQuery(api.knowledge.search, {
      botId: args.botId,
      query: "" // Initial context
    });

    // 4. Handle conversation loop
    // (Real-time streaming handled by Twilio Media Streams)

    return { conversationId: conversation._id };
  }
});
```

### 3. Post-Call Processing

```typescript
// convex/workflows/postCall.ts
export const processCompletedCall = workflow({
  args: { conversationId },
  handler: async (ctx, args) => {
    const conversation = await ctx.runQuery(api.conversations.get, {
      id: args.conversationId
    });

    // 1. Analyze transcript
    const analysis = await ctx.runAction(api.ai.analyzeConversation, {
      messages: await ctx.runQuery(api.messages.list, {
        conversationId: args.conversationId
      })
    });

    // 2. Update lead
    await ctx.runMutation(api.leads.update, {
      id: conversation.leadId,
      qualificationScore: analysis.score,
      priority: analysis.priority,
      aiSummary: analysis.summary
    });

    // 3. Send notifications
    if (analysis.priority === "hot") {
      await ctx.runAction(api.notifications.sendSMS, {
        to: orgOwnerPhone,
        message: `Hot lead: ${analysis.summary}`
      });
    }

    // 4. Schedule callback reminder
    if (analysis.callbackTime) {
      await ctx.scheduler.runAt(analysis.callbackTime, api.reminders.send, {
        leadId: conversation.leadId
      });
    }
  }
});
```
