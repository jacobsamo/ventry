# Bot Configuration

## Overview

Bots are AI-powered assistants configured per organization. Each bot can connect to multiple channels (phone, SMS, chat) and has its own personality, knowledge base, and behavior rules.

---

## Bot Builder UI

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         BOT BUILDER UI                                      │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │ BOT SETTINGS                                                        │   │
│  ├─────────────────────────────────────────────────────────────────────┤   │
│  │                                                                     │   │
│  │  Name: [Jim's After-Hours Bot____________]                          │   │
│  │                                                                     │   │
│  │  Personality:                                                       │   │
│  │  ┌─────────────────────────────────────────────────────────────┐   │   │
│  │  │ Friendly and professional. Use the business owner's name    │   │   │
│  │  │ (Jim) when greeting. Show empathy for plumbing emergencies. │   │   │
│  │  │ Always try to capture name, phone, and email.               │   │   │
│  │  └─────────────────────────────────────────────────────────────┘   │   │
│  │                                                                     │   │
│  │  Opening Message:                                                   │   │
│  │  ┌─────────────────────────────────────────────────────────────┐   │   │
│  │  │ Hi, this is Jim's Plumbing! How can I help you today?       │   │   │
│  │  └─────────────────────────────────────────────────────────────┘   │   │
│  │                                                                     │   │
│  │  Goals: (what should the bot try to accomplish)                     │   │
│  │  ☑ Capture contact information                                      │   │
│  │  ☑ Understand the problem                                           │   │
│  │  ☑ Schedule callback time                                           │   │
│  │  ☐ Book appointment directly                                        │   │
│  │  ☐ Provide pricing estimates                                        │   │
│  │                                                                     │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │ CONNECTED CHANNELS                                                  │   │
│  ├─────────────────────────────────────────────────────────────────────┤   │
│  │                                                                     │   │
│  │  📞 Phone: +1 (555) 123-4567          [Active] [Configure]          │   │
│  │  💬 SMS: +1 (555) 123-4567            [Active] [Configure]          │   │
│  │  🌐 Web Chat: embed.ventry.io/abc123  [Active] [Get Code]           │   │
│  │  📱 WhatsApp: +1 (555) 123-4567       [Pending] [Connect]           │   │
│  │  📘 Facebook: @jimsplumbing           [Not Connected] [Connect]     │   │
│  │                                                                     │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │ KNOWLEDGE BASE (RAG)                                                │   │
│  ├─────────────────────────────────────────────────────────────────────┤   │
│  │                                                                     │   │
│  │  📄 services.pdf         [Uploaded 2 days ago]     [View] [Delete]  │   │
│  │  📄 pricing-guide.docx   [Uploaded 1 week ago]     [View] [Delete]  │   │
│  │  🔗 website-faq          [Synced from website]     [Refresh]        │   │
│  │                                                                     │   │
│  │  [+ Upload Document]  [+ Add Website URL]  [+ Add FAQ]              │   │
│  │                                                                     │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │ BUSINESS HOURS & BEHAVIOR                                           │   │
│  ├─────────────────────────────────────────────────────────────────────┤   │
│  │                                                                     │   │
│  │  During Hours (8AM - 6PM):                                          │   │
│  │    ○ Transfer to staff after qualifying                             │   │
│  │    ● Capture lead only (staff will call back)                       │   │
│  │    ○ Book appointments directly                                     │   │
│  │                                                                     │   │
│  │  After Hours (6PM - 8AM):                                           │   │
│  │    ● Capture lead for next-day callback                             │   │
│  │    ○ Emergency transfer to on-call number                           │   │
│  │    ○ Different bot personality                                      │   │
│  │                                                                     │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Configuration Options

### Basic Settings

| Field | Description | Required |
|-------|-------------|----------|
| Name | Bot identifier (internal) | Yes |
| Description | What this bot does | No |
| Status | draft, active, paused | Yes |

### Personality & Instructions

| Field | Description |
|-------|-------------|
| Personality | How the bot should behave and speak |
| Opening Message | First message when conversation starts |
| Instructions | Detailed instructions for the AI |
| Goals | What the bot should try to accomplish |

### Goals (Multi-select)

- Capture contact information
- Understand the problem
- Schedule callback time
- Book appointment directly
- Provide pricing estimates
- Answer FAQs
- Transfer to human

### Business Hours

```typescript
interface BusinessHours {
  timezone: string; // "America/New_York"
  schedule: Array<{
    day: number; // 0-6 (Sunday = 0)
    start: string; // "09:00"
    end: string; // "17:00"
    enabled: boolean;
  }>;
}
```

### After-Hours Behavior

| Option | Description |
|--------|-------------|
| `capture_lead` | Collect info, schedule callback |
| `emergency_transfer` | Forward to on-call number |
| `different_bot` | Use alternate bot with different personality |

---

## RAG Knowledge Base

### Supported Document Types

| Type | Extension | Processing |
|------|-----------|------------|
| PDF | .pdf | Text extraction + chunking |
| Word | .docx | Text extraction + chunking |
| Text | .txt | Direct chunking |
| URL | - | Web scraping + chunking |
| FAQ | - | Manual entry |

### Document Processing Pipeline

```
┌──────────────┐    ┌──────────────┐    ┌──────────────┐    ┌──────────────┐
│   Upload     │    │   Extract    │    │   Chunk &    │    │   Store in   │
│   Document   │───►│   Text       │───►│   Embed      │───►│   Vector DB  │
│              │    │              │    │              │    │   (Convex)   │
└──────────────┘    └──────────────┘    └──────────────┘    └──────────────┘
```

### Retrieval During Conversation

When a customer asks a question:

1. Extract intent from customer message
2. Generate embedding for the query
3. Search vector index for relevant chunks
4. Inject top 3-5 chunks into AI context
5. AI generates response using the context

**Example:**

```
Customer: "How much does it cost to fix a leaky faucet?"

Vector search finds:
• pricing-guide.pdf chunk: "Faucet repairs: $75-$150 depending..."
• faq.txt chunk: "Most faucet leaks can be fixed in under an hour"

AI Response: "Great question! Faucet repairs typically run between
$75-$150 depending on the type of faucet and the extent of the leak.
Most can be fixed in under an hour. Would you like me to set up an
appointment for one of our technicians to take a look?"
```

---

## Channel Configuration

### Phone (Twilio Voice)

```typescript
interface PhoneChannel {
  type: "phone";
  config: {
    phoneNumber: string; // "+15551234567"
    twilioSid: string;
  };
}
```

**Setup:**
1. Purchase number in Twilio console
2. Configure webhook URL to Ventry
3. Add number to bot in Ventry

### SMS (Twilio SMS)

```typescript
interface SmsChannel {
  type: "sms";
  config: {
    phoneNumber: string; // Same as voice
    twilioSid: string;
  };
}
```

**Note:** SMS and voice often share the same phone number.

### Web Chat Widget

```typescript
interface WebChatChannel {
  type: "webchat";
  config: {
    widgetId: string;
    allowedDomains: string[];
    styling: {
      primaryColor: string;
      position: "bottom-right" | "bottom-left";
    };
  };
}
```

**Embed Code:**
```html
<script src="https://widget.ventry.io/loader.js"></script>
<script>
  Ventry.init({
    widgetId: "abc123xyz",
    position: "bottom-right",
    primaryColor: "#0066cc"
  });
</script>
```

### WhatsApp

```typescript
interface WhatsAppChannel {
  type: "whatsapp";
  config: {
    phoneNumber: string;
    businessAccountId: string;
  };
}
```

**Requirements:**
- WhatsApp Business API account
- Meta Business verification
- Approved message templates

---

## AI Provider Configuration

Each bot can use different AI providers:

| Provider | Best For | Model Options |
|----------|----------|---------------|
| Claude | Conversation, nuance | claude-3-sonnet, claude-3-opus |
| OpenAI | General purpose | gpt-4, gpt-4-turbo, gpt-3.5-turbo |
| Gemini | Cost-effective | gemini-pro |

### Configuration

```typescript
interface BotAIConfig {
  aiProvider: "claude" | "openai" | "gemini";
  aiModel: string;
  temperature?: number; // 0-1, default 0.7
  maxTokens?: number; // default 1000
}
```

---

## Testing

### Test Conversation Mode

Before activating, test the bot:

1. Go to Bot → Test
2. Simulate conversations
3. View AI reasoning
4. Adjust instructions as needed

### Test Checklist

- [ ] Opening message sounds natural
- [ ] Bot captures contact info
- [ ] RAG retrieval is accurate
- [ ] Business hours behavior correct
- [ ] After-hours behavior correct
- [ ] Lead qualification works
