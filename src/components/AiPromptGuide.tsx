import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

const promptExamples = [
  {
    title: "System Prompt (Base Context)",
    category: "system",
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
    title: "Follow-Up After Call",
    category: "follow_up",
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
    title: "Product Inquiry Response",
    category: "product_inquiry",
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
    title: "Meeting Confirmation",
    category: "meeting_confirmation",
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
    title: "Thank You / Appreciation",
    category: "thank_you",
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
    title: "Special Promotion",
    category: "promotion",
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
    title: "Missed Call Follow-Up",
    category: "follow_up",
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

export function AiPromptGuide() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">
          AI Prompt Guide
        </h2>
        <p className="text-zinc-500">
          Reference prompts for the AI agent to generate sales SMS messages
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>How It Works</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <p>
            The AI agent receives a prompt template when generating personalized
            SMS messages. The flow is:
          </p>
          <ol className="list-decimal list-inside space-y-2 text-zinc-700">
            <li>
              A call ends on the salesperson's Android phone
            </li>
            <li>
              The app detects the call end and gathers call metadata (number,
              duration, contact name)
            </li>
            <li>
              The selected template's AI prompt is sent to the server with call
              context variables filled in
            </li>
            <li>
              The AI agent generates a personalized SMS based on the prompt
            </li>
            <li>
              The generated SMS is sent via the phone's SIM card to the
              caller's number
            </li>
          </ol>
          <p className="text-zinc-500">
            Available variables:{" "}
            <code className="text-xs bg-zinc-100 px-1 rounded">
              {"{{contactName}}, {{phoneNumber}}, {{callDuration}}, {{callType}}, {{callTimestamp}}, {{senderName}}"}
            </code>
          </p>
        </CardContent>
      </Card>

      <div className="space-y-4">
        {promptExamples.map((example, index) => (
          <Card key={index}>
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <CardTitle className="text-base">{example.title}</CardTitle>
                <Badge variant="outline">
                  {example.category.replace("_", " ")}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <pre className="whitespace-pre-wrap text-sm bg-zinc-50 dark:bg-zinc-900 rounded-lg p-4 font-mono leading-relaxed">
                {example.prompt}
              </pre>
            </CardContent>
            {index < promptExamples.length - 1 && <Separator />}
          </Card>
        ))}
      </div>
    </div>
  );
}
