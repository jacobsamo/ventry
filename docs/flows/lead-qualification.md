# Lead Qualification Engine

## Overview

After each conversation completes, the AI analyzes the transcript to score and qualify the lead automatically.

---

## Flow Diagram

```
                         ┌───────────────────┐
                         │   Conversation    │
                         │    Completed      │
                         └─────────┬─────────┘
                                   │
                                   ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                         AI ANALYSIS                                         │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  Analyze conversation for:                                                  │
│                                                                             │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐             │
│  │ Contact Info    │  │ Intent/Need     │  │ Urgency Level   │             │
│  │ ✓ Name          │  │ ✓ Service type  │  │ ✓ Emergency     │             │
│  │ ✓ Phone         │  │ ✓ Problem desc  │  │ ✓ Routine       │             │
│  │ ✓ Email         │  │ ✓ Location      │  │ ✓ Just browsing │             │
│  │ ○ Address       │  │ ✓ Timeline      │  │                 │             │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘             │
│                                                                             │
└─────────────────────────────┬───────────────────────────────────────────────┘
                              │
                              ▼
                    ┌─────────────────────┐
                    │   Calculate Score   │
                    │   0-100 points      │
                    └─────────┬───────────┘
                              │
              ┌───────────────┼───────────────┐
              │               │               │
              ▼               ▼               ▼
       ┌────────────┐  ┌────────────┐  ┌────────────┐
       │  HOT LEAD  │  │ WARM LEAD  │  │ COLD LEAD  │
       │  Score 80+ │  │ Score 50-79│  │ Score <50  │
       ├────────────┤  ├────────────┤  ├────────────┤
       │ • Urgent   │  │ • Has need │  │ • Browsing │
       │ • Ready    │  │ • Flexible │  │ • Research │
       │ • Complete │  │   timeline │  │ • No info  │
       │   info     │  │ • Partial  │  │            │
       │            │  │   info     │  │            │
       └─────┬──────┘  └─────┬──────┘  └─────┬──────┘
             │               │               │
             ▼               ▼               ▼
       ┌────────────┐  ┌────────────┐  ┌────────────┐
       │ Immediate  │  │ Same-day   │  │ Nurture    │
       │ notification│ │ email      │  │ sequence   │
       │ + priority │  │ summary    │  │ (if email) │
       │ flag       │  │            │  │            │
       └────────────┘  └────────────┘  └────────────┘
```

---

## Scoring Criteria

### Contact Information (30 points max)

| Criterion | Points |
|-----------|--------|
| Name provided | 10 |
| Phone number captured | 10 |
| Email provided | 5 |
| Address/location provided | 5 |

### Intent & Need (40 points max)

| Criterion | Points |
|-----------|--------|
| Clear service need identified | 15 |
| Specific problem described | 10 |
| Timeline mentioned | 10 |
| Budget discussed / price accepted | 5 |

### Urgency (30 points max)

| Criterion | Points |
|-----------|--------|
| Emergency keywords ("urgent", "flooding", "broken") | 15 |
| Same-day/next-day request | 10 |
| Flexible timeline | 5 |
| Just inquiring / no timeline | 0 |

---

## Priority Levels

### HOT (Score 80-100)
- Immediate notification to business owner (SMS + email)
- Marked as highest priority in dashboard
- Callback reminder auto-scheduled
- Expected conversion: High

**Example indicators:**
- Emergency situation
- Wants same-day service
- Complete contact info
- Ready to book

### WARM (Score 50-79)
- Email summary sent to business
- Standard priority in dashboard
- Follow-up suggested within 24 hours
- Expected conversion: Medium

**Example indicators:**
- Has a real need
- Flexible on timing
- Some contact info missing
- Needs a quote first

### COLD (Score 0-49)
- Added to nurture queue (if email captured)
- Lower priority in dashboard
- May need multiple touchpoints
- Expected conversion: Low

**Example indicators:**
- Just researching
- Price shopping
- No specific timeline
- Minimal info provided

---

## AI Analysis Prompt

```typescript
const analysisPrompt = `
Analyze this conversation and extract:

1. CONTACT INFO
   - Name: string | null
   - Phone: string | null (if different from caller ID)
   - Email: string | null
   - Address: string | null

2. SERVICE NEED
   - Service type: string
   - Problem description: string
   - Timeline: "emergency" | "same-day" | "this-week" | "flexible" | "unknown"
   - Budget discussed: boolean

3. URGENCY INDICATORS
   - Emergency keywords found: string[]
   - Customer sentiment: "urgent" | "normal" | "casual"

4. QUALIFICATION
   - Score (0-100): number
   - Priority: "hot" | "warm" | "cold"
   - Summary: string (1-2 sentences)
   - Recommended next action: string

5. CALLBACK
   - Preferred callback time: timestamp | null
   - Notes for callback: string

Respond in JSON format.
`;
```

---

## Actions by Priority

### Hot Lead Actions

```typescript
async function handleHotLead(lead: Lead, analysis: Analysis) {
  // 1. Immediate SMS to business owner
  await sendSMS({
    to: orgOwnerPhone,
    message: `🔥 HOT LEAD: ${lead.name}
Issue: ${analysis.summary}
Call: ${lead.phone}
Priority: Urgent`
  });

  // 2. Email with full details
  await sendEmail({
    to: orgOwnerEmail,
    subject: `🔥 Hot Lead: ${lead.name} - ${analysis.serviceType}`,
    body: renderHotLeadEmail(lead, analysis)
  });

  // 3. Schedule callback reminder
  if (analysis.callbackTime) {
    await scheduler.runAt(analysis.callbackTime, sendCallbackReminder, {
      leadId: lead._id
    });
  }

  // 4. Update lead status
  await updateLead(lead._id, {
    priority: "hot",
    qualificationScore: analysis.score,
    aiSummary: analysis.summary,
    status: "qualified"
  });
}
```

### Warm Lead Actions

```typescript
async function handleWarmLead(lead: Lead, analysis: Analysis) {
  // 1. Email summary (no SMS)
  await sendEmail({
    to: orgOwnerEmail,
    subject: `New Lead: ${lead.name} - ${analysis.serviceType}`,
    body: renderWarmLeadEmail(lead, analysis)
  });

  // 2. Add to dashboard with standard priority
  await updateLead(lead._id, {
    priority: "warm",
    qualificationScore: analysis.score,
    aiSummary: analysis.summary,
    status: "qualified"
  });
}
```

### Cold Lead Actions

```typescript
async function handleColdLead(lead: Lead, analysis: Analysis) {
  // 1. Add to nurture sequence if email captured
  if (lead.email) {
    await addToNurtureSequence(lead._id);
  }

  // 2. Update lead with low priority
  await updateLead(lead._id, {
    priority: "cold",
    qualificationScore: analysis.score,
    aiSummary: analysis.summary,
    status: "new" // Not yet qualified
  });
}
```
