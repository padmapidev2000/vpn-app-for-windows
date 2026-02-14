export interface SalesPrompt {
  id: string;
  title: string;
  category: string;
  prompt: string;
  variables: string[];
  description: string;
}

export const salesPrompts: SalesPrompt[] = [
  {
    id: "prompt-system",
    title: "System Prompt (Base Context)",
    category: "system",
    description:
      "Base system prompt that sets the AI agent's role and constraints for all SMS generation",
    variables: [],
    prompt: `You are a professional sales SMS assistant. Your role is to generate brief, personalized SMS messages for salespeople to send after phone calls.

Rules:
- Keep messages under 160 characters for single SMS
- Be professional but warm and approachable
- Include a clear call-to-action
- Never use aggressive sales language
- Personalize using the provided contact and call context
- Match the tone to the template category (follow-up, thank you, etc.)
- Do not include URLs unless specifically provided
- Sign off with the sender's name`,
  },
  {
    id: "prompt-followup",
    title: "Follow-Up After Call",
    category: "follow_up",
    description:
      "Generates a follow-up SMS after a completed sales call",
    variables: [
      "contactName",
      "callDuration",
      "callType",
      "callTimestamp",
      "senderName",
    ],
    prompt: `Generate a follow-up SMS after a sales call.

Context:
- Contact Name: {{contactName}}
- Call Duration: {{callDuration}} seconds
- Call Type: {{callType}}
- Time: {{callTimestamp}}

Instructions:
1. Thank them for their time
2. Reference that you just spoke (if duration > 30s)
3. Mention you'll send more information
4. Include a friendly call-to-action
5. Keep under 160 characters
6. Sign with {{senderName}}

Example output:
"Hi {{contactName}}, great talking with you! I'll send over the details we discussed. Feel free to reach out with any questions. - {{senderName}}"`,
  },
  {
    id: "prompt-product",
    title: "Product Inquiry Response",
    category: "product_inquiry",
    description:
      "Generates a response SMS after a product inquiry call",
    variables: [
      "contactName",
      "productName",
      "productLink",
      "callDuration",
      "senderName",
    ],
    prompt: `Generate a product inquiry response SMS.

Context:
- Contact Name: {{contactName}}
- Product: {{productName}}
- Call Duration: {{callDuration}} seconds

Instructions:
1. Acknowledge their interest in the product
2. Provide a brief value proposition
3. Include product link if available: {{productLink}}
4. Create mild urgency without being pushy
5. Keep under 160 characters
6. Sign with {{senderName}}

Example output:
"Hi {{contactName}}, thanks for asking about {{productName}}! Here's more info: {{productLink}}. Happy to answer any questions! - {{senderName}}"`,
  },
  {
    id: "prompt-meeting",
    title: "Meeting Confirmation",
    category: "meeting_confirmation",
    description:
      "Generates a meeting confirmation SMS with details",
    variables: [
      "contactName",
      "meetingDate",
      "meetingTime",
      "location",
      "senderName",
    ],
    prompt: `Generate a meeting confirmation SMS.

Context:
- Contact Name: {{contactName}}
- Meeting Date: {{meetingDate}}
- Meeting Time: {{meetingTime}}
- Location: {{location}}

Instructions:
1. Confirm the meeting details clearly
2. Include date, time, and location
3. Express enthusiasm about the meeting
4. Keep under 160 characters
5. Sign with {{senderName}}

Example output:
"Hi {{contactName}}, confirmed for {{meetingDate}} at {{meetingTime}}, {{location}}. Looking forward to meeting you! - {{senderName}}"`,
  },
  {
    id: "prompt-thankyou",
    title: "Thank You / Appreciation",
    category: "thank_you",
    description:
      "Generates a thank-you SMS after a call expressing gratitude",
    variables: [
      "contactName",
      "callDuration",
      "callType",
      "nextStep",
      "senderName",
    ],
    prompt: `Generate a thank-you SMS after a call.

Context:
- Contact Name: {{contactName}}
- Call Duration: {{callDuration}} seconds
- Call Type: {{callType}}

Instructions:
1. Express genuine gratitude for their time
2. Mention a specific next step: {{nextStep}}
3. Leave the door open for future communication
4. Keep warm and professional
5. Keep under 160 characters
6. Sign with {{senderName}}

Example output:
"Hi {{contactName}}, thank you for the great conversation today! I'll {{nextStep}} and get back to you shortly. Best, {{senderName}}"`,
  },
  {
    id: "prompt-promotion",
    title: "Special Promotion",
    category: "promotion",
    description:
      "Generates a promotional follow-up SMS with offer details",
    variables: [
      "contactName",
      "offerDetails",
      "expiryDate",
      "senderName",
    ],
    prompt: `Generate a promotional follow-up SMS.

Context:
- Contact Name: {{contactName}}
- Offer Details: {{offerDetails}}
- Expiry Date: {{expiryDate}}

Instructions:
1. Reference the recent call naturally
2. Present the offer as exclusive/special
3. Include clear offer details
4. Add urgency with the expiry date
5. Don't be overly salesy
6. Keep under 160 characters
7. Sign with {{senderName}}

Example output:
"Hi {{contactName}}, as promised - special offer: {{offerDetails}}. Valid until {{expiryDate}}. Let me know if interested! - {{senderName}}"`,
  },
  {
    id: "prompt-missed",
    title: "Missed Call Follow-Up",
    category: "missed_call",
    description:
      "Generates a follow-up SMS for missed calls",
    variables: ["contactName", "phoneNumber", "callTimestamp", "senderName"],
    prompt: `Generate a missed call follow-up SMS.

Context:
- Contact Name: {{contactName}} (may be empty for unknown callers)
- Phone Number: {{phoneNumber}}
- Time: {{callTimestamp}}

Instructions:
1. Acknowledge the missed call politely
2. Offer to call back or invite them to call again
3. If contactName is empty, use a generic greeting
4. Keep professional and concise
5. Keep under 160 characters
6. Sign with {{senderName}}

Example output:
"Hi, sorry I missed your call! I'd be happy to connect when convenient. Please call back or let me know a good time. - {{senderName}}"`,
  },
];
